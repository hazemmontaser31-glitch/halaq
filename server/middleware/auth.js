const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware للتحقق من الـ Token
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(403).json({ 
      success: false, 
      message: 'يجب تسجيل الدخول أولاً' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'جلسة منتهية الصلاحية، يرجى تسجيل الدخول مرة أخرى' 
    });
  }
};

// Middleware للتحقق من صلاحية Admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'غير مصرح لك بالوصول - صلاحيات أدمن فقط' 
    });
  }
  next();
};

// Middleware للتحقق من صلاحية Admin أو Cashier
const requireAuth = (req, res, next) => {
  if (!['admin', 'cashier'].includes(req.user.role)) {
    return res.status(403).json({ 
      success: false, 
      message: 'غير مصرح لك بالوصول' 
    });
  }
  next();
};

module.exports = { verifyToken, requireAdmin, requireAuth };
