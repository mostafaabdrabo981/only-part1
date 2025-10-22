const express = require('express');
const router = express.Router();
const sellerController = require('../controllers/sellerController');

// Public
router.get('/:id', sellerController.getSeller);
router.get('/:id/products', sellerController.getSellerProducts);

module.exports = router;




