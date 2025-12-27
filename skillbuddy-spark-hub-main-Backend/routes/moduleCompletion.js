const express = require('express');
const router = express.Router();
const {
  completeModule,
  submitQuestions,
  getUserModuleProgress,
  getModulesWithProgress
} = require('../controllers/moduleCompletionController');

// @route   POST /api/modules/:moduleId/complete
// @desc    Complete a module for a user
// @access  Public
router.post('/:moduleId/complete', completeModule);

// @route   POST /api/modules/:moduleId/questions/submit
// @desc    Submit answers for module questions
// @access  Public
router.post('/:moduleId/questions/submit', submitQuestions);

// @route   GET /api/modules/:moduleId/progress/:userId
// @desc    Get user progress for a specific module
// @access  Public
router.get('/:moduleId/progress/:userId', getUserModuleProgress);

// @route   GET /api/modules/progress/:userId
// @desc    Get all modules with user progress
// @access  Public
router.get('/progress/:userId', getModulesWithProgress);

module.exports = router;








