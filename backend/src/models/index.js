import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const opts = { timestamps: true };

export const Pod = model(
  'Pod',
  new Schema(
    {
      name: { type: String, required: true, unique: true },
      leadName: { type: String, required: true },
      description: String,
      status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
    },
    opts
  )
);

export const Employee = model(    
  'Employee',
  new Schema(
    {
      employeeCode: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true, lowercase: true },
      podId: { type: Schema.Types.ObjectId, ref: 'Pod', required: true },
      role: {
        type: String,
        enum: ['MANAGER', 'POD_LEAD', 'EMPLOYEE'],
        default: 'EMPLOYEE',
      },
      status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
      fixedWeeklyOffs: { type: [Number], default: [0] },
      preferredWeeklyOffs: { type: [Number], default: [] },
      maxAssignmentsPerDay: { type: Number, default: 1, min: 1 },
      skills: { type: [String], default: [] },
    },
    opts
  )
);

export const Brand = model(
  'Brand',
  new Schema(
    {
      name: { type: String, required: true, unique: true },
      code: { type: String, required: true, unique: true },
      description: String,
      status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
    },
    opts
  )
);

export const Process = model(
  'Process',
  new Schema(
    {
      name: { type: String, required: true, unique: true },
      code: { type: String, required: true, unique: true },
      description: String,
    },
    opts
  )
);

export const BrandProcess = model(
  'BrandProcess',
  new Schema(
    {
      brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
      processId: {
        type: Schema.Types.ObjectId,
        ref: 'Process',
        required: true,
      },
      workingDays: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
      holidaysOff: { type: Boolean, default: false },
      minStaff: { type: Number, default: 1, min: 1 },
      shiftStart: { type: String, default: '09:00' },
      shiftEnd: { type: String, default: '18:00' },
      status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
    },
    opts
  )
);
BrandProcess.schema.index({ brandId: 1, processId: 1 }, { unique: true });

export const Assignment = model(
  'Assignment',
  new Schema(
    {
      employeeId: {
        type: Schema.Types.ObjectId,
        ref: 'Employee',
        required: true,
      },
      brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
      processId: {
        type: Schema.Types.ObjectId,
        ref: 'Process',
        required: true,
      },
      priority: { type: Number, default: 1 },
      activeFrom: { type: String, default: '2020-01-01' },
      activeUntil: String,
      status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
    },
    opts
  )
);
Assignment.schema.index(
  { employeeId: 1, brandId: 1, processId: 1 },
  { unique: true }
);

export const Availability = model(
  'Availability',
  new Schema(
    {
      employeeId: {
        type: Schema.Types.ObjectId,
        ref: 'Employee',
        required: true,
      },
      date: { type: String, required: true },
      type: {
        type: String,
        enum: ['LEAVE', 'COMP_OFF', 'UNAVAILABLE', 'AVAILABLE'],
        required: true,
      },
      status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
        default: 'APPROVED',
      },
      reason: String,
    },
    opts
  )
);
Availability.schema.index({ employeeId: 1, date: 1 });

export const Holiday = model(
  'Holiday',
  new Schema(
    {
      name: { type: String, required: true },
      date: { type: String, required: true },
      applicableBrandIds: [{ type: Schema.Types.ObjectId, ref: 'Brand' }],
      appliesToAll: { type: Boolean, default: true },
    },
    opts
  )
);

export const Roster = model(
  'Roster',
  new Schema(
    {
      month: { type: Number, required: true },
      year: { type: Number, required: true },
      version: { type: Number, default: 1 },
      status: { type: String, enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT' },
      generatedAt: { type: Date, default: Date.now },
      summary: Schema.Types.Mixed,
      createdBy: String,
    },
    opts
  )
);
Roster.schema.index({ month: 1, year: 1, version: 1 }, { unique: true });

export const RosterEntry = model(
  'RosterEntry',
  new Schema(
    {
      rosterId: { type: Schema.Types.ObjectId, ref: 'Roster', required: true },
      employeeId: {
        type: Schema.Types.ObjectId,
        ref: 'Employee',
        required: true,
      },
      date: { type: String, required: true },
      status: {
        type: String,
        enum: [
          'WORKING',
          'WEEKLY_OFF',
          'LEAVE',
          'COMP_OFF',
          'HOLIDAY',
          'UNASSIGNED',
        ],
        default: 'UNASSIGNED',
      },
      assignments: [
        {
          brandId: { type: Schema.Types.ObjectId, ref: 'Brand' },
          processId: { type: Schema.Types.ObjectId, ref: 'Process' },
          shiftStart: String,
          shiftEnd: String,
        },
      ],
    },
    opts
  )
);
RosterEntry.schema.index(
  { rosterId: 1, employeeId: 1, date: 1 },
  { unique: true }
);

export const Conflict = model(
  'Conflict',
  new Schema(
    {
      rosterId: { type: Schema.Types.ObjectId, ref: 'Roster', required: true },
      date: String,
      brandId: { type: Schema.Types.ObjectId, ref: 'Brand' },
      processId: { type: Schema.Types.ObjectId, ref: 'Process' },
      type: {
        type: String,
        enum: ['COVERAGE_GAP', 'PREFERENCE_VIOLATION', 'CAPACITY'],
        required: true,
      },
      severity: {
        type: String,
        enum: ['CRITICAL', 'WARNING'],
        default: 'CRITICAL',
      },
      message: String,
      requiredStaff: Number,
      scheduledStaff: Number,
      status: { type: String, default: 'OPEN' },
    },
    opts
  )
);
