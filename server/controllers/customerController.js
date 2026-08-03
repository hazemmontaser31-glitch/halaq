const pool = require('../config/database');

// الحصول على جميع العملاء
exports.getAllCustomers = async (req, res) => {
  try {
    const { search, limit = 50, offset = 0 } = req.query;

    let query = 'SELECT * FROM customers';
    let params = [];

    if (search) {
      query += ' WHERE name ILIKE $1 OR phone ILIKE $1';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب بيانات العملاء'
    });
  }
};

// البحث عن عميل بالهاتف
exports.searchByPhone = async (req, res) => {
  try {
    const { phone } = req.params;

    const result = await pool.query(
      'SELECT * FROM customers WHERE phone = $1',
      [phone]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'العميل غير موجود'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Search customer error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في البحث عن العميل'
    });
  }
};

// إضافة عميل جديد
exports.createCustomer = async (req, res) => {
  try {
    const { name, phone, email, address, date_of_birth, notes } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'الاسم ورقم الهاتف مطلوبان'
      });
    }

    // التحقق من عدم تكرار رقم الهاتف
    const existing = await pool.query(
      'SELECT id FROM customers WHERE phone = $1',
      [phone]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'رقم الهاتف مسجل بالفعل'
      });
    }

    const result = await pool.query(
      `INSERT INTO customers (name, phone, email, address, date_of_birth, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, phone, email || null, address || null, date_of_birth || null, notes || null]
    );

    res.status(201).json({
      success: true,
      message: 'تم إضافة العميل بنجاح',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في إضافة العميل'
    });
  }
};

// تحديث بيانات عميل
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email, address, date_of_birth, notes } = req.body;

    const result = await pool.query(
      `UPDATE customers 
       SET name = $1, phone = $2, email = $3, address = $4, date_of_birth = $5, notes = $6
       WHERE id = $7
       RETURNING *`,
      [name, phone, email, address, date_of_birth, notes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'العميل غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث بيانات العميل بنجاح',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث بيانات العميل'
    });
  }
};

// حذف عميل
exports.deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM customers WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'العميل غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم حذف العميل بنجاح'
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف العميل'
    });
  }
};

// الحصول على تاريخ نقاط ولاء عميل
exports.getLoyaltyHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT lh.*, i.invoice_number 
       FROM loyalty_history lh
       LEFT JOIN invoices i ON lh.invoice_id = i.id
       WHERE lh.customer_id = $1
       ORDER BY lh.created_at DESC`,
      [id]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get loyalty history error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب تاريخ نقاط الولاء'
    });
  }
};

// الحصول على فواتير عميل
exports.getCustomerInvoices = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT i.*, u.full_name as cashier_name
       FROM invoices i
       LEFT JOIN users u ON i.cashier_id = u.id
       WHERE i.customer_id = $1
       ORDER BY i.created_at DESC`,
      [id]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get customer invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب فواتير العميل'
    });
  }
};
