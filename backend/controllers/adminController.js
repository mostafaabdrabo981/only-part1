const User = require('../models/User');

// Return admin user(s)
exports.getAdmin = async (req, res) => {
  try {
    const admins = await User.find({ role: 'admin' }).select('-password');
    res.json({ success: true, data: { admins } });
  } catch (error) {
    console.error('Get admin error:', error);
    res.status(500).json({ success: false, message: 'خطأ في جلب بيانات الأدمن' });
  }
};

// Approve trader request: set traderStatus to 'approved' and save optional store fields.
exports.approveTrader = async (req, res) => {
  try {
    const { userId, storeName, taxNumber, businessPhone, businessType, businessDescription, website } = req.body || {};
    if (!userId) return res.status(400).json({ success: false, message: 'Missing userId' });

    const user = await User.findOne({ email: userId });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.traderStatus = 'approved';
    // Promote role to 'trader' so permissions that rely on role also work
    user.role = 'trader';
    if (storeName) user.storeName = storeName;
    if (taxNumber) user.taxNumber = taxNumber;
    if (businessPhone) user.businessPhone = businessPhone;
    if (businessType) user.businessType = businessType;
    if (businessDescription) user.businessDescription = businessDescription;
    if (website) user.website = website;

    await user.save();

    res.json({ success: true, message: 'User approved as trader', data: { user } });
  } catch (error) {
    console.error('Approve trader error:', error);
    res.status(500).json({ success: false, message: 'Error approving trader', error: error.message });
  }
};

// Reject trader request: set traderStatus to 'rejected'
exports.rejectTrader = async (req, res) => {
  try {
    const { userId } = req.body || {};
    if (!userId) return res.status(400).json({ success: false, message: 'Missing userId' });

    const user = await User.findOne({ email: userId });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.traderStatus = 'rejected';
    await user.save();

    res.json({ success: true, message: 'User trader request rejected', data: { user } });
  } catch (error) {
    console.error('Reject trader error:', error);
    res.status(500).json({ success: false, message: 'Error rejecting trader', error: error.message });
  }
};

// Get aggregated admin stats (orders, vendors, top products, revenue)
exports.getStats = async (req, res) => {
  try {
    const Order = require('../models/Order');
    const Product = require('../models/Product');
    const User = require('../models/User');

    // Orders counts by status
    const ordersByStatusAgg = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const ordersByStatus = ordersByStatusAgg.reduce((acc, cur) => { acc[cur._id] = cur.count; return acc; }, {});

    // Sales totals for time windows
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay); startOfWeek.setDate(startOfWeek.getDate() - 7);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const sumForPeriod = async (startDate) => {
      const r = await Order.aggregate([
        { $match: { orderDate: { $gte: startDate }, paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }
      ]);
      return r && r[0] ? r[0] : { total: 0, count: 0 };
    };

    const day = await sumForPeriod(startOfDay);
    const week = await sumForPeriod(startOfWeek);
    const month = await sumForPeriod(startOfMonth);
    const year = await sumForPeriod(startOfYear);

    // Active vendors and pending trader requests
    const activeVendorsCount = await User.countDocuments({ role: 'trader', isActive: true, traderStatus: 'approved' });
    const pendingVendorsCount = await User.countDocuments({ traderStatus: 'pending' });

    // Top products by sales (sum of quantities in orders)
    const topProductsAgg = await Order.aggregate([
      { $unwind: '$products' },
      { $group: { _id: '$products.productId', totalSold: { $sum: '$products.quantity' } } },
      { $sort: { totalSold: -1 } },
      { $limit: 8 },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
      { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
      { $project: { totalSold: 1, 'product.name': 1, 'product.category': 1 } }
    ]);

    const topProducts = topProductsAgg.map(t => ({ name: t.product?.name || 'Unknown', category: t.product?.category || '', sales: t.totalSold }));

    res.json({
      success: true,
      data: {
        stats: {
          ordersByStatus,
          activeVendors: activeVendorsCount,
          pendingVendors: pendingVendorsCount,
          revenue: { day: day.total || 0, week: week.total || 0, month: month.total || 0, year: year.total || 0 }
        },
        salesChart: [],
        topProducts,
        vendors: []
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ success: false, message: 'Error fetching admin stats', error: error.message });
  }
};

// Return vendors (users with traderStatus or role trader) and attach their trader request if any
exports.getVendors = async (req, res) => {
  try {
    const User = require('../models/User');
    const TraderRequest = require('../models/TraderRequest');

    // find users who applied to be traders or are traders
    const users = await User.find({ $or: [ { role: 'trader' }, { traderStatus: { $in: ['pending','approved','rejected'] } } ] }).select('-password');

    // attach trader request if exists
    const vendors = await Promise.all(users.map(async u => {
      const tr = await TraderRequest.findOne({ userId: u.email }).lean();
      return { user: u.toObject(), traderRequest: tr || null };
    }));

    res.json({ success: true, data: { vendors } });
  } catch (error) {
    console.error('Get vendors error:', error);
    res.status(500).json({ success: false, message: 'Error fetching vendors', error: error.message });
  }
};

// Disable or enable a vendor account
exports.setVendorActive = async (req, res) => {
  try {
    const { userId, active } = req.body || {};
    if (!userId) return res.status(400).json({ success: false, message: 'Missing userId' });
    const User = require('../models/User');
    const u = await User.findOne({ email: userId });
    if (!u) return res.status(404).json({ success: false, message: 'User not found' });
    u.isActive = !!active;
    await u.save();
    const userObj = u.toObject(); delete userObj.password;
    res.json({ success: true, data: { user: userObj } });
  } catch (error) {
    console.error('Set vendor active error:', error);
    res.status(500).json({ success: false, message: 'Error updating vendor', error: error.message });
  }
};

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const User = require('../models/User');
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: { users } });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: 'Error fetching users', error: error.message });
  }
};

// Get orders for admin panel
exports.getOrders = async (req, res) => {
  try {
    const Order = require('../models/Order');
    const orders = await Order.find()
      .populate('userId', 'name email')
      .populate('traderId', 'name storeName')
      .sort({ orderDate: -1 })
      .limit(500);

    res.json({ success: true, data: { orders } });
  } catch (error) {
    console.error('Get admin orders error:', error);
    res.status(500).json({ success: false, message: 'Error fetching orders', error: error.message });
  }
};
