/**
 * MAIN ROUTES INDEX - routes/index.js
 * 
 * This file serves as the central routing hub for the SkillBuddy API.
 * It imports and mounts all route modules, providing a clean API structure.
 * 
 * API Structure:
 * - /api/health - Health check endpoint
 * - /api/modules - Learning modules and completion tracking
 * - /api/ctfs - Capture the Flag challenges
 * - /api/jobs - Job opportunities and applications
 * - /api/progress - User progress tracking
 * - /api/chatbot - AI chatbot functionality
 * - /api/users - User profile management
 */

const express = require('express');
const router = express.Router();

// Import route modules
const modules = require('./modules');
const ctfs = require('./ctfs');
const jobs = require('./jobs');
const progress = require('./progress');
const moduleCompletion = require('./moduleCompletion');
const chatbot = require('./chatbot');
const users = require('./users');

/**
 * HEALTH CHECK ENDPOINT
 * 
 * GET /api/health
 * 
 * Returns the current status of the API server.
 * Used for monitoring and load balancer health checks.
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'SkillBuddy API is running!',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * ROUTE MOUNTING
 * 
 * Mount all route modules under their respective paths
 */
router.use('/modules', modules);
router.use('/modules', moduleCompletion); // Module completion routes
router.use('/ctfs', ctfs);
router.use('/jobs', jobs);
router.use('/progress', progress);
router.use('/chatbot', chatbot);
router.use('/users', users);

module.exports = router;

