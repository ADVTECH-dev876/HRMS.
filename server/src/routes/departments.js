const express = require('express');
const Department = require('../models/Department');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(auth, requireRole('admin'));

router.get('/', async (_req, res, next) => {
  try {
    const list = await Department.find().sort({ name: 1 }).lean();
    res.json(list.map((d) => ({ id: d._id, name: d.name })));
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name } = req.body || {};
    if (!name || !name.trim()) return res.status(400).json({ message: 'Department name required' });
    const d = await Department.create({ name: name.trim() });
    res.status(201).json({ id: d._id, name: d.name });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'Department already exists' });
    next(e);
  }
});

module.exports = router;
