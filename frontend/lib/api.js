import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
  timeout: 15000,
});

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('medicore_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Auth ───────────────────────────────────────────────────────────────────
export const authLogin = (email, password) =>
  API.post('/api/auth/login', { email, password }).then(r => r.data.data);

export const authRegister = (data) =>
  API.post('/api/auth/register', data).then(r => r.data.data);

export const authMe = () =>
  API.get('/api/auth/me').then(r => r.data.data);

// ── Doctors ────────────────────────────────────────────────────────────────
export const getDoctors = (department) =>
  API.get('/api/doctors', { params: department ? { department } : {} }).then(r => r.data.data);

export const getDoctorById = (doctorId) =>
  API.get(`/api/doctors/${doctorId}`).then(r => r.data.data);

export const getMyDoctorProfile = () =>
  API.get('/api/doctors/me').then(r => r.data.data);

export const getDoctorAvailability = (doctorId, date) =>
  API.get(`/api/doctors/${doctorId}/availability`, { params: { date } }).then(r => r.data.data);

// ── Appointments ───────────────────────────────────────────────────────────
export const createAppointment = (data) =>
  API.post('/api/appointments', data).then(r => r.data.data);

export const getAppointments = () =>
  API.get('/api/appointments').then(r => r.data.data);

export const updateAppointmentStatus = (id, status) =>
  API.patch(`/api/appointments/${id}/status`, { status }).then(r => r.data.data);

export const assignDoctorToAppointment = (id, doctorId) =>
  API.patch(`/api/appointments/${id}/assign-doctor`, { doctorId }).then(r => r.data.data);

// ── Queries ────────────────────────────────────────────────────────────────
// Submit new query (multipart — includes optional report file)
export const submitPatientQuery = (formData) =>
  API.post('/api/queries', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data.data);

// Patient's OWN queries only (filtered by patientId in token)
export const getMyQueries = () =>
  API.get('/api/queries/my').then(r => r.data.data);

// Admin/Doctor: ALL queries
export const getAllQueries = () =>
  API.get('/api/queries').then(r => r.data.data);

export const getQueryByTrackingId = (trackingId) =>
  API.get(`/api/queries/tracking/${trackingId}`).then(r => r.data.data);

export const updateQueryStatus = ({ trackingId, status, department, note }) =>
  API.patch(`/api/queries/tracking/${trackingId}/status`, { status, department, note }).then(r => r.data.data);

export const getAllDepartmentsSummary = () =>
  API.get('/api/queries/department/summary').then(r => r.data.data);

export const getDepartmentQueries = (name) =>
  API.get(`/api/queries/department/${encodeURIComponent(name)}`).then(r => r.data.data);

// ── Patients (legacy) ──────────────────────────────────────────────────────
export const createPatient = (data) =>
  API.post('/api/patients', data).then(r => r.data.data);

export const getAllPatients = () =>
  API.get('/api/patients').then(r => r.data.data);

export default API;
