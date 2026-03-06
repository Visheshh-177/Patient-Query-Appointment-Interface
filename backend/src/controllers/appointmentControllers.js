import { v4 as uuidv4 } from 'uuid';
import { Appointment } from '../model/appointmentModel.js';
import { Doctor } from '../model/doctorModel.js';

// POST /api/appointments
export const createAppointment = async (req, res) => {
  try {
    const patientId = req.user.patientId;
    if (!patientId) return res.status(400).json({ success: false, message: 'Patient ID not found in token.' });

    // Check 3 active appointment limit
    const activeCount = await Appointment.countDocuments({
      patientId,
      status: { $in: ['Assigned', 'In Process'] },
    });
    if (activeCount >= 3) {
      return res.status(400).json({ success: false, message: 'You already have 3 active appointments. Complete or cancel one first.' });
    }

    const { name, mobile, age, bloodGroup, problem, department, doctorId, date, time } = req.body;
    if (!name || !mobile || !age || !bloodGroup || !problem || !department || !date || !time) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided.' });
    }

    // Check doctor availability if doctor selected
    if (doctorId) {
      const clash = await Appointment.findOne({ doctorAssigned: doctorId, date, time, status: { $ne: 'Completed' } });
      if (clash) {
        return res.status(409).json({ success: false, message: 'That doctor already has an appointment at this date/time. Please choose another slot.' });
      }
    }

    let doctorName = null;
    if (doctorId) {
      const doc = await Doctor.findOne({ doctorId });
      if (doc) doctorName = doc.name;
    }

    const appointmentId = `APT-${uuidv4().split('-')[0].toUpperCase()}`;

    const appt = await Appointment.create({
      appointmentId, patientId, name, mobile, age: Number(age),
      bloodGroup, problem, department,
      doctorAssigned: doctorId || null, doctorName,
      date, time, status: 'Assigned',
    });

    res.status(201).json({ success: true, data: appt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/appointments (admin sees all, patient sees own, doctor sees theirs)
export const getAppointments = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') filter.patientId = req.user.patientId;
    if (req.user.role === 'doctor')  filter.doctorAssigned = req.user.doctorId;

    const appts = await Appointment.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: appts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/appointments/:id/status
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const VALID = ['Assigned', 'In Process', 'Completed'];
    if (!VALID.includes(status)) {
      return res.status(400).json({ success: false, message: `status must be one of: ${VALID.join(', ')}` });
    }
    const appt = await Appointment.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found.' });

    if (req.io) req.io.emit('appointment_update', { appointmentId: appt.appointmentId, status });
    res.json({ success: true, data: appt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/appointments/:id/assign-doctor
export const assignDoctor = async (req, res) => {
  try {
    const { doctorId } = req.body;
    const doc = await Doctor.findOne({ doctorId });
    if (!doc) return res.status(404).json({ success: false, message: 'Doctor not found.' });

    const appt = await Appointment.findByIdAndUpdate(req.params.id, {
      doctorAssigned: doctorId, doctorName: doc.name, status: 'Assigned',
    }, { new: true });
    if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found.' });

    if (req.io) req.io.emit('appointment_update', { appointmentId: appt.appointmentId, doctorName: doc.name });
    res.json({ success: true, data: appt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
