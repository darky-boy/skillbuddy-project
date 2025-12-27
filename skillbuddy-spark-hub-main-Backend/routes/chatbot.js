/**
 * CHATBOT ROUTES - chatbot.js
 * 
 * This file defines the API routes for the SkillBuddy chatbot functionality.
 * It handles all chatbot-related endpoints including chat messages and health checks.
 * 
 * Routes:
 * - POST /api/chatbot/chat - Send message to AI and get response
 * - GET /api/chatbot/health - Check chatbot service status
 */

const express = require('express');
const router = express.Router();

// Import chatbot controller
const chatbotController = require('../controllers/chatbotController');

/**
 * CHAT ENDPOINT
 * 
 * POST /api/chatbot/chat
 * 
 * Send a message to the AI chatbot and receive an intelligent response.
 * The AI will consider the user's learning context and progress.
 * 
 * Request Body:
 * {
 *   "message": "What skills should I learn for web development?",
 *   "userId": "user_123" // optional, defaults to "demo-user"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "response": "Great choice! Web development is an excellent skill...",
 *   "timestamp": "2024-01-15T10:30:00.000Z"
 * }
 */
router.post('/chat', chatbotController.chat);

/**
 * HEALTH CHECK ENDPOINT
 * 
 * GET /api/chatbot/health
 * 
 * Check if the chatbot service is running and available.
 * 
 * Response:
 * {
 *   "success": true,
 *   "status": "Chatbot service is running",
 *   "timestamp": "2024-01-15T10:30:00.000Z",
 *   "features": [
 *     "Intelligent responses",
 *     "User context awareness",
 *     "Learning guidance",
 *     "Career advice",
 *     "Technical support"
 *   ]
 * }
 */
router.get('/health', chatbotController.health);

module.exports = router;




