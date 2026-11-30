require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');

const {
  authenticateToken,
  authorizeRoles
} = require('./middleware/authMiddleware');

const healthRoutes = require('./routes/healthRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const examinationRoutes = require('./routes/examinationRoutes');
const roomRoutes = require('./routes/roomRoutes');
const facultyAvailabilityRoutes = require('./routes/facultyAvailabilityRoutes');
const roomAllocationRoutes = require('./routes/roomAllocationRoutes');
const dutyAllocationRoutes = require('./routes/dutyAllocationRoutes');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// ===============================
// PUBLIC ROUTES
// ===============================

// Health check
app.use('/api/health', healthRoutes);

// Login
app.use('/api/auth', authRoutes);

// ===============================
// ADMIN-ONLY ROUTES
// ===============================

app.use(
  '/api/faculty',
  authenticateToken,
  authorizeRoles('admin'),
  facultyRoutes
);

app.use(
  '/api/examinations',
  authenticateToken,
  authorizeRoles('admin'),
  examinationRoutes
);

app.use(
  '/api/rooms',
  authenticateToken,
  authorizeRoles('admin'),
  roomRoutes
);

app.use(
  '/api/faculty-availability',
  authenticateToken,
  authorizeRoles('admin'),
  facultyAvailabilityRoutes
);

app.use(
  '/api/room-allocations',
  authenticateToken,
  authorizeRoles('admin'),
  roomAllocationRoutes
);

app.use(
  '/api/duty-allocations',
  authenticateToken,
  authorizeRoles('admin'),
  dutyAllocationRoutes
);

// ===============================
// HOME ROUTE
// ===============================

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Exam Roster Management Backend'
  });
});

// ===============================
// 404 HANDLER
// ===============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// ===============================
// ERROR HANDLER
// ===============================

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

module.exports = app;