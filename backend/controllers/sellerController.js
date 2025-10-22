const Seller = require('../models/Seller');
const Product = require('../models/Product');
const User = require('../models/User');

// Get seller by id or slug
exports.getSeller = async (req, res) => {
  try {
    const idOrSlug = req.params.id;
    let seller = null;
    if (/^[0-9a-fA-F]{24}$/.test(idOrSlug)) {
      seller = await Seller.findById(idOrSlug).lean();
    }
    if (!seller) {
      seller = await Seller.findOne({ storeUrlSlug: idOrSlug }).lean();
    }

    if (!seller) {
      // fallback: try to find a User with this id or storeName
      try {
        let user = null;
        if (/^[0-9a-fA-F]{24}$/.test(idOrSlug)) {
          user = await User.findById(idOrSlug).lean();
        }
        if (!user) {
          user = await User.findOne({ storeName: idOrSlug }).lean();
        }
        if (user) {
          // build a lightweight seller view from user
          seller = {
            _id: user._id,
            userId: user._id,
            name: user.storeName || user.name,
            logoUrl: user.avatar || null,
            description: user.businessDescription || '',
            storeUrlSlug: user.storeName || null,
            contact: { email: user.email, phone: user.businessPhone || user.phone },
            verified: false,
            meta: { followers: 0, rating: 0 }
          };
        }
      } catch (uErr) {
        console.error('Seller fallback user lookup failed:', uErr);
      }
    }

    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found' });

    res.json({ success: true, data: { seller } });
  } catch (err) {
    console.error('Get seller error:', err);
    res.status(500).json({ success: false, message: 'Error fetching seller', error: err.message });
  }
};

// Get products for a seller with pagination and sorting
exports.getSellerProducts = async (req, res) => {
  try {
    const idOrSlug = req.params.id;
    let seller = null;
    if (/^[0-9a-fA-F]{24}$/.test(idOrSlug)) {
      seller = await Seller.findById(idOrSlug).lean();
    }
    if (!seller) seller = await Seller.findOne({ storeUrlSlug: idOrSlug }).lean();
    // if still no Seller, try User fallback and use their _id as traderId
    if (!seller) {
      try {
        let user = null;
        if (/^[0-9a-fA-F]{24}$/.test(idOrSlug)) {
          user = await User.findById(idOrSlug).lean();
        }
        if (!user) user = await User.findOne({ storeName: idOrSlug }).lean();
        if (user) {
          // create a minimal seller-like object for product lookup
          seller = { userId: user._id, _id: user._id };
        }
      } catch (uErr) {
        console.error('User fallback lookup failed:', uErr);
      }
    }
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found' });

    const { page = 1, limit = 12, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 12));

    const filter = { traderId: seller.userId, status: 'active' };
    const sort = {}; sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const products = await Product.find(filter).lean().sort(sort).limit(limitNum).skip((pageNum-1)*limitNum).select('name price mainImage category rating');
    const total = await Product.countDocuments(filter);

    res.json({ success: true, data: { products, pagination: { currentPage: pageNum, totalPages: Math.ceil(total/limitNum), totalProducts: total } } });
  } catch (err) {
    console.error('Get seller products error:', err);
    res.status(500).json({ success: false, message: 'Error fetching seller products', error: err.message });
  }
};


