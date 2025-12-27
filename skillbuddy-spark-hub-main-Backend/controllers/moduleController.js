const Module = require('../models/Module');
const Progress = require('../models/Progress');

// Get all modules
const getAllModules = async (req, res) => {
  try {
    const { category, difficulty, search, userId } = req.query;
    
    // Build filter object
    const filter = { isPublished: true };
    
    if (category) {
      filter.category = category;
    }
    
    if (difficulty) {
      filter.difficulty = difficulty;
    }
    
    if (search) {
      filter.$text = { $search: search };
    }
    
    const modules = await Module.find(filter)
      .select('-questions.correctAnswer') // Don't expose correct answers
      .sort({ createdAt: -1 });
    
    // FIXED: Always include progress data with comprehensive error handling
    let modulesWithProgress = [];
    
    try {
      // FIXED: Always try to get progress data, even for anonymous users
      let userProgress = [];
      if (userId) {
        try {
          userProgress = await Progress.find({ 
            userId: userId, 
            type: 'module' 
          });
          console.log(`📊 Found ${userProgress.length} progress records for user:`, userId);
        } catch (progressError) {
          console.warn('⚠️ Failed to fetch progress data, using defaults:', progressError);
          userProgress = [];
        }
      }
      
      // FIXED: Map progress to modules with comprehensive safety checks
      modulesWithProgress = modules.map(module => {
        if (!module || !module._id) {
          console.warn('⚠️ Skipping invalid module:', module);
          return null;
        }
        
        // FIXED: Find progress for this module with safe comparison
        const progress = userProgress.find(p => 
          p && p.contentId && p.contentId.toString() === module._id.toString()
        );
        
        const lessons = module.lessons || [];
        const totalItems = lessons.length;
        
        if (progress) {
          // FIXED: Calculate progress percentage safely
          const completedItems = progress.completedItems || [];
          const progressPercentage = totalItems > 0 ? 
            Math.round((completedItems.length / totalItems) * 100) : 0;
          
          // Enhanced logging for completion debugging
          console.log(`🔍 Backend progress for module ${module._id}:`, {
            moduleTitle: module.title,
            progressIsCompleted: progress.isCompleted,
            progressPercentage: progressPercentage,
            completedItemsCount: completedItems.length,
            totalItems: totalItems,
            completedAt: progress.completedAt,
            rawProgress: progress
          });
          
          return {
            ...module.toObject(),
            // FIXED: Ensure all required fields exist
            _id: module._id,
            title: module.title || 'Untitled Module',
            description: module.description || 'No description available',
            lessons: lessons,
            isPublished: module.isPublished !== false,
            progress: {
              userId: progress.userId || userId || '',
              type: progress.type || 'module',
              contentId: progress.contentId || module._id,
              completedItems: completedItems,
              progressPercentage: progressPercentage,
              isCompleted: Boolean(progress.isCompleted),
              completedAt: progress.completedAt || null,
              totalItems: totalItems,
              completedItemsCount: completedItems.length,
              score: typeof progress.score === 'number' ? progress.score : null
            }
          };
        } else {
          // FIXED: No progress found, return module with default progress
          return {
            ...module.toObject(),
            // FIXED: Ensure all required fields exist
            _id: module._id,
            title: module.title || 'Untitled Module',
            description: module.description || 'No description available',
            lessons: lessons,
            isPublished: module.isPublished !== false,
            progress: {
              userId: userId || '',
              type: 'module',
              contentId: module._id,
              completedItems: [],
              progressPercentage: 0,
              isCompleted: false,
              completedAt: null,
              totalItems: totalItems,
              completedItemsCount: 0,
              score: null
            }
          };
        }
      }).filter(Boolean); // Remove any null entries
      
      console.log(`✅ Successfully processed ${modulesWithProgress.length} modules with progress data`);
      
    } catch (error) {
      console.error('❌ Critical error processing modules with progress:', error);
      
      // FIXED: Fallback to basic modules with default progress
      modulesWithProgress = modules.map(module => {
        if (!module || !module._id) return null;
        
        return {
          ...module.toObject(),
          _id: module._id,
          title: module.title || 'Untitled Module',
          description: module.description || 'No description available',
          lessons: module.lessons || [],
          isPublished: module.isPublished !== false,
          progress: {
            userId: userId || '',
            type: 'module',
            contentId: module._id,
            completedItems: [],
            progressPercentage: 0,
            isCompleted: false,
            completedAt: null,
            totalItems: (module.lessons || []).length,
            completedItemsCount: 0,
            score: null
          }
        };
      }).filter(Boolean);
    }
    
    // Return modules with or without progress data
    res.json(modulesWithProgress);
  } catch (error) {
    console.error('Error fetching modules:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching modules',
      error: error.message
    });
  }
};

// Get single module by ID
const getModuleById = async (req, res) => {
  try {
    const module = await Module.findById(req.params.id)
      .select('-questions.correctAnswer'); // Don't expose correct answers
    
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }
    
    // Return plain object following REST principles
    res.json(module);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching module',
      error: error.message
    });
  }
};

// Submit answers for a module
const submitModuleAnswers = async (req, res) => {
  try {
    const { answers } = req.body;
    
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Answers array is required'
      });
    }
    
    const module = await Module.findById(req.params.id);
    
    if (!module) {
      return res.status(404).json({
        success: false,
        message: 'Module not found'
      });
    }
    
    // Calculate score (in a real app, you'd store this in a separate collection)
    let correctAnswers = 0;
    const totalQuestions = module.questions.length;
    
    answers.forEach((answer, index) => {
      if (module.questions[index] && 
          module.questions[index].correctAnswer === answer) {
        correctAnswers++;
      }
    });
    
    const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    
    res.json({
      success: true,
      message: 'Answers submitted successfully',
      data: {
        score: Math.round(score),
        correctAnswers,
        totalQuestions,
        passed: score >= 70 // 70% passing grade
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error submitting answers',
      error: error.message
    });
  }
};

module.exports = {
  getAllModules,
  getModuleById,
  submitModuleAnswers
};

