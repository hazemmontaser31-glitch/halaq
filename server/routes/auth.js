const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

// تسجيل الدخول
router.post('/login', authController.login);

// الحصول على بيانات المستخدم الحالي
router.get('/me', verifyToken, authController.getCurrentUser);

// تغيير كلمة المرور
router.post('/change-password', verifyToken, authController.changePassword);

module.exports = router;
