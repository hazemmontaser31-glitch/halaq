const pool = require('../config/database');

// إنشاء فاتورة جديدة
exports.createInvoice = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    const {
      customer_id,
      services,
      products,
      discount_amount = 0,
      discount_type,
      discount_value,
      payment_method = 'cash',
      notes,
      loyalty_points_used = 0
    } = req.body;

    // حساب المجموع الفرعي
    let subtotal = 0;

    // جمع أسعار الخدمات
    if (services && services.length > 0) {
      for (const service of services) {
        subtotal += parseFloat(service.unit_price) * parseInt(service.quantity);
      }
    }

    // جمع أسعار المنتجات
    if (products && products.length > 0) {
      for (const product of products) {
        subtotal += parseFloat(product.unit_price) * parseInt(product.quantity);
      }
    }

    // حساب المجموع النهائي
    const total_amount = subtotal - discount_amount;

    // حساب نقاط الولاء المكتسبة (1 نقطة لكل 10 جنيه)
    const loyalty_points_earned = Math.floor(total_amount / 10);

    // إنشاء رقم الفاتورة
    const invoice_number = `INV-${Date.now()}`;

    // إدراج الفاتورة
    const invoiceResult = await client.query(
      `INSERT INTO invoices (
        invoice_number, customer_id, cashier_id, subtotal, 
        discount_amount, discount_type, discount_value,
        tax_amount, total_amount, payment_method, notes,
        loyalty_points_earned, loyalty_points_used, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [
        invoice_number,
        customer_id || null,
        req.user.id,
        subtotal,
        discount_amount,
        discount_type || null,
        discount_value || null,
        0, // tax_amount
        total_amount,
        payment_method,
        notes || null,
        loyalty_points_earned,
        loyalty_points_used,
        'completed'
      ]
    );

    const invoice = invoiceResult.rows[0];

    // إدراج الخدمات
    if (services && services.length > 0) {
      for (const service of services) {
        await client.query(
          `INSERT INTO invoice_services (
            invoice_id, service_id, service_name, quantity, 
            unit_price, total_price, barber_name
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            invoice.id,
            service.service_id,
            service.service_name,
            service.quantity,
            service.unit_price,
            parseFloat(service.unit_price) * parseInt(service.quantity),
            service.barber_name || null
          ]
        );
      }
    }

    // إدراج المنتجات وتحديث المخزون
    if (products && products.length > 0) {
      for (const product of products) {
        await client.query(
          `INSERT INTO invoice_products (
            invoice_id, product_id, product_name, quantity, 
            unit_price, total_price
          ) VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            invoice.id,
            product.product_id,
            product.product_name,
            product.quantity,
            product.unit_price,
            parseFloat(product.unit_price) * parseInt(product.quantity)
          ]
        );

        // تحديث المخزون
        await client.query(
          'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2',
          [product.quantity, product.product_id]
        );
      }
    }

    // تحديث بيانات العميل إذا كان موجوداً
    if (customer_id) {
      const points_change = loyalty_points_earned - loyalty_points_used;
      
      await client.query(
        `UPDATE customers 
         SET loyalty_points = loyalty_points + $1,
             total_visits = total_visits + 1,
             total_spent = total_spent + $2
         WHERE id = $3`,
        [points_change, total_amount, customer_id]
      );

      // إضافة سجل في تاريخ نقاط الولاء
      if (loyalty_points_earned > 0) {
        await client.query(
          `INSERT INTO loyalty_history (customer_id, invoice_id, points_change, transaction_type, description)
           VALUES ($1, $2, $3, $4, $5)`,
          [customer_id, invoice.id, loyalty_points_earned, 'earned', 'نقاط مكتسبة من الفاتورة']
        );
      }

      if (loyalty_points_used > 0) {
        await client.query(
          `INSERT INTO loyalty_history (customer_id, invoice_id, points_change, transaction_type, description)
           VALUES ($1, $2, $3, $4, $5)`,
          [customer_id, invoice.id, -loyalty_points_used, 'redeemed', 'نقاط مستخدمة في الفاتورة']
        );
      }
    }

    await client.query('COMMIT');

    // جلب الفاتورة مع التفاصيل
    const fullInvoice = await getInvoiceDetails(invoice.id);

    res.status(201).json({
      success: true,
      message: 'تم إنشاء الفاتورة بنجاح',
      data: fullInvoice
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء الفاتورة'
    });
  } finally {
    client.release();
  }
};

// الحصول على جميع الفواتير
exports.getAllInvoices = async (req, res) => {
  try {
    const { 
      start_date, 
      end_date, 
      customer_id, 
      cashier_id,
      status,
      limit = 50, 
      offset = 0 
    } = req.query;

    let query = `
      SELECT i.*, 
             c.name as customer_name, 
             c.phone as customer_phone,
             u.full_name as cashier_name
      FROM invoices i
      LEFT JOIN customers c ON i.customer_id = c.id
      LEFT JOIN users u ON i.cashier_id = u.id
      WHERE 1=1
    `;
    
    const params = [];
    let paramCount = 1;

    if (start_date) {
      query += ` AND i.created_at >= $${paramCount}`;
      params.push(start_date);
      paramCount++;
    }

    if (end_date) {
      query += ` AND i.created_at <= $${paramCount}`;
      params.push(end_date);
      paramCount++;
    }

    if (customer_id) {
      query += ` AND i.customer_id = $${paramCount}`;
      params.push(customer_id);
      paramCount++;
    }

    if (cashier_id) {
      query += ` AND i.cashier_id = $${paramCount}`;
      params.push(cashier_id);
      paramCount++;
    }

    if (status) {
      query += ` AND i.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ` ORDER BY i.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الفواتير'
    });
  }
};

// الحصول على تفاصيل فاتورة
exports.getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await getInvoiceDetails(id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'الفاتورة غير موجودة'
      });
    }

    res.json({
      success: true,
      data: invoice
    });
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الفاتورة'
    });
  }
};

// دالة مساعدة لجلب تفاصيل الفاتورة
async function getInvoiceDetails(invoiceId) {
  const invoiceResult = await pool.query(
    `SELECT i.*, 
            c.name as customer_name, 
            c.phone as customer_phone,
            c.loyalty_points as customer_loyalty_points,
            u.full_name as cashier_name
     FROM invoices i
     LEFT JOIN customers c ON i.customer_id = c.id
     LEFT JOIN users u ON i.cashier_id = u.id
     WHERE i.id = $1`,
    [invoiceId]
  );

  if (invoiceResult.rows.length === 0) {
    return null;
  }

  const invoice = invoiceResult.rows[0];

  // جلب الخدمات
  const servicesResult = await pool.query(
    'SELECT * FROM invoice_services WHERE invoice_id = $1',
    [invoiceId]
  );

  // جلب المنتجات
  const productsResult = await pool.query(
    'SELECT * FROM invoice_products WHERE invoice_id = $1',
    [invoiceId]
  );

  invoice.services = servicesResult.rows;
  invoice.products = productsResult.rows;

  return invoice;
}

// إلغاء فاتورة
exports.cancelInvoice = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { reason } = req.body;

    // جلب الفاتورة
    const invoiceResult = await client.query(
      'SELECT * FROM invoices WHERE id = $1',
      [id]
    );

    if (invoiceResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'الفاتورة غير موجودة'
      });
    }

    const invoice = invoiceResult.rows[0];

    if (invoice.status === 'cancelled') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'الفاتورة ملغاة بالفعل'
      });
    }

    // إلغاء الفاتورة
    await client.query(
      'UPDATE invoices SET status = $1, notes = $2 WHERE id = $3',
      ['cancelled', `ملغاة: ${reason || 'بدون سبب'}`, id]
    );

    // إرجاع المنتجات للمخزون
    const productsResult = await client.query(
      'SELECT product_id, quantity FROM invoice_products WHERE invoice_id = $1',
      [id]
    );

    for (const product of productsResult.rows) {
      await client.query(
        'UPDATE products SET stock_quantity = stock_quantity + $1 WHERE id = $2',
        [product.quantity, product.product_id]
      );
    }

    // إرجاع نقاط الولاء
    if (invoice.customer_id) {
      const points_change = invoice.loyalty_points_used - invoice.loyalty_points_earned;
      
      await client.query(
        `UPDATE customers 
         SET loyalty_points = loyalty_points + $1,
             total_visits = total_visits - 1,
             total_spent = total_spent - $2
         WHERE id = $3`,
        [points_change, invoice.total_amount, invoice.customer_id]
      );

      // إضافة سجل في تاريخ نقاط الولاء
      await client.query(
        `INSERT INTO loyalty_history (customer_id, invoice_id, points_change, transaction_type, description)
         VALUES ($1, $2, $3, $4, $5)`,
        [invoice.customer_id, id, points_change, 'adjusted', 'إلغاء فاتورة']
      );
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'تم إلغاء الفاتورة بنجاح'
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Cancel invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في إلغاء الفاتورة'
    });
  } finally {
    client.release();
  }
};
