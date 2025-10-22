const Product = require('../models/Product');
const Review = require('../models/Review');

// Get all products
exports.getProducts = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      search, 
      minPrice, 
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { status: 'active' };
    
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }
    if (search) {
      filter.$text = { $search: search };
    }

    // Allow filtering by traderId query param. If provided and valid, use it.
    // Otherwise, if the requester is an authenticated trader, default to their products.
    try {
      const qTid = req.query && req.query.traderId;
      if (qTid && qTid !== 'undefined' && qTid !== 'null') {
        filter.traderId = qTid;
      } else if (req.user && req.user.role === 'trader') {
        filter.traderId = req.user.userId || req.user._id;
      }
    } catch (err) {
      // ignore and continue without trader filter
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    // enforce numeric pagination and a reasonable max limit to avoid huge responses
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
    // Try Redis cache first (if available)
    let products = null;
    let total = 0;
    try {
      const redisClient = require('../server').redisClient;
      if (redisClient) {
        const cacheKey = `products:${JSON.stringify(filter)}:p${pageNum}:l${limitNum}:s${sortBy}:${sortOrder}`;
        const cached = await redisClient.get(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          products = parsed.products;
          total = parsed.total;
        }
      }
    } catch (e) {
      // ignore missing redis
    }

    if (!products) {
      products = await Product.find(filter)
        .lean()
        .populate('traderId', 'name storeName')
        .sort(sort)
        .limit(limitNum)
        .skip((pageNum - 1) * limitNum);

      // Get total count
      total = await Product.countDocuments(filter);

      // Store in redis cache for short TTL
      try {
        const redisClient = require('../server').redisClient;
        if (redisClient) {
          const cacheKey = `products:${JSON.stringify(filter)}:p${pageNum}:l${limitNum}:s${sortBy}:${sortOrder}`;
          await redisClient.setEx(cacheKey, 20, JSON.stringify({ products, total })); // 20s cache
        }
      } catch (e) {}
    }

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum),
          totalProducts: total,
          hasNextPage: pageNum * limitNum < total,
          hasPrevPage: pageNum > 1
        }
      }
    });

  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في جلب المنتجات',
      error: error.message
    });
  }
};

// Get single product
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('traderId', 'name storeName businessPhone');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    // Fetch reviews for this product and compute average
    const reviews = await Review.find({ productId: product._id }).sort({ createdAt: -1 });
    const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;

    res.json({
      success: true,
      data: { product, reviews, averageRating: avgRating }
    });

  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في جلب المنتج',
      error: error.message
    });
  }
};

// Create new product (for traders)
exports.createProduct = async (req, res) => {
  try {
    const productData = {
      ...req.body,
      traderId: req.user.userId
    };

    const product = new Product(productData);
    await product.save();

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المنتج بنجاح',
      data: { product }
    });

  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في إنشاء المنتج',
      error: error.message
    });
  }
};

// Initialize product without files - quick-create to avoid long uploads
exports.initProduct = async (req, res) => {
  try {
    const { name, price, category, description = '', stock = 0, tags = [] } = req.body || {};
    if (!name || price === undefined || !category) {
      return res.status(400).json({ success: false, message: 'name, price and category are required' });
    }

    const productData = {
      name,
      description,
      price,
      category,
      stock,
      traderId: req.user.userId,
      tags,
      // placeholders so validation passes; frontend should replace these via images API
      images: ['/placeholder.png'],
      mainImage: '/placeholder.png'
    };

    const product = new Product(productData);
    await product.save();

    res.status(201).json({ success: true, message: 'تم إنشاء المنتج مؤقتاً', data: { product } });
  } catch (error) {
    console.error('Init product error:', error);
    res.status(500).json({ success: false, message: 'خطأ في إنشاء المنتج المؤقت', error: error.message });
  }
};

// Update product images/mainImage after initial create (accepts JSON array of URLs)
exports.uploadProductImages = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'المنتج غير موجود' });

    // Authorization
    if (product.traderId.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'غير مصرح لك بتعديل هذا المنتج' });
    }

    const { images, mainImage } = req.body || {};
    if (Array.isArray(images) && images.length > 0) product.images = images;
    if (mainImage) product.mainImage = mainImage;

    await product.save();

    res.json({ success: true, message: 'تم تحديث صور المنتج', data: { product } });
  } catch (error) {
    console.error('Upload product images error:', error);
    res.status(500).json({ success: false, message: 'خطأ في رفع صور المنتج', error: error.message });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    // Check if user owns this product or is admin
    if (product.traderId.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بتعديل هذا المنتج'
      });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'تم تحديث المنتج بنجاح',
      data: { product: updatedProduct }
    });

  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في تحديث المنتج',
      error: error.message
    });
  }
};

// Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    // Check if user owns this product or is admin
    if (product.traderId.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'غير مصرح لك بحذف هذا المنتج'
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'تم حذف المنتج بنجاح'
    });

  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في حذف المنتج',
      error: error.message
    });
  }
};

// Test endpoint
exports.test = (req, res) => {
  res.json({
    success: true,
    message: 'Product controller is working! 📦',
    timestamp: new Date().toISOString()
  });
};

