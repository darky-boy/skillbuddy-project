/**
 * CHATBOT IMPLEMENTATION EXAMPLE
 * 
 * This file shows a complete implementation example for integrating
 * a real AI chatbot into the SkillBuddy application.
 * 
 * Choose one of the implementations below based on your preferred AI provider.
 */

// ============================================================================
// OPTION 1: OPENAI INTEGRATION (RECOMMENDED)
// ============================================================================

/**
 * Step 1: Install OpenAI package
 * npm install openai
 * 
 * Step 2: Add to .env file
 * OPENAI_API_KEY=sk-your-api-key-here
 * OPENAI_MODEL=gpt-3.5-turbo
 * 
 * Step 3: Replace the current chatbotController.js with this implementation
 */

const { OpenAI } = require('openai');
const mongoose = require('mongoose');

// Import models for user context
const Progress = require('../models/Progress');
const Module = require('../models/Module');
const User = require('../models/User');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * ENHANCED CHATBOT CONTROLLER WITH OPENAI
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

    // Sanitize input
    const sanitizedMessage = sanitizeInput(message);
    
    // Get user's learning context for personalized responses
    const userContext = await getUserLearningContext(userId);
    console.log('📚 User context:', userContext);

    // Generate AI response using OpenAI
    const aiResponse = await generateOpenAIResponse(sanitizedMessage, userContext);
    
    console.log('🤖 AI Response generated:', aiResponse);

    res.json({
      success: true,
      response: aiResponse,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('❌ Chatbot error:', error);
    
    // Handle specific OpenAI errors
    const errorMessage = handleAIError(error);
    
    res.status(500).json({
      success: false,
      error: errorMessage
    });
  }
};

/**
 * GENERATE AI RESPONSE USING OPENAI
 */
const generateOpenAIResponse = async (message, userContext) => {
  try {
    const systemPrompt = `You are SkillBuddy, an AI learning assistant for the SkillBuddy platform. 
    You help users with:
    - Learning guidance and skill recommendations
    - Career advice and job opportunities  
    - Technical questions and coding help
    - Progress tracking and motivation
    - Module recommendations based on their level
    
    User Context: ${userContext}
    
    Be helpful, encouraging, and specific to their learning journey. 
    Keep responses concise but informative (under 200 words).
    If they ask about specific technologies, provide practical advice.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      max_tokens: parseInt(process.env.CHATBOT_MAX_TOKENS) || 300,
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw error;
  }
};

/**
 * GET USER LEARNING CONTEXT
 */
const getUserLearningContext = async (userId) => {
  try {
    const [user, progress, modules] = await Promise.all([
      User.findOne({ userId }),
      Progress.find({ userId }).limit(10),
      Module.find({ isPublished: true }).limit(5)
    ]);

    let context = `User: ${user?.name || 'Anonymous'}\n`;
    
    if (user?.stats) {
      context += `Learning Stats:\n`;
      context += `- Level: ${user.level} (${user.xp}/${user.nextLevelXp} XP)\n`;
      context += `- Modules Completed: ${user.stats.modulesCompleted}\n`;
      context += `- Total Hours: ${user.stats.totalHours}\n`;
      context += `- Current Streak: ${user.stats.currentStreak} days\n`;
      context += `- CTF Challenges: ${user.stats.ctfChallenges}\n`;
    }

    if (progress && progress.length > 0) {
      context += `\nRecent Progress:\n`;
      progress.slice(0, 3).forEach(p => {
        context += `- ${p.type}: ${p.isCompleted ? 'Completed' : 'In Progress'} (Score: ${p.score || 'N/A'})\n`;
      });
    }

    if (modules && modules.length > 0) {
      context += `\nAvailable Modules:\n`;
      modules.slice(0, 3).forEach(m => {
        context += `- ${m.title} (${m.difficulty})\n`;
      });
    }

    return context;
  } catch (error) {
    console.error('Error getting user context:', error);
    return 'User context unavailable';
  }
};

/**
 * SANITIZE USER INPUT
 */
const sanitizeInput = (input) => {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .trim()
    .substring(0, 1000); // Limit length
};

/**
 * HANDLE AI ERRORS
 */
const handleAIError = (error) => {
  if (error.code === 'insufficient_quota') {
    return 'AI service quota exceeded. Please try again later.';
  } else if (error.code === 'rate_limit_exceeded') {
    return 'Too many requests. Please wait a moment before trying again.';
  } else if (error.code === 'invalid_api_key') {
    return 'AI service configuration error. Please contact support.';
  } else {
    return 'I apologize, but I\'m having trouble processing your request. Please try again.';
  }
};

// ============================================================================
// OPTION 2: GOOGLE GEMINI INTEGRATION
// ============================================================================

/**
 * Step 1: Install Gemini package
 * npm install @google/generative-ai
 * 
 * Step 2: Add to .env file
 * GEMINI_API_KEY=your-gemini-api-key-here
 * 
 * Step 3: Use this implementation instead of OpenAI
 */

/*
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateGeminiResponse = async (message, userContext) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `You are SkillBuddy, an AI learning assistant. 
    User Context: ${userContext}
    User Message: ${message}
    
    Provide helpful, encouraging guidance for their learning journey.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
};
*/

// ============================================================================
// OPTION 3: ANTHROPIC CLAUDE INTEGRATION
// ============================================================================

/**
 * Step 1: Install Claude package
 * npm install @anthropic-ai/sdk
 * 
 * Step 2: Add to .env file
 * ANTHROPIC_API_KEY=your-claude-api-key-here
 * 
 * Step 3: Use this implementation instead of OpenAI
 */

/*
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const generateClaudeResponse = async (message, userContext) => {
  try {
    const response = await anthropic.messages.create({
      model: "claude-3-sonnet-20240229",
      max_tokens: 500,
      system: `You are SkillBuddy, an AI learning assistant. User Context: ${userContext}`,
      messages: [
        { role: "user", content: message }
      ]
    });

    return response.content[0].text;
  } catch (error) {
    console.error('Claude API Error:', error);
    throw error;
  }
};
*/

// ============================================================================
// ENHANCED FEATURES
// ============================================================================

/**
 * RATE LIMITING MIDDLEWARE
 */
const rateLimit = require('express-rate-limit');

const chatbotRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests, please try again later.'
  }
});

/**
 * CONVERSATION MEMORY (OPTIONAL)
 */
const Conversation = require('../models/Conversation');

const saveConversation = async (userId, message, response) => {
  try {
    let conversation = await Conversation.findOne({ userId });
    if (!conversation) {
      conversation = new Conversation({ userId, messages: [] });
    }
    
    conversation.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });
    
    conversation.messages.push({
      role: 'assistant',
      content: response,
      timestamp: new Date()
    });
    
    // Keep only last 20 messages to prevent memory bloat
    if (conversation.messages.length > 20) {
      conversation.messages = conversation.messages.slice(-20);
    }
    
    await conversation.save();
  } catch (error) {
    console.error('Error saving conversation:', error);
  }
};

/**
 * HEALTH CHECK ENDPOINT
 */
exports.health = async (req, res) => {
  try {
    // Test AI service availability
    const testResponse = await generateOpenAIResponse('Hello', 'Test user');
    
    res.json({
      success: true,
      status: 'Chatbot service is running',
      timestamp: new Date().toISOString(),
      features: [
        'Intelligent responses',
        'User context awareness',
        'Learning guidance',
        'Career advice',
        'Technical support'
      ],
      aiService: 'OpenAI GPT-3.5-turbo'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'Chatbot service unavailable',
      error: error.message
    });
  }
};

module.exports = {
  chat: exports.chat,
  health: exports.health,
  chatbotRateLimit
};
