const pool = require('../config/database');

// الحصول على جميع الخدمات
exports.getAllServices = async (req, res) => {
  try {
    const { category, is_active } = req.query;

    let query = 'SELECT * FROM services WHERE 1=1';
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

    query += ' ORDER BY category, name';

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الخدمات'
    });
  }
};

// إضافة خدمة جديدة
exports.createService = async (req, res) => {
  try {
    const { name, description, price, duration_minutes, category } = req.body;

    if (!name || !price) {
      return res.status(400).json({
        success: false,
        message: 'الاسم والسعر مطلوبان'
      });
    }

    const result = await pool.query(
      `INSERT INTO services (name, description, price, duration_minutes, category)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, description, price, duration_minutes, category]
    );

    res.status(201).json({
      success: true,
      message: 'تم إضافة الخدمة بنجاح',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في إضافة الخدمة'
    });
  }
};

// تحديث خدمة
exports.updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, duration_minutes, category, is_active } = req.body;

    const result = await pool.query(
      `UPDATE services 
       SET name = $1, description = $2, price = $3, 
           duration_minutes = $4, category = $5, is_active = $6
       WHERE id = $7
       RETURNING *`,
      [name, description, price, duration_minutes, category, is_active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الخدمة غير موجودة'
      });
    }

    res.json({
      success: true,
      message: 'تم تحديث الخدمة بنجاح',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث الخدمة'
    });
  }
};

// حذف خدمة
exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM services WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'الخدمة غير موجودة'
      });
    }

    res.json({
      success: true,
      message: 'تم حذف الخدمة بنجاح'
    });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف الخدمة'
    });
  }
};
