// backend/server.js
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const documentRoutes = require('./routes/documentRoutes');
const commentRoutes = require('./routes/commentRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const userRoutes = require('./routes/userRoutes');
const examRoutes = require('./routes/examRoutes'); // <-- MERGED: clean examRoutes
const aiRoutes = require('./routes/aiRoutes');
const activityRoutes = require('./routes/activityRoutes');

const app = express();

const startServer = async () => {
  try {
    await connectDB();

    // ==================== MIDDLEWARE ====================
    app.use(cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    }));

    app.use(express.json({ limit: process.env.BODY_LIMIT || '50mb' }));
    app.use(express.urlencoded({ extended: true, limit: process.env.BODY_LIMIT || '50mb' }));

    app.use((req, res, next) => {
      res.removeHeader('X-Powered-By');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-XSS-Protection', '1; mode=block');

      if (process.env.NODE_ENV === 'development') {
        res.setHeader('X-Frame-Options', `ALLOW-FROM ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
        res.setHeader('Content-Security-Policy', `frame-ancestors 'self' ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      } else {
        res.setHeader('X-Frame-Options', 'DENY');
      }
      next();
    });

    // Allow iframe specifically for safe-preview
    app.use('/api/documents/safe-preview/:id', (req, res, next) => {
      res.removeHeader('X-Frame-Options');
      res.removeHeader('Content-Security-Policy');
      next();
    });

    if (process.env.NODE_ENV !== 'production') {
      app.use((req, res, next) => {
        console.log(`${req.method} ${req.originalUrl}`);
        next();
      });
    }

    // ==================== ROUTES ====================

    // API Routes v1
    app.use('/api/v1/auth', authRoutes);
    app.use('/api/v1/documents', documentRoutes);
    app.use('/api/v1/categories', categoryRoutes);
    app.use('/api/v1/comments', commentRoutes);
    app.use('/api/v1/users', userRoutes);
    app.use('/api/v1/exams', examRoutes);   // <-- MERGED (FINAL EXAM ROUTES)
    app.use('/api/v1/ai', aiRoutes);
    app.use('/api/v1/activities', activityRoutes);

    // Legacy (untuk backward compatibility)
    app.use('/api/auth', authRoutes);
    app.use('/api/documents', documentRoutes);
    app.use('/api/categories', categoryRoutes);
    app.use('/api/comments', commentRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/exams', examRoutes);     // <-- LEGACY exam endpoint tetap diperbolehkan
    app.use('/api/ai', aiRoutes);
    app.use('/api/activities', activityRoutes);

    // ==================== STATIC & HEALTHCHECK ====================
    app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

    app.get('/api/health', async (req, res) => {
      try {
        res.json({
          status: 'OK',
          timestamp: new Date().toISOString(),
          uptime: Math.floor(process.uptime()) + 's',
          environment: process.env.NODE_ENV || 'development',
          database: {
            status: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
            readyState: mongoose.connection.readyState
          }
        });
      } catch (error) {
        res.status(503).json({
          status: 'ERROR',
          timestamp: new Date().toISOString(),
          error: error.message
        });
      }
    });

    app.get('/api/status', (req, res) => {
      res.json({
        success: true,
        message: 'PLNSC Knowledge Management System API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
      });
    });

    app.get('/', (req, res) => {
      res.redirect('/api/status');
    });

    // ==================== ERROR HANDLERS ====================
    app.use((req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        return res.status(404).json({
          success: false,
          error: 'API endpoint not found',
          message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`
        });
      }
      next();
    });

    app.use((error, req, res, next) => {
      console.error('Error:', error.message);

      if (error.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: Object.values(error.errors).map(e => e.message).join(', ')
        });
      }

      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          error: 'Duplicate Entry',
          message: 'Data sudah ada dalam sistem'
        });
      }

      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          error: 'Invalid Token',
          message: 'Token tidak valid'
        });
      }

      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({
        success: false,
        error: error.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    });

    // ==================== SERVER STARTUP ====================
    const PORT = process.env.PORT || 5000;

    const server = app.listen(PORT, () => {
      console.log(`
🌐 PLNSC KNOWLEDGE MANAGEMENT SYSTEM
📍 Server: http://localhost:${PORT}
🚀 Environment: ${process.env.NODE_ENV || 'development'}
📊 Database: ✅ Connected (${mongoose.connection.host})
🤖 AI: ✅ Configured
⏰ Started: ${new Date().toLocaleString('id-ID')}
      `);
    });

    const gracefulShutdown = (signal) => {
      console.log(`\n🛑 Received ${signal}, shutting down...`);
      server.close(() => {
        mongoose.connection.close(false, () => {
          process.exit(0);
        });
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
