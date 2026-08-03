const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { verifyToken, requireAuth, requireAdmin } = require('../middleware/auth');

// جميع الـ Routes تحتاج authentication
router.use(verifyToken);
router.use(requireAuth);

// الحصول على جميع الخدمات
router.get('/', serviceController.getAllServices);

// Admin only routes
router.post('/', requireAdmin, serviceController.createService);
router.put('/:id', requireAdmin, serviceController.updateService);
router.delete('/:id', requireAdmin, serviceController.deleteService);

module.exports = router;
