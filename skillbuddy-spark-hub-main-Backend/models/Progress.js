const mongoose = require('mongoose');

// Unified Progress schema for tracking user progress across modules, CTFs, and Jobs
const progressSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['module', 'ctf', 'job'],
    default: 'module'
  },
  contentId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'contentType'
  },
  contentType: {
    type: String,
    required: true,
    enum: ['Module', 'CTF', 'Job']
  },
  // For modules: lesson indices, for CTFs: task indices, for Jobs: step indices
  completedItems: [{
    itemId: {
      type: Number, // lesson/task/step index
      required: true
    },
    completedAt: {
      type: Date,
      default: Date.now
    },
    // For questions/answers (mainly modules)
    answers: [{
      questionId: String,
      answer: String,
      isCorrect: Boolean,
      submittedAt: {
        type: Date,
        default: Date.now
      }
    }]
  }],
  // Current position in the content
  currentItem: {
    type: Number,
    default: 0
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  score: {
    type: Number,
    min: 0,
    max: 100
  },
  // Additional metadata for different content types
  metadata: {
    // For modules
    totalLessons: Number,
    totalQuestions: Number,
    // For CTFs
    totalTasks: Number,
    totalPoints: Number,
    earnedPoints: Number,
    // For Jobs
    totalSteps: Number,
    applicationStatus: {
      type: String,
      enum: ['not_started', 'in_progress', 'submitted', 'reviewed', 'accepted', 'rejected'],
      default: 'not_started'
    }
  }
}, {
  timestamps: true
});

// Compound index to ensure one progress record per user per content
progressSchema.index({ userId: 1, type: 1, contentId: 1 }, { unique: true });

// Indexes for better query performance
progressSchema.index({ userId: 1 });
progressSchema.index({ type: 1 });
progressSchema.index({ contentId: 1 });
progressSchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model('Progress', progressSchema);





