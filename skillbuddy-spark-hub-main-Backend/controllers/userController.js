const User = require('../models/User');

/**
 * Get user profile by userId
 * @route GET /api/users/:userId
 */
const getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findOne({ userId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Create or update user profile
 * @route POST /api/users
 */
const createOrUpdateUser = async (req, res) => {
  try {
    const { userId, name, email, bio, location, avatar } = req.body;
    
    // Validate required fields
    if (!userId || !name || !email) {
      return res.status(400).json({
        success: false,
        message: 'userId, name, and email are required'
      });
    }
    
    // Check if user exists
    let user = await User.findOne({ userId });
    
    if (user) {
      // Update existing user
      user.name = name;
      user.email = email;
      user.bio = bio || user.bio;
      user.location = location || user.location;
      user.avatar = avatar || user.avatar;
      
      await user.save();
    } else {
      // Create new user
      user = new User({
        userId,
        name,
        email,
        bio: bio || '',
        location: location || '',
        avatar: avatar || null
      });
      
      await user.save();
    }
    
    res.json({
      success: true,
      data: user,
      message: user.isNew ? 'User created successfully' : 'User updated successfully'
    });
  } catch (error) {
    console.error('Error creating/updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update user profile
 * @route PUT /api/users/:userId
 */
const updateUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, bio, location, avatar } = req.body;
    
    const user = await User.findOne({ userId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Update fields if provided
    if (name) user.name = name;
    if (email) user.email = email;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (avatar !== undefined) user.avatar = avatar;
    
    await user.save();
    
    res.json({
      success: true,
      data: user,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update user stats
 * @route PUT /api/users/:userId/stats
 */
const updateUserStats = async (req, res) => {
  try {
    const { userId } = req.params;
    const stats = req.body;
    
    const user = await User.findOne({ userId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    await user.updateStats(stats);
    
    res.json({
      success: true,
      data: user,
      message: 'Stats updated successfully'
    });
  } catch (error) {
    console.error('Error updating user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Add XP to user
 * @route POST /api/users/:userId/xp
 */
const addUserXP = async (req, res) => {
  try {
    const { userId } = req.params;
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid XP amount is required'
      });
    }
    
    const user = await User.findOne({ userId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const oldLevel = user.level;
    await user.addXP(amount);
    const leveledUp = user.level > oldLevel;
    
    res.json({
      success: true,
      data: user,
      leveledUp,
      message: leveledUp ? `Level up! You're now level ${user.level}` : 'XP added successfully'
    });
  } catch (error) {
    console.error('Error adding XP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getUserProfile,
  createOrUpdateUser,
  updateUserProfile,
  updateUserStats,
  addUserXP
};
