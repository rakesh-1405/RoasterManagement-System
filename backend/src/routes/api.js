import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  Employee,
  Pod,
  Brand,
  Process,
  BrandProcess,
  Assignment,
  Availability,
  Holiday,
  Roster,
  RosterEntry,
  Conflict,
} from '../models/index.js';
import { auth } from '../middleware/auth.js';
import { generateRoster, validateRoster } from '../services/scheduler.js';

const router = Router();
router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (email !== 'admin@roster.demo' || password !== 'Roster@123')
    return res.status(401).json({ message: 'Invalid demo credentials' });
  const token = jwt.sign(
    { sub: 'demo-manager', role: 'MANAGER' },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );
  res.json({
    token,
    user: { name: 'Operations Manager', email, role: 'MANAGER' },
  });
});
router.use(auth);
router.get('/dashboard', async (req, res) => {
  const [employees, brands, pods, roster, conflicts, leaves] =
    await Promise.all([
      Employee.countDocuments({ status: 'ACTIVE' }),
      Brand.countDocuments({ status: 'ACTIVE' }),
      Pod.countDocuments({ status: 'ACTIVE' }),
      Roster.findOne().sort({ year: -1, month: -1, version: -1 }),
      Conflict.countDocuments({ status: 'OPEN' }),
      Availability.countDocuments({ status: 'APPROVED', type: 'LEAVE' }),
    ]);
  res.json({ employees, brands, pods, roster, conflicts, leaves });
});
router.get('/employees', async (req, res) =>
  res.json(await Employee.find().populate('podId').sort('employeeCode'))
);
router.post('/employees', async (req, res) => {
  try {
    res.status(201).json(await Employee.create(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.put('/employees/:id', async (req, res) => {
  try {
    res.json(
      await Employee.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      }).populate('podId')
    );
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.get('/pods', async (req, res) => res.json(await Pod.find()));
router.get('/brands', async (req, res) =>
  res.json(await Brand.find().sort('name'))
);
router.post('/brands', async (req, res) => {
  try {
    res.status(201).json(await Brand.create(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.get('/processes', async (req, res) =>
  res.json(await Process.find().sort('name'))
);
router.get('/rules', async (req, res) =>
  res.json(await BrandProcess.find().populate('brandId processId'))
);
router.post('/rules', async (req, res) => {
  try {
    res.status(201).json(await BrandProcess.create(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.get('/assignments', async (req, res) =>
  res.json(await Assignment.find().populate('employeeId brandId processId'))
);
router.post('/assignments', async (req, res) => {
  try {
    res.status(201).json(await Assignment.create(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.get('/availability', async (req, res) =>
  res.json(await Availability.find().populate('employeeId').sort('-date'))
);
router.post('/availability', async (req, res) => {
  try {
    res.status(201).json(await Availability.create(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.get('/holidays', async (req, res) =>
  res.json(await Holiday.find().sort('date'))
);
router.post('/holidays', async (req, res) => {
  try {
    res.status(201).json(await Holiday.create(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.post('/rosters/generate', async (req, res) => {
  try {
    const { month, year } = req.body;
    if (month < 1 || month > 12 || !year)
      return res.status(400).json({ message: 'Valid month and year required' });
    res.status(201).json(await generateRoster(Number(month), Number(year)));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});
router.get('/rosters', async (req, res) =>
  res.json(await Roster.find().sort({ year: -1, month: -1, version: -1 }))
);
router.get('/rosters/:id', async (req, res) => {
  const roster = await Roster.findById(req.params.id);
  if (!roster) return res.status(404).json({ message: 'Roster not found' });
  const [entries, conflicts] = await Promise.all([
    RosterEntry.find({ rosterId: roster._id })
      .populate({ path: 'employeeId', populate: { path: 'podId' } })
      .populate('assignments.brandId assignments.processId'),
    Conflict.find({ rosterId: roster._id }).populate('brandId processId'),
  ]);
  res.json({ roster, entries, conflicts });
});
router.post('/rosters/:id/validate', async (req, res) => {
  try {
    const conflicts = await validateRoster(req.params.id);
    res.json({ conflicts });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.patch('/rosters/:id/entries/:entryId', async (req, res) => {
  try {
    const { status, assignments } = req.body;
    const entry = await RosterEntry.findOneAndUpdate(
      { _id: req.params.entryId, rosterId: req.params.id },
      { status, assignments },
      { new: true, runValidators: true }
    );
    if (!entry) return res.status(404).json({ message: 'Entry not found' });
    const conflicts = await validateRoster(req.params.id);
    res.json({ entry, conflicts });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.post('/rosters/:id/publish', async (req, res) => {
  const conflicts = await validateRoster(req.params.id);
  if (conflicts.length)
    return res
      .status(409)
      .json({
        message: 'Resolve all critical coverage gaps before publishing',
        conflicts,
      });
  const roster = await Roster.findByIdAndUpdate(
    req.params.id,
    { status: 'PUBLISHED' },
    { new: true }
  );
  res.json({ roster });
});
router.get('/conflicts', async (req, res) =>
  res.json(await Conflict.find().populate('brandId processId').sort('-date'))
);
export default router;
