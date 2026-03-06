import express from 'express';
import { authMiddleware, requireRole } from '../helper/jwt.js';
import {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
  assignDoctor,
} from '../controllers/appointmentControllers.js';

const router = express.Router();

router.post('/', authMiddleware, requireRole('patient'), createAppointment);
router.get('/', authMiddleware, getAppointments);
router.patch('/:id/status', authMiddleware, requireRole('doctor', 'admin'), updateAppointmentStatus);
router.patch('/:id/assign-doctor', authMiddleware, requireRole('admin'), assignDoctor);

export default router;
