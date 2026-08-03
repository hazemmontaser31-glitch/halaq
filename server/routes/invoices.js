const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const { verifyToken, requireAuth } = require('../middleware/auth');

// جميع الـ Routes تحتاج authentication
router.use(verifyToken);
router.use(requireAuth);

// الحصول على جميع الفواتير
router.get('/', invoiceController.getAllInvoices);

// الحصول على فاتورة محددة
router.get('/:id', invoiceController.getInvoiceById);

// إنشاء فاتورة جديدة
router.post('/', invoiceController.createInvoice);

// إلغاء فاتورة
router.post('/:id/cancel', invoiceController.cancelInvoice);

module.exports = router;
