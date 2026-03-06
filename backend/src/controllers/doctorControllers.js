import { Doctor } from '../model/doctorModel.js';
import { Appointment } from '../model/appointmentModel.js';

// GET /api/doctors
export const getDoctors = async (req, res) => {
  try {
    const { department } = req.query;
    const filter = department ? { department } : {};
    const doctors = await Doctor.find(filter).sort({ name: 1 });
    res.json({ success: true, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/doctors/:doctorId
export const getDoctorById = async (req, res) => {
  try {
    const doc = await Doctor.findOne({ doctorId: req.params.doctorId });
    if (!doc) return res.status(404).json({ success: false, message: 'Doctor not found.' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/doctors/:doctorId/availability?date=YYYY-MM-DD
export const getDoctorAvailability = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;
    if (!date) return res.status(400).json({ success: false, message: 'date query param required.' });

    const bookedSlots = await Appointment.find({
      doctorAssigned: doctorId, date, status: { $ne: 'Completed' },
    }).select('time');

    const booked = bookedSlots.map(a => a.time);
    res.json({ success: true, data: { bookedSlots: booked } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/doctors/me — doctor's own profile
export const getMyProfile = async (req, res) => {
  try {
    const doc = await Doctor.findOne({ doctorId: req.user.doctorId });
    if (!doc) return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
