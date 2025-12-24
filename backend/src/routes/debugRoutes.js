const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Development-only: check demo users existence
router.get('/demo-users', async (req, res) => {
  try {
    const admin = await User.findOne({ email: 'admin@dailydash.com' }).select('-password');
    const user = await User.findOne({ email: 'user@dailydash.com' }).select('-password');

    res.json({
      success: true,
      adminExists: !!admin,
      userExists: !!user,
      admin: admin ? { id: admin._id, email: admin.email, role: admin.role, name: admin.name } : null,
      user: user ? { id: user._id, email: user.email, role: user.role, name: user.name } : null,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
