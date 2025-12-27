const express = require('express');
const router = express.Router();
const {
  getAllCTFs,
  getCTFById,
  submitCTFFlag
} = require('../controllers/ctfController');

// @route   GET /api/ctfs
// @desc    Get all CTFs with optional filtering
// @access  Public
router.get('/', getAllCTFs);

// @route   GET /api/ctfs/:id
// @desc    Get single CTF by ID
// @access  Public
router.get('/:id', getCTFById);

// @route   POST /api/ctfs/:id/submit
// @desc    Submit flag for a CTF task
// @access  Public
router.post('/:id/submit', submitCTFFlag);

module.exports = router;

