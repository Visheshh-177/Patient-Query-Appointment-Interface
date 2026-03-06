import { v4 as uuidv4 } from 'uuid';
import { detectDepartment } from '../helper/detectDepartment.js';
import {
  createQuery,
  getAllQueries,
  getQueryById,
  getQueryByTrackingId,
  getQueriesByDepartment,
  getDepartmentSummary,
  updateQueryStatus,
  updateQueryStatusByTrackingId,
  deleteQuery,
} from '../dal/queryDal.js';
import { query as QueryModel } from '../model/queryModel.js';

const DEPARTMENTS = [
  'Cardiologist','Neurologist','Emergency Medical',
  'Pediatrics','Orthopedic','Maternity','Radiology',
];

// ── POST /api/queries ──────────────────────────────────────────────────────
export const createQueryController = async (req, res) => {
  try {
    console.log('📥 POST /api/queries body:', req.body);
    console.log('📎 file:', req.file);
    console.log('👤 user from token:', req.user);

    const { name, age, bloodGroup, phoneNumber, query: queryText } = req.body;

    // patientId comes from JWT token (most reliable) or body fallback
    const patientId = req.user?.patientId || req.body.patientId || null;

    const missing = [];
    if (!name)        missing.push('name');
    if (!age)         missing.push('age');
    if (!bloodGroup)  missing.push('bloodGroup');
    if (!phoneNumber) missing.push('phoneNumber');
    if (!queryText)   missing.push('query');

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(', ')}`,
      });
    }

    const trackingId          = `MED-${uuidv4().split('-')[0].toUpperCase()}`;
    const suggestedDepartment = detectDepartment(queryText);
    const report              = req.file ? req.file.filename : null;

    const doc = await createQuery({
      trackingId,
      name:        String(name).trim(),
      age:         Number(age),
      bloodGroup,
      phoneNumber: String(phoneNumber).trim(),
      query:       queryText,
      report,
      patientId,
      suggestedDepartment,
      status: 'Pending',
      timeline: [{
        status:     'Pending',
        department: suggestedDepartment,
        note:       'Query submitted by patient.',
        timestamp:  new Date(),
      }],
    });

    console.log('✅ Query created:', doc.trackingId, 'patientId:', doc.patientId);

    return res.status(201).json({
      success: true,
      data: {
        trackingId:          doc.trackingId,
        suggestedDepartment: doc.suggestedDepartment,
        status:              doc.status,
        _id:                 doc._id,
        patientId:           doc.patientId,
      },
    });
  } catch (error) {
    console.error('❌ createQueryController error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/queries (admin/doctor only) ──────────────────────────────────
export const getQueriesController = async (_req, res) => {
  try {
    const queries = await getAllQueries();
    res.json({ success: true, data: queries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/queries/my (patient's own queries) ───────────────────────────
export const getMyQueriesController = async (req, res) => {
  try {
    const patientId = req.user?.patientId;
    if (!patientId) {
      return res.status(400).json({ success: false, message: 'No patientId in token.' });
    }
    const queries = await QueryModel.find({ patientId }).sort({ createdAt: -1 });
    res.json({ success: true, data: queries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/queries/department/summary ───────────────────────────────────
export const getDepartmentSummaryController = async (_req, res) => {
  try {
    const summary = await getDepartmentSummary(DEPARTMENTS);
    res.json({ success: true, data: summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/queries/department/:name ─────────────────────────────────────
export const getQueriesByDepartmentController = async (req, res) => {
  try {
    const queries = await getQueriesByDepartment(req.params.name);
    res.json({ success: true, data: queries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/queries/tracking/:trackingId ─────────────────────────────────
export const getQueryByTrackingIdController = async (req, res) => {
  try {
    const doc = await getQueryByTrackingId(req.params.trackingId);
    if (!doc) return res.status(404).json({ success: false, message: 'Query not found. Check your tracking ID.' });
    res.json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/queries/:id ───────────────────────────────────────────────────
export const getQueryByIdController = async (req, res) => {
  try {
    const doc = await getQueryById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Query not found.' });
    res.json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── PATCH /api/queries/:id/status ─────────────────────────────────────────
export const updateStatusController = async (req, res) => {
  try {
    const { status, department, note } = req.body;
    const VALID = ['Pending','Assigned','In Progress','Completed'];
    if (!status || !VALID.includes(status)) {
      return res.status(400).json({ success: false, message: `status must be one of: ${VALID.join(', ')}` });
    }
    const doc = await updateQueryStatus(req.params.id, { status, department, note });
    if (!doc) return res.status(404).json({ success: false, message: 'Query not found.' });

    if (req.io) {
      req.io.to(`tracking:${doc.trackingId}`).emit('status_update', {
        trackingId: doc.trackingId, status: doc.status,
        assignedDepartment: doc.assignedDepartment, timeline: doc.timeline,
      });
      req.io.emit('kanban_update', { trackingId: doc.trackingId, status: doc.status, query: doc });
    }
    res.json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── PATCH /api/queries/tracking/:trackingId/status ────────────────────────
export const updateStatusByTrackingIdController = async (req, res) => {
  try {
    const { status, department, note } = req.body;
    const VALID = ['Pending','Assigned','In Progress','Completed'];
    if (!status || !VALID.includes(status)) {
      return res.status(400).json({ success: false, message: `status must be one of: ${VALID.join(', ')}` });
    }
    const doc = await updateQueryStatusByTrackingId(req.params.trackingId, { status, department, note });
    if (!doc) return res.status(404).json({ success: false, message: 'Query not found.' });

    if (req.io) {
      req.io.to(`tracking:${doc.trackingId}`).emit('status_update', {
        trackingId: doc.trackingId, status: doc.status,
        assignedDepartment: doc.assignedDepartment, timeline: doc.timeline,
      });
      req.io.emit('kanban_update', { trackingId: doc.trackingId, status: doc.status, query: doc });
    }
    res.json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── DELETE /api/queries/:id ────────────────────────────────────────────────
export const deleteQueryController = async (req, res) => {
  try {
    await deleteQuery(req.params.id);
    res.json({ success: true, message: 'Query deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
