const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, requireAuth, requireAdmin } = require('../middleware/auth');

// جميع الـ Routes تحتاج authentication
router.use(verifyToken);
router.use(requireAuth);

// الحصول على جميع المنتجات
router.get('/', productController.getAllProducts);

// البحث بالباركود
router.get('/barcode/:barcode', productController.searchByBarcode);

// Admin only routes
router.post('/', requireAdmin, productController.createProduct);
router.put('/:id', requireAdmin, productController.updateProduct);
router.delete('/:id', requireAdmin, productController.deleteProduct);
router.post('/:id/stock', requireAdmin, productController.updateStock);

module.exports = router;
