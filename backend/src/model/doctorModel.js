import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    doctorId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    specialization: { type: String, required: true },
    rating: { type: Number, default: 4.5 },
    yearsOfExperience: { type: Number, required: true },
    languages: [{ type: String }],
    about: { type: String, default: '' },
    qualifications: [{ type: String }],
    awards: [{ type: String }],
    availability: [{ type: String }], // days available e.g. ['Monday','Tuesday']
    email: { type: String, required: true, unique: true },
    patientsToday: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Doctor = mongoose.model('Doctor', doctorSchema);
