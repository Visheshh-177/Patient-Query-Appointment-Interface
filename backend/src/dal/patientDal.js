import { patient } from '../model/patientModel.js';

export const createPatient = async (data) =>
  patient.create(data);

export const getAllPatients = async () =>
  patient.find().sort({ createdAt: -1 });

export const getPatientById = async (id) =>
  patient.findById(id);

export const updatePatient = async (id, data) =>
  patient.findByIdAndUpdate(id, data, { new: true, runValidators: true });

export const deletePatient = async (id) =>
  patient.findByIdAndDelete(id);
