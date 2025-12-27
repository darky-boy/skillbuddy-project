const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  bio: {
    type: String,
    maxlength: 500,
    default: ''
  },
  location: {
    type: String,
    maxlength: 100,
    default: ''
  },
  avatar: {
    type: String,
    default: null
  },
  level: {
    type: Number,
    default: 1,
    min: 1
  },
  xp: {
    type: Number,
    default: 0,
    min: 0
  },
  joinDate: {
    type: Date,
    default: Date.now
  },
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'dark'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      }
    }
  },
  stats: {
    modulesCompleted: {
      type: Number,
      default: 0
    },
    totalHours: {
      type: Number,
      default: 0
    },
    ctfChallenges: {
      type: Number,
      default: 0
    },
    jobsApplied: {
      type: Number,
      default: 0
    },
    currentStreak: {
      type: Number,
      default: 0
    },
    longestStreak: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
userSchema.index({ userId: 1 });
userSchema.index({ email: 1 });

// Virtual for next level XP calculation
userSchema.virtual('nextLevelXp').get(function() {
  return this.level * 1000; // Each level requires 1000 XP more
});

// Method to update user stats
userSchema.methods.updateStats = function(stats) {
  this.stats = { ...this.stats, ...stats };
  return this.save();
};

// Method to add XP and handle level up
userSchema.methods.addXP = function(amount) {
  this.xp += amount;
  
  // Check for level up
  const requiredXP = this.level * 1000;
  if (this.xp >= requiredXP) {
    this.level += 1;
    this.xp -= requiredXP;
  }
  
  return this.save();
};

module.exports = mongoose.model('User', userSchema);
