const pool = require('../config/database');

async function resetSalesData() {
  try {
    console.log('🔄 Starting database reset...\n');

    // حذف بيانات الفواتير والمبيعات
    console.log('🗑️  Deleting invoice services...');
    await pool.query('TRUNCATE TABLE invoice_services CASCADE');
    
    console.log('🗑️  Deleting invoice products...');
    await pool.query('TRUNCATE TABLE invoice_products CASCADE');
    
    console.log('🗑️  Deleting invoices...');
    await pool.query('TRUNCATE TABLE invoices CASCADE');
    
    console.log('🗑️  Deleting customers...');
    await pool.query('TRUNCATE TABLE customers RESTART IDENTITY CASCADE');
    
    // إعادة تعيين الـ auto increment
    console.log('🔄 Resetting sequences...');
    await pool.query('ALTER SEQUENCE customers_id_seq RESTART WITH 1');
    await pool.query('ALTER SEQUENCE invoices_id_seq RESTART WITH 1');
    
    // تصفير إحصائيات المنتجات (optional)
    console.log('🔄 Resetting product statistics...');
    await pool.query('UPDATE products SET stock_quantity = 100 WHERE stock_quantity < 10');
    
    console.log('\n✅ Database reset completed successfully!');
    console.log('📊 All sales data has been cleared.');
    console.log('👥 All customers have been removed.');
    console.log('🔢 ID sequences have been reset.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    process.exit(1);
  }
}

resetSalesData();
