const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  createOrUpdateUser,
  updateUserProfile,
  updateUserStats,
  addUserXP
} = require('../controllers/userController');

// @route   GET /api/users/:userId
// @desc    Get user profile by userId
// @access  Public
router.get('/:userId', getUserProfile);

// @route   POST /api/users
// @desc    Create or update user profile
// @access  Public
router.post('/', createOrUpdateUser);

// @route   PUT /api/users/:userId
// @desc    Update user profile
// @access  Public
router.put('/:userId', updateUserProfile);

// @route   PUT /api/users/:userId/stats
// @desc    Update user statistics
// @access  Public
router.put('/:userId/stats', updateUserStats);

// @route   POST /api/users/:userId/xp
// @desc    Add XP to user
// @access  Public
router.post('/:userId/xp', addUserXP);

module.exports = router;
