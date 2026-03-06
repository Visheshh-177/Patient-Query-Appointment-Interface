import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    appointmentId: { type: String, required: true, unique: true, index: true },
    patientId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    age: { type: Number, required: true },
    bloodGroup: { type: String, required: true, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-'] },
    problem: { type: String, required: true },
    department: { type: String, required: true },
    doctorAssigned: { type: String, default: null }, // doctorId
    doctorName: { type: String, default: null },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, enum: ['Assigned','In Process','Completed'], default: 'Assigned' },
  },
  { timestamps: true }
);

export const Appointment = mongoose.model('Appointment', appointmentSchema);
