import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String, required: true, trim: true,
    },
    patientId: {
      type: String, required: true, unique: true, index: true,
    },
    age: {
      type: Number, required: true, min: 0, max: 150,
    },
    bloodGroup: {
      type: String, required: true,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    phoneNumber: {
      type: String, required: true,
    },
  },
  { timestamps: true }
);

export const patient = mongoose.model('Patient', patientSchema);
