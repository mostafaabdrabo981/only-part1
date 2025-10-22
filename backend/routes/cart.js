const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

// All cart routes require authentication
router.use(protect);

router.get('/', cartController.getCart);
router.post('/add', cartController.addItemToCart);
router.put('/update/:productId', cartController.updateCartItemQuantity);
router.delete('/remove/:productId', cartController.removeItemFromCart);
router.delete('/clear', cartController.clearCart);

module.exports = router;

