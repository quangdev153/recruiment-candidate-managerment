const express = require('express');
const cors = require('cors');
const path = require('path');
const { errorHandler } = require('./utils/error-handler');
const authRoutes = require('./routes/auth-routes');
const candidateRoutes = require('./routes/candidate-routes');
const recruiterRoutes = require('./routes/recruiter-routes');
const jobRoutes = require('./routes/job-routes');
const notificationRoutes = require('./routes/notification-routes');
const messageRoutes = require('./routes/message-routes');
const adminRoutes = require('./routes/admin-routes');

const app = express();

// CORS configuration
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

// API Routes (Prefix: /api)
app.use('/api/auth', authRoutes);
app.use('/api/candidate', candidateRoutes);
app.use('/api/recruiter', recruiterRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/conversations', messageRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;
