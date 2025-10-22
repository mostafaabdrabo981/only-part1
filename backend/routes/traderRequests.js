const express = require('express');
const router = express.Router();
const TraderRequest = require('../models/TraderRequest');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Create a new trader request (authenticated users)
router.post('/', protect, async (req, res) => {
  try {
    const doc = await TraderRequest.create({ ...req.body });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all trader requests (admin only)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const items = await TraderRequest.find().sort({ requestDate: -1 });
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update request status (admin only)
router.post('/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { userId, status } = req.body;
    const updated = await TraderRequest.findOneAndUpdate(
      { userId },
      { status, ...(status === 'approved' ? { approvedDate: new Date() } : {}) },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Request not found' });

    // If approved, also promote the User and copy store fields from the request
    let updatedUser = null;
    if (status === 'approved') {
      const foundUser = await User.findOne({ email: userId });
      if (foundUser) {
        foundUser.traderStatus = 'approved';
        foundUser.role = 'trader';
        if (updated.storeName) foundUser.storeName = updated.storeName;
        if (updated.taxNumber) foundUser.taxNumber = updated.taxNumber;
        if (updated.businessPhone) foundUser.businessPhone = updated.businessPhone;
        if (updated.businessType) foundUser.businessType = updated.businessType;
        if (updated.businessDescription) foundUser.businessDescription = updated.businessDescription;
        if (updated.website) foundUser.website = updated.website;
        await foundUser.save();
        updatedUser = foundUser.toObject();
        delete updatedUser.password;
      }
    } else if (status === 'rejected') {
      const foundUser = await User.findOne({ email: userId });
      if (foundUser) {
        foundUser.traderStatus = 'rejected';
        await foundUser.save();
        updatedUser = foundUser.toObject();
        delete updatedUser.password;
      }
    }

    return res.json({ success: true, data: { request: updated, user: updatedUser } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;


