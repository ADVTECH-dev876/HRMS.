const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    const generic = { message: 'Invalid email or password' };

    if (!user || !user.isActive) return res.status(401).json(generic);
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json(generic);

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

    res.json({
      token,
      user: {
        id: user._id, empCode: user.empCode, name: user.name, email: user.email,
        role: user.role, departmentId: user.departmentId, designation: user.designation,
        leaveBalance: user.leaveBalance,
      },
    });
  } catch (e) { next(e); }
});

module.exports = router;
