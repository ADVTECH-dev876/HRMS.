const express = require('express');
const Attendance = require('../models/Attendance');
const { auth } = require('../middleware/auth');
const { istToday } = require('../utils/date');

const router = express.Router();
router.use(auth);

router.post('/check-in', async (req, res, next) => {
  try {
    const date = istToday();
    const existing = await Attendance.findOne({ userId: req.user._id, date });
    if (existing) return res.status(409).json({ message: 'Already checked in today' });
    const rec = await Attendance.create({ userId: req.user._id, date, checkIn: new Date() });
    res.status(201).json(rec);
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'Already checked in today' });
    next(e);
  }
});

router.post('/check-out', async (req, res, next) => {
  try {
    const date = istToday();
    const rec = await Attendance.findOne({ userId: req.user._id, date });
    if (!rec) return res.status(400).json({ message: 'No check-in found for today' });
    if (rec.checkOut) return res.status(409).json({ message: 'Already checked out today' });
    rec.checkOut = new Date();
    await rec.save();
    res.json(rec);
  } catch (e) { next(e); }
});

router.get('/', async (req, res, next) => {
  try {
    const { from, to, userId } = req.query;
    const q = {};
    if (req.user.role !== 'admin') q.userId = req.user._id;
    else if (userId) q.userId = userId;
    if (from || to) {
      q.date = {};
      if (from) q.date.$gte = from;
      if (to) q.date.$lte = to;
    }
    const list = await Attendance.find(q).sort({ date: -1 }).limit(500).lean();
    res.json(list);
  } catch (e) { next(e); }
});

module.exports = router;
