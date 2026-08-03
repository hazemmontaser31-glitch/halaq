const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

// جميع الـ Routes تحتاج authentication و Admin role
router.use(verifyToken);
router.use(requireAdmin);

// تقرير المبيعات
router.get('/sales', reportController.getSalesReport);

// إحصائيات Dashboard
router.get('/dashboard', reportController.getDashboardStats);

// تقرير الحلاقين
router.get('/barbers', reportController.getBarbersReport);

// تقرير أرباح المنتجات
router.get('/products-profit', reportController.getProductsProfitReport);

// تقرير أفضل العملاء
router.get('/top-customers', reportController.getTopCustomersReport);

module.exports = router;
