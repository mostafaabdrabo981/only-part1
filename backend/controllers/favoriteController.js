const Favorite = require('../models/Favorite');
const Product = require('../models/Product');

// Get user's favorites
exports.getFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({ userId: req.user.userId }).populate('productId');
    res.status(200).json({ success: true, data: favorites });
  } catch (error) {
    console.error('Error getting favorites:', error);
    res.status(500).json({ success: false, message: 'حدث خطأ عند جلب المفضلة', error: error.message });
  }
};

// Add item to favorites
exports.addFavorite = async (req, res) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'المنتج غير موجود' });
    }

    const existingFavorite = await Favorite.findOne({ userId: req.user.userId, productId });
    if (existingFavorite) {
      return res.status(409).json({ success: false, message: 'المنتج موجود بالفعل في المفضلة' });
    }

    const favorite = new Favorite({ userId: req.user.userId, productId });
    await favorite.save();
    const populatedFavorite = await favorite.populate('productId');
    res.status(201).json({ success: true, message: 'تم إضافة المنتج إلى المفضلة', data: populatedFavorite });
  } catch (error) {
    console.error('Error adding favorite:', error);
    res.status(500).json({ success: false, message: 'حدث خطأ عند إضافة المنتج للمفضلة', error: error.message });
  }
};

// Remove item from favorites
exports.removeFavorite = async (req, res) => {
  try {
    const { productId } = req.params;

    const result = await Favorite.findOneAndDelete({ userId: req.user.userId, productId });

    if (!result) {
      return res.status(404).json({ success: false, message: 'المنتج غير موجود في المفضلة للإزالة' });
    }

    res.status(200).json({ success: true, message: 'تمت إزالة المنتج من المفضلة' });
  } catch (error) {
    console.error('Error removing favorite:', error);
    res.status(500).json({ success: false, message: 'حدث خطأ عند إزالة المنتج من المفضلة', error: error.message });
  }
};

// Check if product is in favorites
exports.checkFavorite = async (req, res) => {
  try {
    const { productId } = req.params;
    const favorite = await Favorite.findOne({ userId: req.user.userId, productId });
    res.status(200).json({ success: true, isFavorite: !!favorite });
  } catch (error) {
    console.error('Error checking favorite:', error);
    res.status(500).json({ success: false, message: 'حدث خطأ عند التحقق من المفضلة', error: error.message });
  }
};

