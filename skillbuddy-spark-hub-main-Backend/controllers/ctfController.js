const CTF = require('../models/CTF');

// Get all CTFs
const getAllCTFs = async (req, res) => {
  try {
    const { category, difficulty, active } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (category) {
      filter['tasks.category'] = category;
    }
    
    if (difficulty) {
      filter['tasks.difficulty'] = difficulty;
    }
    
    if (active !== undefined) {
      filter.isActive = active === 'true';
    }
    
    const ctfs = await CTF.find(filter)
      .select('-tasks.flag') // Don't expose flags
      .sort({ startDate: -1 });
    
    // Return plain JSON array following REST principles
    res.json(ctfs);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching CTFs',
      error: error.message
    });
  }
};

// Get single CTF by ID
const getCTFById = async (req, res) => {
  try {
    const ctf = await CTF.findById(req.params.id)
      .select('-tasks.flag'); // Don't expose flags
    
    if (!ctf) {
      return res.status(404).json({
        success: false,
        message: 'CTF not found'
      });
    }
    
    // Return plain object following REST principles
    res.json(ctf);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching CTF',
      error: error.message
    });
  }
};

// Submit flag for a CTF task
const submitCTFFlag = async (req, res) => {
  try {
    const { taskId, flag } = req.body;
    
    if (!taskId || !flag) {
      return res.status(400).json({
        success: false,
        message: 'Task ID and flag are required'
      });
    }
    
    const ctf = await CTF.findById(req.params.id);
    
    if (!ctf) {
      return res.status(404).json({
        success: false,
        message: 'CTF not found'
      });
    }
    
    // Find the specific task
    const task = ctf.tasks.id(taskId);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    
    // Check if flag is correct
    const isCorrect = task.flag === flag;
    
    res.json({
      success: true,
      message: isCorrect ? 'Flag is correct!' : 'Flag is incorrect',
      data: {
        correct: isCorrect,
        points: isCorrect ? task.points : 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error submitting flag',
      error: error.message
    });
  }
};

module.exports = {
  getAllCTFs,
  getCTFById,
  submitCTFFlag
};

