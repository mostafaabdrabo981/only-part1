const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Routes
router.post('/register',
  body('name').isString().isLength({ min: 2 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success:false, errors: errors.array() });
    next();
  },
  authController.register);
router.post('/login',
  body('email').isEmail(),
  body('password').exists(),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success:false, errors: errors.array() });
    next();
  },
  authController.login);
router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, authController.updateProfile);
router.post('/change-password', protect, authController.changePassword);
router.post('/logout-all', protect, authController.logoutAll);
router.delete('/', protect, authController.deleteAccount);
// Public endpoint to fetch admin user(s) — useful for admin email display in frontend
router.get('/admin', adminController.getAdmin);
router.get('/test', authController.test);
router.post('/refresh', authController.refresh);
router.post('/logout', protect, authController.logout);

module.exports = router;

