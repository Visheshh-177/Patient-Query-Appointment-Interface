import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema(
  {
    status:     { type: String, required: true },
    department: { type: String, default: '' },
    note:       { type: String, default: '' },
    timestamp:  { type: Date,   default: Date.now },
  },
  { _id: false }
);

const querySchema = new mongoose.Schema(
  {
    trackingId: {
      type: String, required: true, unique: true, index: true,
    },
    name: {
      type: String, required: true, trim: true,
    },
    patientId: {
      type: String, default: null,
    },
    age: {
      type: Number, required: true, min: 0, max: 150,
    },
    bloodGroup: {
      type: String, required: true,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    // Accept any string for phoneNumber — no regex restriction that could reject valid numbers
    phoneNumber: {
      type: String, required: true,
    },
    report: {
      type: String, default: null,
    },
    query: {
      type: String, required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Assigned', 'In Progress', 'Completed'],
      default: 'Pending',
    },
    suggestedDepartment: { type: String, default: 'General' },
    assignedDepartment:  { type: String, default: null },
    timeline: { type: [timelineSchema], default: [] },
  },
  { timestamps: true }
);

export const query = mongoose.model('Query', querySchema);
