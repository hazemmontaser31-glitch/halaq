const pool = require('../config/database');

// الحصول على جميع المنتجات
exports.getAllProducts = async (req, res) => {
  try {
    const { category, is_active, low_stock } = req.query;

    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (category) {
      query += ` AND category = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    if (is_active !== undefined) {
      query += ` AND is_active = $${paramCount}`;
      params.push(is_active === 'true');
      paramCount++;
    }

    if (low_stock === 'true') {
      query += ' AND stock_quantity <= min_stock_level';
    }

    query += ' ORDER BY category, name';

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المنتجات'
    });
  }
};

// البحث بالباركود
exports.searchByBarcode = async (req, res) => {
  try {
    const { barcode } = req.params;

    const result = await pool.query(
      'SELECT * FROM products WHERE barcode = $1 AND is_active = true',
      [barcode]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Search product error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في البحث عن المنتج'
    });
  }
};

// إضافة منتج جديد
exports.createProduct = async (req, res) => {
  try {
    const { 
      name, description, price, cost_price, 
      stock_quantity, min_stock_level, barcode, category 
    } = req.body;

    if (!name || !price) {
      return res.status(400).json({
        success: false,
        message: 'الاسم والسعر مطلوبان'
      });
    }

    const result = await pool.query(
      `INSERT INTO products (
        name, description, price, cost_price, 
        stock_quantity, min_stock_level, barcode, category
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        name, description, price, cost_price || null,
        stock_quantity || 0, min_stock_level || 5, 
        barcode || null, category || null
      ]
    );

    res.status(201).json({
      success: true,
      message: 'تم إضافة المنتج بنجاح',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في إضافة المنتج'
    });
  }
};

// تحديث منتج
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, description, price, cost_price, 
      stock_quantity, min_stock_level, barcode, category, is_active 
    } = req.body;

    const result = await pool.query(
      `UPDATE products 
       SET name = $1, description = $2, price = $3, cost_price = $4,
           stock_quantity = $5, min_stock_level = $6, barcode = $7, 
           category = $8, is_active = $9
       WHERE id = $10
       RETURNING *`,
      [
        name, description, price, cost_price, stock_quantity, 
        min_stock_level, barcode, category, is_active, id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث المنتج بنجاح',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث المنتج'
    });
  }
};

// حذف منتج
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM products WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم حذف المنتج بنجاح'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف المنتج'
    });
  }
};

// تحديث المخزون
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, operation } = req.body; // operation: 'add' or 'subtract'

    let query;
    if (operation === 'add') {
      query = 'UPDATE products SET stock_quantity = stock_quantity + $1 WHERE id = $2 RETURNING *';
    } else {
      query = 'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2 RETURNING *';
    }

    const result = await pool.query(query, [quantity, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث المخزون بنجاح',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث المخزون'
    });
  }
};
