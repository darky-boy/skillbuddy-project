const express = require('express');
const router = express.Router();
const {
  getAllModules,
  getModuleById,
  submitModuleAnswers
} = require('../controllers/moduleController');

// @route   GET /api/modules
// @desc    Get all modules with optional filtering
// @access  Public
router.get('/', getAllModules);

// @route   GET /api/modules/:id
// @desc    Get single module by ID
// @access  Public
router.get('/:id', getModuleById);

// @route   POST /api/modules/:id/submit
// @desc    Submit answers for a module
// @access  Public
router.post('/:id/submit', submitModuleAnswers);

module.exports = router;

