const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { verifyToken, requireAuth } = require('../middleware/auth');

// جميع الـ Routes تحتاج authentication
router.use(verifyToken);
router.use(requireAuth);

// الحصول على جميع العملاء
router.get('/', customerController.getAllCustomers);

// البحث بالهاتف
router.get('/phone/:phone', customerController.searchByPhone);

// إضافة عميل جديد
router.post('/', customerController.createCustomer);

// تحديث عميل
router.put('/:id', customerController.updateCustomer);

// حذف عميل
router.delete('/:id', customerController.deleteCustomer);

// تاريخ نقاط الولاء
router.get('/:id/loyalty-history', customerController.getLoyaltyHistory);

// فواتير العميل
router.get('/:id/invoices', customerController.getCustomerInvoices);

module.exports = router;
