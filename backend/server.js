import 'dotenv/config';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import patientRoutes from './src/routes/patientRoutes.js';
import queryRoutes from './src/routes/queryRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import appointmentRoutes from './src/routes/appointmentRoutes.js';
import doctorRoutes from './src/routes/doctorRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);

export const app = express();
const server     = http.createServer(app);

// ── CORS — allow all origins in dev, specific origin in prod ───────────────
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, Postman, mobile apps)
    // and any localhost port during development
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // pre-flight for all routes

// ── Socket.io ──────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'] },
});

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// Attach io so controllers can emit events
app.use((req, _res, next) => { req.io = io; next(); });

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/patients', patientRoutes);
app.use('/api/queries',  queryRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date() }));

// ── Global error handler ───────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('💥 Unhandled error:', err.message);
  res.status(500).json({ success: false, message: err.message });
});

// ── MongoDB ────────────────────────────────────────────────────────────────
try {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medicore_hospital');
  console.log('✅  MongoDB connected');
} catch (error) {
  console.error('❌  MongoDB connection error:', error.message);
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 4000;
server.listen(PORT, () =>
  console.log(`🚀  Medicore Hospital API  →  http://localhost:${PORT}`)
);

// ── Socket events ──────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  socket.on('join_tracking', (trackingId) => socket.join(`tracking:${trackingId}`));
});
