const pool = require('../config/database');
const bcrypt = require('bcryptjs');

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, role, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'فشل في جلب المستخدمين' });
  }
};

// Get single user
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT id, username, role, created_at FROM users WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'المستخدم غير موجود' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'فشل في جلب بيانات المستخدم' });
  }
};

// Create new user
const createUser = async (req, res) => {
  try {
    const { username, password, role } = req.body;
    
    // Validation
    if (!username || !password || !role) {
      return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
    }
    
    if (role !== 'admin' && role !== 'cashier') {
      return res.status(400).json({ error: 'نوع المستخدم غير صحيح' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
    }
    
    // Check if username already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );
    
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'اسم المستخدم موجود بالفعل' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Insert new user
    const result = await pool.query(
      `INSERT INTO users (username, password, role) 
       VALUES ($1, $2, $3) 
       RETURNING id, username, role, created_at`,
      [username, hashedPassword, role]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'فشل في إنشاء المستخدم' });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, password, role } = req.body;
    
    // Check if user exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE id = $1',
      [id]
    );
    
    if (existingUser.rows.length === 0) {
      return res.status(404).json({ error: 'المستخدم غير موجود' });
    }
    
    // Validation
    if (role && role !== 'admin' && role !== 'cashier') {
      return res.status(400).json({ error: 'نوع المستخدم غير صحيح' });
    }
    
    if (password && password.length < 6) {
      return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
    }
    
    // Check if new username already exists (if username is being changed)
    if (username) {
      const duplicateUser = await pool.query(
        'SELECT id FROM users WHERE username = $1 AND id != $2',
        [username, id]
      );
      
      if (duplicateUser.rows.length > 0) {
        return res.status(400).json({ error: 'اسم المستخدم موجود بالفعل' });
      }
    }
    
    // Build update query dynamically
    let updateFields = [];
    let values = [];
    let paramIndex = 1;
    
    if (username) {
      updateFields.push(`username = $${paramIndex}`);
      values.push(username);
      paramIndex++;
    }
    
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateFields.push(`password = $${paramIndex}`);
      values.push(hashedPassword);
      paramIndex++;
    }
    
    if (role) {
      updateFields.push(`role = $${paramIndex}`);
      values.push(role);
      paramIndex++;
    }
    
    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'لا توجد بيانات للتحديث' });
    }
    
    values.push(id);
    
    const result = await pool.query(
      `UPDATE users 
       SET ${updateFields.join(', ')} 
       WHERE id = $${paramIndex} 
       RETURNING id, username, role, created_at`,
      values
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'فشل في تحديث المستخدم' });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user exists
    const existingUser = await pool.query(
      'SELECT id, username FROM users WHERE id = $1',
      [id]
    );
    
    if (existingUser.rows.length === 0) {
      return res.status(404).json({ error: 'المستخدم غير موجود' });
    }
    
    // Don't allow deleting the default admin
    if (existingUser.rows[0].username === 'admin') {
      return res.status(400).json({ error: 'لا يمكن حذف المستخدم الرئيسي' });
    }
    
    // Check if this is the logged-in user
    if (req.user && req.user.userId === parseInt(id)) {
      return res.status(400).json({ error: 'لا يمكنك حذف حسابك الحالي' });
    }
    
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    
    res.json({ message: 'تم حذف المستخدم بنجاح' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'فشل في حذف المستخدم' });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
