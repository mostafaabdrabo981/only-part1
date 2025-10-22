const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Admin stats
router.get('/stats', adminController.getStats);

// Vendors: list, enable/disable
router.get('/vendors', adminController.getVendors);
router.post('/vendors/active', adminController.setVendorActive);

// Users
router.get('/users', adminController.getAllUsers);

// Orders (admin)
router.get('/orders', adminController.getOrders);

// Approve trader
router.post('/approve', adminController.approveTrader);

// Reject trader
router.post('/reject', adminController.rejectTrader);

module.exports = router;


