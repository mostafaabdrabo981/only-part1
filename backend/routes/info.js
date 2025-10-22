const express = require('express');
const router = express.Router();
const infoController = require('../controllers/infoController');
const { protect } = require('../middleware/auth');

// The Account page expects these endpoints; provide placeholders until real implementations exist.
// Protected: require authentication for user-specific data
router.get('/orders', protect, infoController.getOrders);
router.get('/payments', protect, infoController.getPayments);
router.get('/addresses', protect, infoController.getAddresses);
router.get('/support/tickets', protect, infoController.getSupportTickets);

module.exports = router;


