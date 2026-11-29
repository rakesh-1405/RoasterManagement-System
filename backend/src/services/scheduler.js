import {
  Employee,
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

const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const dayOfWeek = (date) => new Date(`${date}T12:00:00`).getDay();

export async function validateRoster(rosterId) {
  const roster = await Roster.findById(rosterId);
  if (!roster) throw new Error('Roster not found');
  const entries = await RosterEntry.find({ rosterId }).populate('employeeId');
  const conflicts = [];
  const entryByEmployeeDate = new Map(
    entries.map((e) => [`${e.employeeId._id}:${e.date}`, e])
  );
  const rules = await BrandProcess.find({ status: 'ACTIVE' }).populate(
    'brandId processId'
  );
  const assignments = await Assignment.find({ status: 'ACTIVE' }).populate(
    'employeeId brandId processId'
  );
  const availability = await Availability.find({ status: 'APPROVED' });
  const holidays = await Holiday.find();
  const start = iso(roster.year, roster.month, 1);
  const days = new Date(roster.year, roster.month, 0).getDate();

  for (let d = 1; d <= days; d++) {
    const date = iso(roster.year, roster.month, d);
    const dow = dayOfWeek(date);
    for (const rule of rules) {
      const holiday = holidays.some(
        (h) =>
          h.date === date &&
          (h.appliesToAll ||
            h.applicableBrandIds.some(
              (id) => String(id) === String(rule.brandId._id)
            ))
      );
      if (!rule.workingDays.includes(dow) || (holiday && rule.holidaysOff))
        continue;
      const assigned = assignments.filter(
        (a) =>
          String(a.brandId._id) === String(rule.brandId._id) &&
          String(a.processId._id) === String(rule.processId._id)
      );
      const scheduled = new Set();
      for (const a of assigned) {
        const entry = entryByEmployeeDate.get(`${a.employeeId._id}:${date}`);
        if (
          entry?.status === 'WORKING' &&
          entry.assignments.some(
            (x) =>
              String(x.brandId) === String(rule.brandId._id) &&
              String(x.processId) === String(rule.processId._id)
          )
        )
          scheduled.add(String(a.employeeId._id));
      }
      if (scheduled.size < rule.minStaff) {
        conflicts.push({
          rosterId,
          date,
          brandId: rule.brandId._id,
          processId: rule.processId._id,
          type: 'COVERAGE_GAP',
          severity: 'CRITICAL',
          requiredStaff: rule.minStaff,
          scheduledStaff: scheduled.size,
          message: `${rule.brandId.name} / ${rule.processId.name}: needs ${rule.minStaff}, scheduled ${scheduled.size}.`,
        });
      }
    }
  }
  await Conflict.deleteMany({ rosterId });
  if (conflicts.length) await Conflict.insertMany(conflicts);
  return conflicts;
}

export async function generateRoster(month, year) {
  const employees = await Employee.find({ status: 'ACTIVE' });
  const brands = await Brand.find({ status: 'ACTIVE' });
  const rules = await BrandProcess.find({ status: 'ACTIVE' });
  const assignments = await Assignment.find({ status: 'ACTIVE' });
  const availability = await Availability.find({ status: 'APPROVED' });
  const holidays = await Holiday.find();
  const latest = await Roster.findOne({ month, year }).sort({ version: -1 });
  const roster = await Roster.create({
    month,
    year,
    version: (latest?.version || 0) + 1,
    status: 'DRAFT',
    createdBy: 'Operations Manager',
  });
  const entryMap = new Map();
  const getEntry = (employeeId, date) => {
    const key = `${employeeId}:${date}`;
    if (!entryMap.has(key))
      entryMap.set(key, {
        rosterId: roster._id,
        employeeId,
        date,
        status: 'UNASSIGNED',
        assignments: [],
      });
    return entryMap.get(key);
  };
  const days = new Date(year, month, 0).getDate();
  const load = new Map();
  const assignedByRule = rules.map((rule) => ({
    rule,
    people: assignments.filter(
      (a) =>
        String(a.brandId) === String(rule.brandId) &&
        String(a.processId) === String(rule.processId)
    ),
  }));
  for (let d = 1; d <= days; d++) {
    const date = iso(year, month, d),
      dow = dayOfWeek(date);
    for (const emp of employees) {
      const e = getEntry(emp._id, date);
      const av = availability.find(
        (a) => String(a.employeeId) === String(emp._id) && a.date === date
      );
      const holiday = holidays.some((h) => h.date === date);
      if (av?.type === 'LEAVE') e.status = 'LEAVE';
      else if (av?.type === 'COMP_OFF') e.status = 'COMP_OFF';
      else if (av?.type === 'UNAVAILABLE') e.status = 'LEAVE';
      else if (emp.fixedWeeklyOffs.includes(dow)) e.status = 'WEEKLY_OFF';
      else if (holiday) e.status = 'HOLIDAY';
      else e.status = 'UNASSIGNED';
    }
    for (const { rule, people } of assignedByRule) {
      const holiday = holidays.some(
        (h) =>
          h.date === date &&
          (h.appliesToAll ||
            h.applicableBrandIds.some(
              (id) => String(id) === String(rule.brandId)
            ))
      );
      if (!rule.workingDays.includes(dow) || (holiday && rule.holidaysOff))
        continue;
      const candidates = people
        .map((a) =>
          employees.find((e) => String(e._id) === String(a.employeeId))
        )
        .filter(Boolean)
        .filter((emp) => {
          const entry = getEntry(emp._id, date);
          return (
            ['UNASSIGNED', 'WORKING'].includes(entry.status) &&
            entry.assignments.length < emp.maxAssignmentsPerDay
          );
        })
        .sort(
          (a, b) =>
            (load.get(String(a._id)) || 0) - (load.get(String(b._id)) || 0)
        );
      let filled = 0;
      for (const emp of candidates) {
        if (filled >= rule.minStaff) break;
        const entry = getEntry(emp._id, date);
        entry.status = 'WORKING';
        entry.assignments.push({
          brandId: rule.brandId,
          processId: rule.processId,
          shiftStart: rule.shiftStart,
          shiftEnd: rule.shiftEnd,
        });
        load.set(String(emp._id), (load.get(String(emp._id)) || 0) + 1);
        filled++;
      }
    }
  }
  await RosterEntry.insertMany([...entryMap.values()]);
  const conflicts = await validateRoster(roster._id);
  roster.summary = {
    employees: employees.length,
    brands: brands.length,
    days,
    entries: entryMap.size,
    workingEntries: [...entryMap.values()].filter((e) => e.status === 'WORKING')
      .length,
    conflicts: conflicts.length,
  };
  await roster.save();
  return { roster, conflicts };
}
