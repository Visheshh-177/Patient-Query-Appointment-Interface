import express from 'express';
import { upload } from '../helper/upload.js';
import { authMiddleware, requireRole } from '../helper/jwt.js';
import {
  createQueryController,
  getQueriesController,
  getMyQueriesController,
  getQueryByIdController,
  getQueryByTrackingIdController,
  getQueriesByDepartmentController,
  getDepartmentSummaryController,
  updateStatusController,
  updateStatusByTrackingIdController,
  deleteQueryController,
} from '../controllers/queryControllers.js';

const router = express.Router();

// ── Specific routes MUST come before /:id ─────────────────────────────────
router.get('/department/summary',             getDepartmentSummaryController);
router.get('/department/:name',               getQueriesByDepartmentController);
router.get('/tracking/:trackingId',           getQueryByTrackingIdController);
router.patch('/tracking/:trackingId/status',  updateStatusByTrackingIdController);

// Patient's own queries (auth required)
router.get('/my', authMiddleware, getMyQueriesController);

// Submit query — auth attached so patientId is pulled from token
router.post('/', authMiddleware, upload.single('report'), createQueryController);

// Admin / doctor: all queries
router.get('/', authMiddleware, requireRole('admin', 'doctor'), getQueriesController);

// Generic
router.get('/:id',          getQueryByIdController);
router.patch('/:id/status', updateStatusController);
router.delete('/:id',       authMiddleware, requireRole('admin'), deleteQueryController);

export default router;
