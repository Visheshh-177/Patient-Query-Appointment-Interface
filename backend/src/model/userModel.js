import mongoose from 'mongoose';
import crypto from 'crypto';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['patient', 'doctor', 'admin'], required: true },
    // Patient-specific
    patientId: { type: String, default: null },
    age: { type: Number, default: null },
    bloodGroup: { type: String, default: null },
    phoneNumber: { type: String, default: null },
    // Doctor-specific
    doctorId: { type: String, default: null },
  },
  { timestamps: true }
);

// Hash password with SHA-256 + salt (no external deps)
userSchema.statics.hashPassword = function (password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHmac('sha256', salt).update(password).digest('hex');
  return `${salt}:${hash}`;
};

userSchema.statics.verifyPassword = function (password, stored) {
  const [salt, hash] = stored.split(':');
  const check = crypto.createHmac('sha256', salt).update(password).digest('hex');
  return check === hash;
};

export const User = mongoose.model('User', userSchema);
