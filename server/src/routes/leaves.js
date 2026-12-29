const express = require('express');
const Leave = require('../models/Leave');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { workingDaysBetween, parseYmd } = require('../utils/date');

const router = express.Router();
router.use(auth);

const TYPES = ['casual', 'sick'];

router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;
    const q = {};
    if (req.user.role !== 'admin') q.userId = req.user._id;
    if (status) q.status = status;
    const list = await Leave.find(q)
      .populate('userId', 'name empCode email')
      .sort({ createdAt: -1 })
      .lean();
    res.json(list);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { type, fromDate, toDate, reason } = req.body || {};
    if (!TYPES.includes(type)) return res.status(400).json({ message: 'Invalid leave type' });

    const from = parseYmd(fromDate);
    const to = parseYmd(toDate);
    if (!from || !to) return res.status(400).json({ message: 'Dates must be YYYY-MM-DD' });
    if (to < from) return res.status(400).json({ message: 'End date cannot be before start date' });

    const days = workingDaysBetween(from, to);
    if (days < 1) return res.status(400).json({ message: 'Leave must include at least one working day' });

    const overlap = await Leave.findOne({
      userId: req.user._id,
      status: { $in: ['pending', 'approved'] },
      fromDate: { $lte: to },
      toDate: { $gte: from },
    });
    if (overlap) return res.status(409).json({ message: 'Overlapping leave request exists' });

    const bal = req.user.leaveBalance[type] || 0;
    if (days > bal) return res.status(400).json({ message: `Insufficient ${type} leave balance (${bal} left)` });

    const leave = await Leave.create({
      userId: req.user._id, type, fromDate: from, toDate: to, days, reason: reason || '',
    });
    res.status(201).json(leave);
  } catch (e) { next(e); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const { action } = req.body || {};
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    const isAdmin = req.user.role === 'admin';
    const isOwner = String(leave.userId) === String(req.user._id);
    if (!isAdmin && !isOwner) return res.status(403).json({ message: 'Forbidden' });

    if (action === 'cancel') {
      if (!isOwner) return res.status(403).json({ message: 'Only owner can cancel' });
      if (leave.status !== 'pending') return res.status(400).json({ message: 'Only pending requests can be cancelled' });
      leave.status = 'cancelled';
      await leave.save();
      return res.json(leave);
    }

    if (action === 'approve' || action === 'reject') {
      if (!isAdmin) return res.status(403).json({ message: 'Admin only' });
      if (leave.status !== 'pending') return res.status(400).json({ message: 'Only pending requests can be reviewed' });

      if (action === 'approve') {
        const emp = await User.findById(leave.userId);
        if (!emp) return res.status(404).json({ message: 'Employee not found' });
        const bal = emp.leaveBalance[leave.type] || 0;
        if (leave.days > bal) {
          return res.status(400).json({ message: `Insufficient ${leave.type} balance to approve (${bal} left)` });
        }
        emp.leaveBalance[leave.type] = bal - leave.days;
        await emp.save();
        leave.status = 'approved';
      } else {
        leave.status = 'rejected';
      }
      leave.reviewedBy = req.user._id;
      leave.reviewedAt = new Date();
      await leave.save();
      return res.json(leave);
    }

    return res.status(400).json({ message: 'Invalid action' });
  } catch (e) { next(e); }
});

module.exports = router;
