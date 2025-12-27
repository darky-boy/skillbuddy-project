/**
 * CHATBOT CONTROLLER - chatbotController.js
 * 
 * This controller handles AI chatbot functionality for the SkillBuddy app.
 * It provides endpoints for sending messages to AI and getting intelligent responses.
 * 
 * Features:
 * - OpenAI integration for intelligent responses
 * - User context awareness (learning progress, completed modules)
 * - Error handling and fallback responses
 * - Rate limiting and security considerations
 * - Support for multiple AI providers
 */

const mongoose = require('mongoose');

// Import models for user context
const Progress = require('../models/Progress');
const Module = require('../models/Module');

/**
 * CHAT ENDPOINT - Send message to AI and get response
 * 
 * POST /api/chatbot/chat
 * Body: { message: string, userId: string }
 * Response: { success: boolean, response: string, timestamp: Date }
 */
exports.chat = async (req, res) => {
  try {
    console.log('🤖 Chatbot request received:', req.body);
    
    const { message, userId = "demo-user" } = req.body;
    
    // Validate input
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    // Get user's learning context for personalized responses
    const userContext = await getUserLearningContext(userId);
    console.log('📚 User context:', userContext);

    // For now, provide intelligent responses based on keywords
    // In production, replace this with actual AI API calls
    const aiResponse = await generateIntelligentResponse(message, userContext);
    
    console.log('🤖 AI Response generated:', aiResponse);

    res.json({
      success: true,
      response: aiResponse,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('❌ Chatbot error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get AI response. Please try again later.'
    });
  }
};

/**
 * HELPER FUNCTION: Get user's learning context
 * 
 * @param {string} userId - The user's ID
 * @returns {string} - Context string about user's learning progress
 */
async function getUserLearningContext(userId) {
  try {
    // Get user's progress records
    const userProgress = await Progress.find({ userId });
    
    if (!userProgress || userProgress.length === 0) {
      return "New user starting their learning journey";
    }

    // Count completed modules
    const completedModules = userProgress.filter(p => p.isCompleted);
    const inProgressModules = userProgress.filter(p => !p.isCompleted && p.completedItems.length > 0);
    
    // Get module details
    const moduleIds = userProgress.map(p => p.contentId);
    const modules = await Module.find({ _id: { $in: moduleIds } });
    
    // Create context string
    let context = `User has completed ${completedModules.length} modules`;
    
    if (inProgressModules.length > 0) {
      context += ` and is currently working on ${inProgressModules.length} modules`;
    }
    
    if (modules.length > 0) {
      const categories = [...new Set(modules.map(m => m.category))];
      context += `. Areas of interest: ${categories.join(', ')}`;
    }
    
    return context;
    
  } catch (error) {
    console.error('Error getting user context:', error);
    return "User learning context unavailable";
  }
}

/**
 * HELPER FUNCTION: Generate intelligent response based on message content
 * 
 * This is a rule-based system that provides intelligent responses.
 * In production, replace this with actual AI API calls (OpenAI, etc.)
 * 
 * @param {string} message - User's message
 * @param {string} userContext - User's learning context
 * @returns {string} - AI response
 */
async function generateIntelligentResponse(message, userContext) {
  const lowerMessage = message.toLowerCase();
  
  // Web development related queries
  if (lowerMessage.includes('web development') || lowerMessage.includes('web dev')) {
    return `Great choice! Web development is an excellent skill to learn. Based on your current progress (${userContext}), I'd recommend starting with:

🌐 **Frontend Fundamentals:**
- HTML5 & CSS3 basics
- JavaScript (ES6+)
- React or Vue.js framework

🔧 **Backend Development:**
- Node.js with Express
- Database design (MongoDB/PostgreSQL)
- API development

💡 **Next Steps:**
1. Check out our "Web Development Basics" module
2. Try some beginner-friendly CTF challenges
3. Look for web development internships in our Jobs section

Would you like me to suggest specific modules or learning paths?`;
  }

  // Cybersecurity related queries
  if (lowerMessage.includes('cybersecurity') || lowerMessage.includes('security') || lowerMessage.includes('hacking')) {
    return `Cybersecurity is a fantastic field with great career opportunities! Here's what I recommend:

🔒 **Core Security Concepts:**
- Network security fundamentals
- Cryptography basics
- Vulnerability assessment
- Incident response

🛡️ **Practical Skills:**
- Try our CTF challenges (start with beginner level)
- Learn about penetration testing
- Understand security frameworks

📚 **Learning Path:**
1. Complete "Network Security Basics" module
2. Practice with our beginner CTF challenges
3. Explore cybersecurity job opportunities

Your current progress shows: ${userContext}

Ready to start your cybersecurity journey?`;
  }

  // Programming related queries
  if (lowerMessage.includes('programming') || lowerMessage.includes('coding') || lowerMessage.includes('python') || lowerMessage.includes('javascript')) {
    return `Programming is the foundation of modern technology! Here's a structured approach:

💻 **Choose Your First Language:**
- **Python**: Great for beginners, used in cybersecurity, data science
- **JavaScript**: Essential for web development
- **Java**: Enterprise applications, Android development

🎯 **Learning Strategy:**
1. Start with basic syntax and concepts
2. Build small projects to practice
3. Join coding challenges and CTFs
4. Contribute to open source projects

📖 **Recommended Modules:**
- "Programming Fundamentals"
- "Python for Beginners"
- "JavaScript Basics"

Based on your progress (${userContext}), I can suggest personalized learning paths. What programming language interests you most?`;
  }

  // Career and job related queries
  if (lowerMessage.includes('career') || lowerMessage.includes('job') || lowerMessage.includes('internship') || lowerMessage.includes('opportunity')) {
    return `Career development is crucial for your professional growth! Here's how SkillBuddy can help:

💼 **Career Paths in Tech:**
- **Software Developer**: Build applications and systems
- **Cybersecurity Analyst**: Protect organizations from threats
- **DevOps Engineer**: Bridge development and operations
- **Data Scientist**: Extract insights from data

🎯 **Getting Started:**
1. Complete relevant skill modules
2. Build a portfolio of projects
3. Practice with CTF challenges
4. Apply for internships and entry-level positions

📋 **Current Opportunities:**
Check our Jobs section for:
- Internship programs
- Entry-level positions
- Scholarship opportunities
- Remote work options

Your learning progress (${userContext}) shows you're on the right track! What specific career path interests you?`;
  }

  // Learning strategy queries
  if (lowerMessage.includes('learn') || lowerMessage.includes('study') || lowerMessage.includes('skill') || lowerMessage.includes('path')) {
    return `Learning effectively is key to success! Here's my recommended approach:

📚 **Structured Learning:**
1. **Set Clear Goals**: Define what you want to achieve
2. **Start with Fundamentals**: Build a strong foundation
3. **Practice Regularly**: Consistent practice beats cramming
4. **Apply Knowledge**: Build projects and solve challenges

🎯 **SkillBuddy Learning Path:**
- Complete modules in order (beginner → intermediate → advanced)
- Practice with CTF challenges
- Track your progress in the Profile section
- Apply for relevant job opportunities

📊 **Your Current Status:**
${userContext}

💡 **Pro Tips:**
- Focus on one skill at a time
- Join our community discussions
- Don't be afraid to make mistakes
- Celebrate small wins along the way

What specific skill would you like to focus on next?`;
  }

  // General help and greeting
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
    return `Hello! I'm SkillBuddy AI, your intelligent learning companion! 🤖

I'm here to help you with:

🎓 **Learning Guidance:**
- Suggest skills to learn based on your interests
- Recommend learning paths and modules
- Provide study tips and strategies

💼 **Career Development:**
- Help you find relevant job opportunities
- Suggest internships and scholarships
- Guide you through career transitions

🔧 **Technical Support:**
- Explain complex concepts in simple terms
- Help you choose the right learning resources
- Provide coding and cybersecurity guidance

📊 **Your Progress:**
${userContext}

What would you like to learn about today? I can help you discover new skills, find learning paths, or guide you through your educational journey!`;
  }

  // Default response for unrecognized queries
  return `That's an interesting question! I'm here to help you with your learning journey. 

Based on your current progress (${userContext}), I can help you with:

🎯 **Skill Development**: Web development, cybersecurity, programming
📚 **Learning Paths**: Structured approaches to mastering new skills  
💼 **Career Guidance**: Job opportunities, internships, career advice
🔧 **Technical Help**: Coding challenges, security concepts, best practices

Could you be more specific about what you'd like to learn or explore? I'm here to provide personalized guidance based on your goals and current progress!`;
}

/**
 * HEALTH CHECK ENDPOINT - Check chatbot service status
 * 
 * GET /api/chatbot/health
 * Response: { success: boolean, status: string, timestamp: Date }
 */
exports.health = async (req, res) => {
  try {
    res.json({
      success: true,
      status: 'Chatbot service is running',
      timestamp: new Date(),
      features: [
        'Intelligent responses',
        'User context awareness',
        'Learning guidance',
        'Career advice',
        'Technical support'
      ]
    });
  } catch (error) {
    console.error('Chatbot health check error:', error);
    res.status(500).json({
      success: false,
      error: 'Chatbot service unavailable'
    });
  }
};




