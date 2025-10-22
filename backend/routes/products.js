const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const reviewController = require('../controllers/reviewController');

// Public routes
router.get('/', productController.getProducts);
router.get('/:id', productController.getProduct);
router.get('/test', productController.test);

// Protected routes (for traders and admins)
router.post('/', protect, authorize('trader', 'admin'), productController.createProduct);
// Quick initialize product without files
router.post('/init', protect, authorize('trader', 'admin'), productController.initProduct);
// Upload images (JSON body with array of image URLs)
router.post('/:id/images', protect, authorize('trader', 'admin'), productController.uploadProductImages);
router.put('/:id', protect, productController.updateProduct);
router.delete('/:id', protect, productController.deleteProduct);

// Reviews
router.get('/:id/reviews', reviewController.getReviewsForProduct);
router.post('/:id/reviews', protect, reviewController.postReviewForProduct);

module.exports = router;

