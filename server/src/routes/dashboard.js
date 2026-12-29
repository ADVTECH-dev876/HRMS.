const express = require('express');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const { auth } = require('../middleware/auth');
const { istToday } = require('../utils/date');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res, next) => {
  try {
    const today = istToday();

    if (req.user.role === 'admin') {
      const [activeEmployees, presentToday, onLeaveToday, pendingRequests] = await Promise.all([
        User.countDocuments({ isActive: true, role: 'employee' }),
        Attendance.countDocuments({ date: today }),
        Leave.countDocuments({
          status: 'approved',
          fromDate: { $lte: new Date(`${today}T00:00:00+05:30`) },
          toDate: { $gte: new Date(`${today}T00:00:00+05:30`) },
        }),
        Leave.countDocuments({ status: 'pending' }),
      ]);
      return res.json({ activeEmployees, presentToday, onLeaveToday, pendingRequests });
    }

    const attendance = await Attendance.findOne({ userId: req.user._id, date: today }).lean();
    const recent = await Leave.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(5).lean();

    let status = 'not-checked-in';
    if (attendance && attendance.checkIn && !attendance.checkOut) status = 'checked-in';
    else if (attendance && attendance.checkOut) status = 'checked-out';

    res.json({
      today: { date: today, status, checkIn: attendance?.checkIn || null, checkOut: attendance?.checkOut || null },
      leaveBalance: req.user.leaveBalance,
      recentRequests: recent,
    });
  } catch (e) { next(e); }
});

module.exports = router;
