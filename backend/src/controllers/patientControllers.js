import { v4 as uuidv4 } from 'uuid';
import {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
} from '../dal/patientDal.js';

// POST /api/patients
export const createPatientController = async (req, res) => {
  try {
    const { name, age, bloodGroup, phoneNumber } = req.body;

    if (!name || !age || !bloodGroup || !phoneNumber) {
      return res.status(400).json({ success: false, message: 'name, age, bloodGroup and phoneNumber are required.' });
    }

    // Auto-generate a unique patientId (PAT-XXXXXXXX)
    const patientId = `PAT-${uuidv4().split('-')[0].toUpperCase()}`;

    const pat = await createPatient({ name, age: Number(age), bloodGroup, phoneNumber, patientId });

    res.status(201).json({ success: true, data: pat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/patients
export const getPatientsController = async (_req, res) => {
  try {
    const patients = await getAllPatients();
    res.json({ success: true, data: patients });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/patients/:id
export const getPatientByIdController = async (req, res) => {
  try {
    const pat = await getPatientById(req.params.id);
    if (!pat) return res.status(404).json({ success: false, message: 'Patient not found.' });
    res.json({ success: true, data: pat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/patients/:id
export const updatePatientController = async (req, res) => {
  try {
    const pat = await updatePatient(req.params.id, req.body);
    if (!pat) return res.status(404).json({ success: false, message: 'Patient not found.' });
    res.json({ success: true, data: pat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/patients/:id
export const deletePatientController = async (req, res) => {
  try {
    const pat = await deletePatient(req.params.id);
    if (!pat) return res.status(404).json({ success: false, message: 'Patient not found.' });
    res.json({ success: true, message: 'Patient deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
