import express from 'express';
import { register, login, getMe } from '../controllers/authControllers.js';
import { authMiddleware } from '../helper/jwt.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, getMe);

export default router;
