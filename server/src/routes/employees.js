const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(auth, requireRole('admin'));

function serialize(u) {
  return {
    id: u._id, empCode: u.empCode, name: u.name, email: u.email, role: u.role,
    departmentId: u.departmentId, designation: u.designation,
    joinDate: u.joinDate, isActive: u.isActive, leaveBalance: u.leaveBalance,
  };
}

router.get('/', async (req, res, next) => {
  try {
    const { search, departmentId } = req.query;
    const q = {};
    if (departmentId) q.departmentId = departmentId;
    if (search) {
      q.$or = [
        { name: { $regex: search, $options: 'i' } },
        { empCode: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const list = await User.find(q).sort({ createdAt: -1 }).lean();
    res.json(list.map(serialize));
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { empCode, name, email, password, role, departmentId, designation, joinDate } = req.body || {};
    if (!empCode || !name || !email || !password) {
      return res.status(400).json({ message: 'empCode, name, email and password are required' });
    }
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const exists = await User.findOne({ $or: [{ email: email.toLowerCase() }, { empCode }] });
    if (exists) return res.status(409).json({ message: 'Email or employee code already exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      empCode, name, email: email.toLowerCase(), passwordHash,
      role: role === 'admin' ? 'admin' : 'employee',
      departmentId: departmentId || null,
      designation: designation || '',
      joinDate: joinDate || Date.now(),
    });
    res.status(201).json(serialize(user));
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'Email or employee code already exists' });
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).json({ message: 'Employee not found' });
    res.json(serialize(u));
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).json({ message: 'Employee not found' });

    const { name, email, role, departmentId, designation, joinDate, isActive, password, leaveBalance } = req.body || {};
    if (email && email.toLowerCase() !== u.email) {
      const dup = await User.findOne({ email: email.toLowerCase(), _id: { $ne: u._id } });
      if (dup) return res.status(409).json({ message: 'Email already exists' });
      u.email = email.toLowerCase();
    }
    if (name !== undefined) u.name = name;
    if (role !== undefined) u.role = role === 'admin' ? 'admin' : 'employee';
    if (departmentId !== undefined) u.departmentId = departmentId || null;
    if (designation !== undefined) u.designation = designation;
    if (joinDate !== undefined) u.joinDate = joinDate;
    if (isActive !== undefined) u.isActive = !!isActive;
    if (leaveBalance && typeof leaveBalance === 'object') {
      if (leaveBalance.casual !== undefined) u.leaveBalance.casual = Number(leaveBalance.casual);
      if (leaveBalance.sick !== undefined) u.leaveBalance.sick = Number(leaveBalance.sick);
    }
    if (password) {
      if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
      u.passwordHash = await bcrypt.hash(password, 10);
    }
    await u.save();
    res.json(serialize(u));
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'Email already exists' });
    next(e);
  }
});

module.exports = router;
