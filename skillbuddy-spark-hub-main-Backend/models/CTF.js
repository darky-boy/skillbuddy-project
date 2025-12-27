const mongoose = require('mongoose');

// Task schema for CTFs
const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  flag: {
    type: String,
    required: true
  },
  points: {
    type: Number,
    required: true,
    min: 1
  },
  category: {
    type: String,
    required: true,
    enum: ['Web', 'Crypto', 'Forensics', 'Reverse Engineering', 'Pwn', 'Misc']
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Easy'
  },
  hints: [{
    type: String
  }],
  files: [{
    name: String,
    url: String
  }]
});

// Main CTF schema
const ctfSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  tasks: [taskSchema],
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  maxParticipants: {
    type: Number,
    default: 100
  },
  currentParticipants: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better query performance
ctfSchema.index({ title: 'text', description: 'text' });
ctfSchema.index({ startDate: 1, endDate: 1 });
ctfSchema.index({ isActive: 1 });

module.exports = mongoose.model('CTF', ctfSchema);

