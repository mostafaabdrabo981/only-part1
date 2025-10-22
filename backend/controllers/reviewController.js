const Review = require('../models/Review');
const Product = require('../models/Product');

// Get reviews for a product
exports.getReviewsForProduct = async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: { reviews } });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ success: false, message: 'خطأ في جلب المراجعات', error: error.message });
  }
};

// Post a new review (upsert per user; name comes from authenticated account)
exports.postReviewForProduct = async (req, res) => {
  try {
    const { rating, comment } = req.body || {};
    if (!rating || typeof rating !== 'number') return res.status(400).json({ success: false, message: 'rating (number) is required' });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'المنتج غير موجود' });

    // Ensure authenticated user
    if (!req.user || !req.user.userId) return res.status(401).json({ success: false, message: 'يجب تسجيل الدخول لإرسال تقييم' });

    const userId = req.user.userId;
    const userName = req.user.name || 'مستخدم';

    // Upsert: one review per user per product
    const existing = await Review.findOne({ productId: product._id, userId });
    let review;
    if (existing) {
      existing.rating = rating;
      existing.comment = comment || '';
      existing.name = userName; // keep name synced to account
      review = await existing.save();
    } else {
      review = new Review({ productId: product._id, userId, name: userName, rating, comment: comment || '' });
      await review.save();
    }

    // Recalculate average on the product document
    const reviews = await Review.find({ productId: product._id });
    const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;
    product.rating = product.rating || {};
    product.rating.average = avg;
    product.rating.count = reviews.length;
    await product.save();

    res.status(existing ? 200 : 201).json({ success: true, data: { review }, averageRating: avg });
  } catch (error) {
    console.error('Post review error:', error);
    res.status(500).json({ success: false, message: 'خطأ في إضافة المراجعة', error: error.message });
  }
};


