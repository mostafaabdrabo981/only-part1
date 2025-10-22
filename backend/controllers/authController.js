const User = require('../models/User');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const RefreshToken = require('../models/RefreshToken');
const bcrypt = require('bcryptjs');
const logger = require('../logger');

// access token generator (short)
const generateAccessToken = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '15m' });

// create a random refresh token string (stored hashed in DB)
const createRefreshTokenString = () => crypto.randomBytes(64).toString('hex');

// Register new user
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    // If DB is not connected (dev), avoid throwing and return a simulated success response
    const dbConnected = mongoose.connection && mongoose.connection.readyState === 1;

    if (dbConnected) {
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'البريد الإلكتروني مسجل بالفعل' });
      }

      // Create new user and persist
      const user = new User({ name, email, password, phone, address });
      await user.save();

      const accessToken = generateAccessToken(user._id);
      // create refresh token record
      const refreshPlain = createRefreshTokenString();
      const hashed = await bcrypt.hash(refreshPlain, parseInt(process.env.BCRYPT_SALT_ROUNDS || '12'));
      const rt = new RefreshToken({ userId: user._id, token: hashed, expiresAt: new Date(Date.now() + 7*24*60*60*1000) });
      await rt.save();

      // Set refreshToken cookie with SameSite=None to allow cross-site usage from frontend domain
      res.cookie('refreshToken', refreshPlain, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'None', maxAge: 7*24*60*60*1000 });
      return res.status(201).json({ success: true, message: 'تم إنشاء الحساب بنجاح', data: { user, accessToken } });
    }

    // DB not connected - simulate user creation for development so frontend can proceed
    const simulatedId = mongoose.Types.ObjectId();
    const user = { _id: simulatedId, name, email, phone, address, role: 'client', createdAt: new Date() };
    const accessToken = generateAccessToken(user._id);
    const refreshPlain = createRefreshTokenString();
    // Do NOT attempt to save refresh token when DB is down; still set cookie for dev flow
    res.cookie('refreshToken', refreshPlain, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Lax', maxAge: 7*24*60*60*1000 });
    return res.status(201).json({ success: true, message: 'تم إنشاء الحساب (محليًا)', data: { user, accessToken } });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في إنشاء الحساب',
      error: error.message
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    // If DB is down, simulate successful login for development flows
    const dbConnected = mongoose.connection && mongoose.connection.readyState === 1;
    if (!dbConnected) {
      // Simulate user object (do NOT persist)
      const simulatedId = mongoose.Types.ObjectId();
      const user = { _id: simulatedId, name: 'Dev User', email, phone: '', address: '', role: 'client' };
      const accessToken = generateAccessToken(user._id);
      const refreshPlain = createRefreshTokenString();
      // set cookie for dev flow but do not store in DB
      res.cookie('refreshToken', refreshPlain, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Lax', maxAge: 7*24*60*60*1000 });
      logger.info('Simulated login (DB down)', { email, ip: req.ip });
      return res.json({ success: true, message: 'تم تسجيل الدخول (محليًا)', data: { user, accessToken } });
    }

    // Find user by email
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'الحساب معطل، يرجى التواصل مع الإدارة' });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const accessToken = generateAccessToken(user._id);
    const refreshPlain = createRefreshTokenString();
    const hashed = await bcrypt.hash(refreshPlain, parseInt(process.env.BCRYPT_SALT_ROUNDS || '12'));
    const rt = new RefreshToken({ userId: user._id, token: hashed, expiresAt: new Date(Date.now() + 7*24*60*60*1000) });
    await rt.save();
    res.cookie('refreshToken', refreshPlain, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'None', maxAge: 7*24*60*60*1000 });
    logger.info('User logged in', { userId: user._id, ip: req.ip });
    res.json({ success: true, message: 'تم تسجيل الدخول بنجاح', data: { user, accessToken } });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في تسجيل الدخول',
      error: error.message
    });
  }
};

// Get current user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    res.json({
      success: true,
      data: { user }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'حدث خطأ في جلب الملف الشخصي',
      error: error.message
    });
  }
};

// Update profile (name / phone / address / avatar)
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, phone, address, avatar } = req.body || {};
    const update = {};
    if (name) update.name = name;
    if (phone) update.phone = phone;
    if (address) update.address = address;
    if (avatar) update.avatar = avatar;

    const user = await User.findByIdAndUpdate(userId, update, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: { user } });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Error updating profile', error: error.message });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) return res.status(400).json({ success: false, message: 'Missing passwords' });

    const user = await User.findById(userId).select('+password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const ok = await user.comparePassword(currentPassword);
    if (!ok) return res.status(401).json({ success: false, message: 'Current password is incorrect' });

    user.password = newPassword;
    // set tokenInvalidBefore to now so old tokens are invalidated
    user.tokenInvalidBefore = new Date();
    await user.save();
    // revoke refresh tokens for this user
    await RefreshToken.deleteMany({ userId: user._id });

    res.json({ success: true, message: 'Password changed' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Error changing password', error: error.message });
  }
};

// Logout all devices (invalidate existing tokens)
exports.logoutAll = async (req, res) => {
  try {
    const userId = req.user.userId;
    await User.findByIdAndUpdate(userId, { tokenInvalidBefore: new Date() });
    await RefreshToken.deleteMany({ userId });
    res.clearCookie('refreshToken');
    res.json({ success: true, message: 'Logged out from all devices' });
  } catch (error) {
    console.error('Logout all error:', error);
    res.status(500).json({ success: false, message: 'Error logging out from all devices' });
  }
};

// Delete account
exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user.userId;
    await User.findByIdAndDelete(userId);
    // TODO: cascade delete or mark related resources (orders, cart, favorites) as needed
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ success: false, message: 'Error deleting account' });
  }
};

// Test endpoint
exports.test = (req, res) => {
  res.json({
    success: true,
    message: 'Auth controller is working! 🔐',
    timestamp: new Date().toISOString()
  });
};

// Refresh endpoint: exchange refresh cookie for new access token (and rotate)
exports.refresh = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ success: false, message: 'No refresh token' });
    // find hashed token in DB
    const records = await RefreshToken.find({}); // will filter via bcrypt compare
    let matched = null;
    for (const r of records) {
      const ok = await bcrypt.compare(token, r.token);
      if (ok) { matched = r; break; }
    }
    if (!matched) return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    if (new Date() > matched.expiresAt) { await RefreshToken.findByIdAndDelete(matched._id); return res.status(401).json({ success:false, message:'Refresh token expired' }); }
    const user = await User.findById(matched.userId);
    if (!user) return res.status(401).json({ success:false, message:'User not found' });
    await RefreshToken.findByIdAndDelete(matched._id);
    const newPlain = createRefreshTokenString();
    const newHashed = await bcrypt.hash(newPlain, parseInt(process.env.BCRYPT_SALT_ROUNDS || '12'));
    const newRec = new RefreshToken({ userId: user._id, token: newHashed, expiresAt: new Date(Date.now() + 7*24*60*60*1000) });
    await newRec.save();
  res.cookie('refreshToken', newPlain, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'None', maxAge: 7*24*60*60*1000 });
    const access = generateAccessToken(user._id);
    res.json({ success:true, data:{ accessToken: access }});
  } catch (err) {
    console.error('Refresh error', err);
    res.status(401).json({ success:false, message:'Invalid refresh token' });
  }
};

// Logout (single device) - remove matching refresh token and clear cookie
exports.logout = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      // restrict search to this user when possible
      const records = await RefreshToken.find({ userId: req.user.userId });
      for (const r of records) {
        const ok = await bcrypt.compare(token, r.token);
        if (ok) {
          await RefreshToken.findByIdAndDelete(r._id);
          break;
        }
      }
    }
  res.clearCookie('refreshToken', { sameSite: 'None', secure: process.env.NODE_ENV === 'production' });
    res.json({ success: true, message: 'Logged out' });
  } catch (err) {
    console.error('Logout error', err);
    res.status(500).json({ success: false, message: 'Error during logout' });
  }
};

