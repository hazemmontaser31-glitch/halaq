const fs = require('fs');
const path = require('path');
const pool = require('../config/database');

async function runMigrations() {
  console.log('🚀 بدء تنفيذ Migrations...');
  
  try {
    const schemaSQL = fs.readFileSync(
      path.join(__dirname, 'schema.sql'),
      'utf8'
    );
    
    await pool.query(schemaSQL);
    console.log('✅ تم إنشاء جداول قاعدة البيانات بنجاح');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ خطأ في تنفيذ Migrations:', error);
    process.exit(1);
  }
}

runMigrations();
