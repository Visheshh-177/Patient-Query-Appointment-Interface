import { v4 as uuidv4 } from 'uuid';
import { User } from '../model/userModel.js';
import { Doctor } from '../model/doctorModel.js';
import { signToken } from '../helper/jwt.js';

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password, age, bloodGroup, phoneNumber } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'name, email and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) return res.status(409).json({ success: false, message: 'Email already registered.' });

    const patientId = `PAT-${uuidv4().split('-')[0].toUpperCase()}`;
    const passwordHash = User.hashPassword(password);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'patient',
      patientId,
      age: age ? Number(age) : null,
      bloodGroup: bloodGroup || null,
      phoneNumber: phoneNumber || null,
    });

    console.log('✅ Patient registered:', user.email, 'patientId:', user.patientId);

    const token = signToken({
      userId:    user._id.toString(),
      role:      user.role,
      patientId: user.patientId,
      name:      user.name,
      email:     user.email,
    });

    res.status(201).json({
      success: true,
      data: {
        token,
        role:      user.role,
        name:      user.name,
        patientId: user.patientId,
        email:     user.email,
      },
    });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const valid = User.verifyPassword(password, user.passwordHash);
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    // For doctors, get doctorId from Doctor collection
    let doctorId = user.doctorId || null;
    if (user.role === 'doctor' && !doctorId) {
      const doc = await Doctor.findOne({ email: user.email });
      if (doc) {
        doctorId = doc.doctorId;
        // Also update the user record so future logins don't need this lookup
        await User.findByIdAndUpdate(user._id, { doctorId: doc.doctorId });
      }
    }

    const tokenPayload = {
      userId:    user._id.toString(),
      role:      user.role,
      name:      user.name,
      email:     user.email,
      patientId: user.patientId || null,
      doctorId:  doctorId || null,
    };

    const token = signToken(tokenPayload);

    console.log('✅ Login:', user.email, 'role:', user.role, 'patientId:', user.patientId, 'doctorId:', doctorId);

    res.json({
      success: true,
      data: {
        token,
        role:      user.role,
        name:      user.name,
        email:     user.email,
        patientId: user.patientId || null,
        doctorId:  doctorId || null,
      },
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-passwordHash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    let doctorData = null;
    if (user.role === 'doctor') {
      doctorData = await Doctor.findOne({ email: user.email });
    }

    // Return merged object so frontend gets patientId / doctorId reliably
    const userData = {
      ...user.toObject(),
      patientId: user.patientId || req.user.patientId || null,
      doctorId:  doctorData?.doctorId || user.doctorId || req.user.doctorId || null,
      doctorData,
    };

    res.json({ success: true, data: userData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
