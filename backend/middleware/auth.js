const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../logger');

// protect middleware: verifies JWT, checks user existence/active status
// and enforces tokenInvalidBefore to support logout-all / password change
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Extract token from Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'غير مصرح لك بالوصول، يرجى تسجيل الدخول' });
    }

    // Verify token and extract payload
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ success:false, message:'Invalid token payload' });
    }

    // Ensure user still exists
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ success: false, message: 'المستخدم غير موجود' });
    }

    // Ensure account is active
    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'الحساب معطل' });
    }

    // Enforce tokenInvalidBefore: if user.tokenInvalidBefore exists and the
    // token was issued before that timestamp, reject the token.
    if (user.tokenInvalidBefore) {
      // decoded.iat is in seconds since epoch
      const tokenIssuedAtSec = decoded.iat || 0;
      const invalidBeforeSec = Math.floor(new Date(user.tokenInvalidBefore).getTime() / 1000);
      if (tokenIssuedAtSec <= invalidBeforeSec) {
        return res.status(401).json({ success: false, message: 'التوكن غير صالح بعد تبديل كلمة المرور أو تسجيل الخروج من جميع الأجهزة' });
      }
    }

    // Attach minimal user info to request for downstream handlers
    req.user = {
      userId: user._id.toString(),
      role: user.role,
      name: user.name,
      iat: decoded.iat
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'رمز غير صحيح' });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'انتهت صلاحية الرمز' });
    }

    res.status(500).json({ success: false, message: 'حدث خطأ في المصادقة' });
  }
};

// Role-based authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'غير مصرح لك بالوصول لهذا المورد' });
    }
    next();
  };
};

