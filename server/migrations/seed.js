const pool = require('../config/database');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  console.log('🌱 بدء إضافة البيانات التجريبية...');
  
  try {
    // إضافة مستخدمين
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);
    const hashedCashierPassword = await bcrypt.hash('cashier123', 10);
    
    await pool.query(`
      INSERT INTO users (username, password, full_name, role, phone) VALUES
      ('admin', $1, 'أحمد المدير', 'admin', '01012345678'),
      ('cashier', $2, 'محمد الكاشير', 'cashier', '01098765432')
      ON CONFLICT (username) DO NOTHING
    `, [hashedAdminPassword, hashedCashierPassword]);
    console.log('✅ تم إضافة المستخدمين');

    // إضافة خدمات
    await pool.query(`
      INSERT INTO services (name, description, price, duration_minutes, category) VALUES
      ('حلاقة شعر عادية', 'قص شعر كلاسيكي', 50.00, 30, 'حلاقة'),
      ('حلاقة شعر فاشون', 'قص شعر عصري بأحدث الموديلات', 80.00, 45, 'حلاقة'),
      ('حلاقة ذقن', 'تشذيب وتسوية الذقن', 30.00, 15, 'حلاقة'),
      ('حلاقة كاملة', 'حلاقة شعر + ذقن', 70.00, 45, 'حلاقة'),
      ('صبغة شعر', 'صبغة شعر كاملة بألوان متعددة', 150.00, 90, 'صبغة'),
      ('صبغة ذقن', 'صبغة الذقن', 50.00, 30, 'صبغة'),
      ('فرد شعر بروتين', 'فرد الشعر بالبروتين البرازيلي', 300.00, 120, 'عناية'),
      ('حمام كريم', 'حمام كريم مغذي للشعر', 40.00, 30, 'عناية'),
      ('تشقير', 'تشقير وإزالة الشعر الزائد', 60.00, 30, 'تجميل'),
      ('تنظيف بشرة', 'جلسة تنظيف بشرة عميق', 100.00, 60, 'تجميل')
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ تم إضافة الخدمات');

    // إضافة منتجات
    await pool.query(`
      INSERT INTO products (name, description, price, cost_price, stock_quantity, category, barcode) VALUES
      ('شامبو لوريال', 'شامبو للشعر الدهني 400مل', 120.00, 80.00, 50, 'شامبو', '1001'),
      ('جل الشعر', 'جل تصفيف قوي 250مل', 60.00, 35.00, 30, 'تصفيف', '1002'),
      ('كريم حلاقة', 'كريم حلاقة ناعم', 45.00, 25.00, 40, 'حلاقة', '1003'),
      ('بلسم للشعر', 'بلسم مرطب 300مل', 90.00, 55.00, 35, 'عناية', '1004'),
      ('زيت شعر أرجان', 'زيت أرجان المغربي الأصلي', 200.00, 130.00, 20, 'عناية', '1005'),
      ('سيروم الشعر', 'سيروم لعلاج التقصف', 150.00, 95.00, 25, 'عناية', '1006'),
      ('شمع الشعر', 'شمع تصفيف مطفي', 70.00, 40.00, 45, 'تصفيف', '1007'),
      ('معجون شعر', 'معجون تصفيف قوي', 80.00, 50.00, 30, 'تصفيف', '1008'),
      ('صبغة شعر أسود', 'صبغة دائمة لون أسود', 100.00, 60.00, 15, 'صبغة', '1009'),
      ('أوكسجين للشعر', 'أوكسجين 30 حجم', 50.00, 30.00, 25, 'صبغة', '1010')
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ تم إضافة المنتجات');

    // إضافة حلاقين
    await pool.query(`
      INSERT INTO barbers (name, phone, specialty, commission_percentage, rating) VALUES
      ('أحمد الحلاق', '01111111111', 'حلاقة فاشون', 40.00, 4.8),
      ('محمد المصفف', '01222222222', 'تصفيف وصبغات', 35.00, 4.6),
      ('عمر الأسطى', '01333333333', 'حلاقة كلاسيك', 30.00, 4.9)
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ تم إضافة الحلاقين');

    // إضافة عملاء تجريبيين
    await pool.query(`
      INSERT INTO customers (name, phone, email, loyalty_points, total_visits, total_spent) VALUES
      ('محمود أحمد', '01500000001', 'mahmoud@email.com', 150, 12, 850.00),
      ('خالد محمد', '01500000002', 'khaled@email.com', 80, 7, 520.00),
      ('عمر السيد', '01500000003', 'omar@email.com', 200, 18, 1200.00),
      ('يوسف علي', '01500000004', 'youssef@email.com', 50, 4, 300.00),
      ('أحمد حسن', '01500000005', 'ahmed@email.com', 120, 10, 700.00)
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ تم إضافة العملاء');

    // إضافة خصومات
    await pool.query(`
      INSERT INTO discounts (code, name, description, discount_type, discount_value, min_purchase_amount, start_date, end_date, is_active) VALUES
      ('SUMMER2024', 'خصم الصيف', 'خصم 20% على كل الخدمات', 'percentage', 20.00, 100.00, CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', true),
      ('VIP100', 'خصم VIP', 'خصم 100 جنيه للعملاء المميزين', 'fixed', 100.00, 200.00, CURRENT_DATE, CURRENT_DATE + INTERVAL '60 days', true),
      ('FIRST', 'خصم الزيارة الأولى', 'خصم 15% للعملاء الجدد', 'percentage', 15.00, 50.00, CURRENT_DATE, CURRENT_DATE + INTERVAL '90 days', true)
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ تم إضافة الخصومات');

    // إضافة فواتير تجريبية
    const cashierResult = await pool.query("SELECT id FROM users WHERE username = 'cashier' LIMIT 1");
    const cashierId = cashierResult.rows[0]?.id;

    if (cashierId) {
      const customerResult = await pool.query("SELECT id FROM customers LIMIT 1");
      const customerId = customerResult.rows[0]?.id;

      if (customerId) {
        const invoiceNumber = `INV-${Date.now()}`;
        const invoiceResult = await pool.query(`
          INSERT INTO invoices (invoice_number, customer_id, cashier_id, subtotal, discount_amount, tax_amount, total_amount, payment_method, loyalty_points_earned)
          VALUES ($1, $2, $3, 150.00, 15.00, 0, 135.00, 'cash', 13)
          RETURNING id
        `, [invoiceNumber, customerId, cashierId]);

        const invoiceId = invoiceResult.rows[0].id;

        await pool.query(`
          INSERT INTO invoice_services (invoice_id, service_id, service_name, quantity, unit_price, total_price, barber_name)
          VALUES ($1, 1, 'حلاقة شعر عادية', 1, 50.00, 50.00, 'أحمد الحلاق')
        `, [invoiceId]);

        await pool.query(`
          INSERT INTO invoice_products (invoice_id, product_id, product_name, quantity, unit_price, total_price)
          VALUES ($1, 2, 'جل الشعر', 1, 60.00, 60.00)
        `, [invoiceId]);

        console.log('✅ تم إضافة فواتير تجريبية');
      }
    }

    console.log('🎉 تم إضافة جميع البيانات التجريبية بنجاح!');
    process.exit(0);
  } catch (error) {
    console.error('❌ خطأ في إضافة البيانات:', error);
    process.exit(1);
  }
}

seedDatabase();
