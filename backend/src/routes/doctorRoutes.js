import express from 'express';
import { authMiddleware, requireRole } from '../helper/jwt.js';
import { getDoctors, getDoctorById, getDoctorAvailability, getMyProfile } from '../controllers/doctorControllers.js';

const router = express.Router();

router.get('/', getDoctors); // public
router.get('/me', authMiddleware, requireRole('doctor'), getMyProfile);
router.get('/:doctorId/availability', getDoctorAvailability); // public
router.get('/:doctorId', getDoctorById); // public

export default router;
