const Module = require('../models/Module');

// Complete a module for a user
const completeModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // Find the module
    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    // Check if user has already completed this module
    if (module.completedBy.includes(userId)) {
      return res.json({
        success: true,
        message: 'Module already completed',
        data: {
          moduleId,
          userId,
          completedAt: module.userProgress.find(p => p.userId === userId)?.completedAt
        }
      });
    }

    // Find user's progress
    let userProgress = module.userProgress.find(p => p.userId === userId);
    
    if (!userProgress) {
      return res.status(400).json({
        success: false,
        message: 'User progress not found. Please start the module first.'
      });
    }

    // Validate completion requirements
    const totalLessons = module.lessons.length;
    const completedLessons = userProgress.completedLessons.length;
    
    // Check if all lessons have been viewed
    if (completedLessons < totalLessons) {
      return res.status(400).json({
        success: false,
        message: `Must complete all ${totalLessons} lessons. Currently completed: ${completedLessons}`
      });
    }

    // Check if all questions have been answered (if any)
    const totalQuestions = module.questions.length;
    if (totalQuestions > 0) {
      const answeredQuestions = userProgress.completedQuestions.length;
      
      if (answeredQuestions < totalQuestions) {
        return res.status(400).json({
          success: false,
          message: `Must answer all ${totalQuestions} questions. Currently answered: ${answeredQuestions}`
        });
      }

      // Check for blank answers
      const hasBlankAnswers = userProgress.completedQuestions.some(q => 
        !q.answer || q.answer.trim() === ''
      );
      
      if (hasBlankAnswers) {
        return res.status(400).json({
          success: false,
          message: 'All questions must have non-empty answers'
        });
      }
    }

    // Mark module as completed
    userProgress.isCompleted = true;
    userProgress.completedAt = new Date();
    userProgress.progressPercentage = 100;

    // Add user to completedBy array if not already there
    if (!module.completedBy.includes(userId)) {
      module.completedBy.push(userId);
    }

    await module.save();

    res.json({
      success: true,
      message: 'Module completed successfully',
      data: {
        moduleId,
        userId,
        completedAt: userProgress.completedAt,
        progressPercentage: userProgress.progressPercentage,
        totalLessons,
        totalQuestions
      }
    });

  } catch (error) {
    console.error('Error completing module:', error);
    res.status(500).json({
      success: false,
      message: 'Error completing module',
      error: error.message
    });
  }
};

// Submit answers for module questions
const submitQuestions = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { userId, answers } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Answers array is required'
      });
    }

    // Find the module
    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    // Validate answers length matches questions length
    if (answers.length !== module.questions.length) {
      return res.status(400).json({
        success: false,
        message: `Expected ${module.questions.length} answers, got ${answers.length}`
      });
    }

    // Validate that all answers are non-empty
    const hasBlankAnswers = answers.some(answer => !answer || answer.trim() === '');
    if (hasBlankAnswers) {
      return res.status(400).json({
        success: false,
        message: 'All questions must have non-empty answers'
      });
    }

    // Find or create user progress
    let userProgress = module.userProgress.find(p => p.userId === userId);
    
    if (!userProgress) {
      userProgress = {
        userId,
        completedLessons: [],
        completedQuestions: [],
        progressPercentage: 0,
        isCompleted: false
      };
      module.userProgress.push(userProgress);
    }

    // Process answers (demo mode: treat all non-empty answers as correct)
    const completedQuestions = answers.map((answer, index) => ({
      questionIndex: index,
      answer: answer.trim(),
      isCorrect: true, // Demo mode: any non-empty answer is considered correct
      completedAt: new Date()
    }));

    // Update user progress
    userProgress.completedQuestions = completedQuestions;
    
    // Calculate progress percentage
    const totalLessons = module.lessons.length;
    const completedLessons = userProgress.completedLessons.length;
    const progressPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
    userProgress.progressPercentage = Math.round(progressPercentage);

    await module.save();

    res.json({
      success: true,
      message: 'Questions submitted successfully',
      data: {
        moduleId,
        userId,
        answersSubmitted: answers.length,
        progressPercentage: userProgress.progressPercentage,
        completedQuestions: userProgress.completedQuestions.length
      }
    });

  } catch (error) {
    console.error('Error submitting questions:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting questions',
      error: error.message
    });
  }
};

// Get user progress for a specific module
const getUserModuleProgress = async (req, res) => {
  try {
    const { moduleId, userId } = req.params;

    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }

    const userProgress = module.userProgress.find(p => p.userId === userId);
    
    if (!userProgress) {
      // Return default progress if user hasn't started
      return res.json({
        success: true,
        data: {
          userId,
          moduleId,
          completedLessons: [],
          completedQuestions: [],
          progressPercentage: 0,
          isCompleted: false,
          completedAt: null
        }
      });
    }

    res.json({
      success: true,
      data: userProgress
    });

  } catch (error) {
    console.error('Error fetching user progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user progress',
      error: error.message
    });
  }
};

// Get all modules with user progress
const getModulesWithProgress = async (req, res) => {
  try {
    const { userId } = req.params;

    const modules = await Module.find({ isPublished: true });
    
    // Add user progress to each module
    const modulesWithProgress = modules.map(module => {
      const userProgress = module.userProgress.find(p => p.userId === userId);
      const isCompleted = module.completedBy.includes(userId);
      
      return {
        ...module.toObject(),
        userProgress: userProgress || {
          userId,
          completedLessons: [],
          completedQuestions: [],
          progressPercentage: 0,
          isCompleted: false,
          completedAt: null
        },
        isCompleted
      };
    });

    res.json(modulesWithProgress);

  } catch (error) {
    console.error('Error fetching modules with progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching modules with progress',
      error: error.message
    });
  }
};

module.exports = {
  completeModule,
  submitQuestions,
  getUserModuleProgress,
  getModulesWithProgress
};
