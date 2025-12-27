const mongoose = require('mongoose');

// Lesson schema for modules
const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  order: {
    type: Number,
    required: true
  }
});

// Question schema for modules
const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  options: [{
    type: String,
    required: true
  }],
  correctAnswer: {
    type: String,
    required: true
  },
  explanation: {
    type: String,
    required: true
  }
});

// User progress schema for modules
const userProgressSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  completedLessons: [{
    type: Number, // lesson order/index
    required: true
  }],
  completedQuestions: [{
    questionIndex: {
      type: Number,
      required: true
    },
    answer: {
      type: String,
      required: true
    },
    isCorrect: {
      type: Boolean,
      required: true
    },
    completedAt: {
      type: Date,
      default: Date.now
    }
  }],
  progressPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date
  }
}, {
  _id: false
});

// Main Module schema
const moduleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
  },
  lessons: [lessonSchema],
  questions: [questionSchema],
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  estimatedTime: {
    type: Number, // in minutes
    default: 30
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  completedBy: [{
    type: String, // user IDs who have completed the module
    required: true
  }],
  userProgress: [userProgressSchema]
}, {
  timestamps: true
});

// Index for better query performance
moduleSchema.index({ title: 'text', description: 'text' });
moduleSchema.index({ category: 1, difficulty: 1 });

module.exports = mongoose.model('Module', moduleSchema);

