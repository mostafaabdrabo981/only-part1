const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const { protect } = require('../middleware/auth');

// All favorite routes require authentication
router.use(protect);

router.get('/', favoriteController.getFavorites);
router.post('/add', favoriteController.addFavorite);
router.delete('/remove/:productId', favoriteController.removeFavorite);
router.get('/check/:productId', favoriteController.checkFavorite);

module.exports = router;

