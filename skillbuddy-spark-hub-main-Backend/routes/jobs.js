const express = require('express');
const router = express.Router();
const {
  getAllJobs,
  getJobById,
  applyForJob
} = require('../controllers/jobController');

// @route   GET /api/jobs
// @desc    Get all jobs with optional filtering
// @access  Public
router.get('/', getAllJobs);

// @route   GET /api/jobs/:id
// @desc    Get single job by ID
// @access  Public
router.get('/:id', getJobById);

// @route   POST /api/jobs/:id/apply
// @desc    Apply for a job
// @access  Public
router.post('/:id/apply', applyForJob);

module.exports = router;

