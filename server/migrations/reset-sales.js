const pool = require('../config/database');

async function resetSalesData() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Starting database reset...\n');

    await client.query('BEGIN');

    // حذف بيانات الفواتير والمبيعات
    console.log('🗑️  Deleting invoice services...');
    await client.query('TRUNCATE TABLE invoice_services CASCADE');
    
    console.log('🗑️  Deleting invoice products...');
    await client.query('TRUNCATE TABLE invoice_products CASCADE');
    
    console.log('🗑️  Deleting invoices...');
    await client.query('TRUNCATE TABLE invoices CASCADE');
    
    console.log('🗑️  Deleting customers...');
    await client.query('TRUNCATE TABLE customers RESTART IDENTITY CASCADE');
    
    // إعادة تعيين الـ auto increment
    console.log('🔄 Resetting sequences...');
    await client.query('ALTER SEQUENCE customers_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE invoices_id_seq RESTART WITH 1');
    
    await client.query('COMMIT');
    
    console.log('\n✅ Database reset completed successfully!');
    console.log('📊 All sales data has been cleared.');
    console.log('👥 All customers have been removed.');
    console.log('🔢 ID sequences have been reset.');
    
    client.release();
    process.exit(0);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error resetting database:', error.message);
    client.release();
    process.exit(1);
  }
}

resetSalesData();
