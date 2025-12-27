const express = require('express');
const router = express.Router();
const {
  getModuleProgress,
  getUserProgress,
  startModule,
  completeLesson,
  submitQuiz,
  resetProgress,
  updateProgress,
  getProgress,
  getAllProgress,
  completeModule
} = require('../controllers/progressController');

// @route   GET /api/progress/:userId/:moduleId
// @desc    Get user progress for a specific module
// @access  Public
router.get('/:userId/:moduleId', getModuleProgress);

// @route   GET /api/progress/:userId
// @desc    Get all progress for a user
// @access  Public
router.get('/:userId', getUserProgress);

// @route   POST /api/progress/start
// @desc    Start a module (create progress record)
// @access  Public
router.post('/start', startModule);

// @route   POST /api/progress/:userId/:moduleId/lesson
// @desc    Mark a lesson as completed
// @access  Public
router.post('/:userId/:moduleId/lesson', completeLesson);

// @route   POST /api/progress/:userId/:moduleId/quiz
// @desc    Submit quiz answers and complete module
// @access  Public
router.post('/:userId/:moduleId/quiz', submitQuiz);

// @route   DELETE /api/progress/:userId/:moduleId
// @desc    Reset module progress
// @access  Public
router.delete('/:userId/:moduleId', resetProgress);

// NEW UNIFIED PROGRESS ROUTES

// @route   POST /api/progress/update
// @desc    Update progress for any content type (module, ctf, job)
// @access  Public
router.post('/update', updateProgress);

// @route   POST /api/progress/completeModule
// @desc    Mark a module as fully completed
// @access  Public
router.post('/completeModule', completeModule);

// @route   GET /api/progress/:userId/:type/:contentId
// @desc    Get progress for specific content type and ID
// @access  Public
router.get('/:userId/:type/:contentId', getProgress);

// @route   GET /api/progress/:userId/module/:contentId
// @desc    Get progress for a specific module (simplified route)
// @access  Public
router.get('/:userId/module/:contentId', getProgress);

// @route   GET /api/progress/:userId/all
// @desc    Get all progress for a user across all content types
// @access  Public
router.get('/:userId/all', getAllProgress);

module.exports = router;





