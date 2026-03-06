import express from 'express';
import {
  createPatientController,
  getPatientsController,
  getPatientByIdController,
  updatePatientController,
  deletePatientController,
} from '../controllers/patientControllers.js';

const router = express.Router();

router.post('/',    createPatientController);
router.get('/',     getPatientsController);
router.get('/:id',  getPatientByIdController);
router.put('/:id',  updatePatientController);
router.delete('/:id', deletePatientController);

export default router;
