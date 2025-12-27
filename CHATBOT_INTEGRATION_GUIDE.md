# SkillBuddy Chatbot Integration Guide

## 🤖 Overview

This guide explains how to integrate a working AI chatbot into the SkillBuddy application. The current implementation has a placeholder chatbot that needs to be connected to a real AI service.

## 📋 Current Implementation Status

### ✅ What's Already Built
- **Frontend Interface**: Complete chatbot UI with message history
- **Backend API**: Chatbot endpoints and controllers
- **User Context**: System to track user learning progress
- **Error Handling**: Fallback responses when AI is unavailable

### ❌ What's Missing
- **Real AI Integration**: Currently uses placeholder responses
- **API Keys**: No actual AI service connected
- **Rate Limiting**: No protection against API abuse
- **Context Management**: Limited user context utilization

## 🚀 Integration Options

### Option 1: OpenAI Integration (Recommended)

#### 1.1 Setup OpenAI API

**Step 1: Get OpenAI API Key**
```bash
# Visit OpenAI website
https://platform.openai.com/api-keys

# Create a new API key
# Copy the key (starts with sk-)
```

**Step 2: Install OpenAI Package**
```bash
cd skillbuddy-spark-hub-main-Backend
npm install openai
```

**Step 3: Update Environment Variables**
```bash
# Add to .env file
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-3.5-turbo
```

**Step 4: Update Chatbot Controller**
```javascript
// controllers/chatbotController.js
const { OpenAI } = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Generate AI response using OpenAI
 */
const generateAIResponse = async (message, userContext) => {
  try {
    const systemPrompt = `You are SkillBuddy, an AI learning assistant for the SkillBuddy platform. 
    You help users with:
    - Learning guidance and skill recommendations
    - Career advice and job opportunities
    - Technical questions and coding help
    - Progress tracking and motivation
    
    User Context: ${userContext}
    
    Be helpful, encouraging, and specific to their learning journey.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('Failed to generate AI response');
  }
};

// Update the chat function
exports.chat = async (req, res) => {
  try {
    const { message, userId = "demo-user" } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    // Get user context
    const userContext = await getUserLearningContext(userId);
    
    // Generate AI response
    const aiResponse = await generateAIResponse(message, userContext);
    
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
```

### Option 2: Google Gemini Integration

#### 2.1 Setup Google Gemini

**Step 1: Get Gemini API Key**
```bash
# Visit Google AI Studio
https://makersuite.google.com/app/apikey

# Create a new API key
```

**Step 2: Install Gemini Package**
```bash
npm install @google/generative-ai
```

**Step 3: Update Environment Variables**
```bash
# Add to .env file
GEMINI_API_KEY=your-gemini-api-key-here
```

**Step 4: Update Chatbot Controller**
```javascript
// controllers/chatbotController.js
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateAIResponse = async (message, userContext) => {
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
    throw new Error('Failed to generate AI response');
  }
};
```

### Option 3: Anthropic Claude Integration

#### 3.1 Setup Claude API

**Step 1: Get Claude API Key**
```bash
# Visit Anthropic Console
https://console.anthropic.com/

# Create a new API key
```

**Step 2: Install Claude Package**
```bash
npm install @anthropic-ai/sdk
```

**Step 3: Update Environment Variables**
```bash
# Add to .env file
ANTHROPIC_API_KEY=your-claude-api-key-here
```

**Step 4: Update Chatbot Controller**
```javascript
// controllers/chatbotController.js
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const generateAIResponse = async (message, userContext) => {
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
    throw new Error('Failed to generate AI response');
  }
};
```

### Option 4: Custom AI Service Integration

#### 4.1 Using Hugging Face Transformers

**Step 1: Install Required Packages**
```bash
npm install axios
```

**Step 2: Update Chatbot Controller**
```javascript
// controllers/chatbotController.js
const axios = require('axios');

const generateAIResponse = async (message, userContext) => {
  try {
    const response = await axios.post(
      'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium',
      {
        inputs: message,
        parameters: {
          max_length: 200,
          temperature: 0.7
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data[0].generated_text;
  } catch (error) {
    console.error('Hugging Face API Error:', error);
    throw new Error('Failed to generate AI response');
  }
};
```

## 🔧 Advanced Features

### 1. Rate Limiting

**Add Rate Limiting Middleware**
```javascript
// middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');

const chatbotRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests, please try again later.'
  }
});

module.exports = { chatbotRateLimit };
```

**Apply to Chatbot Routes**
```javascript
// routes/chatbot.js
const { chatbotRateLimit } = require('../middleware/rateLimiter');

// Apply rate limiting to chat endpoint
router.post('/chat', chatbotRateLimit, chatbotController.chat);
```

### 2. Conversation Memory

**Add Conversation Storage**
```javascript
// models/Conversation.js
const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  messages: [{
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  context: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Conversation', conversationSchema);
```

**Update Chatbot Controller with Memory**
```javascript
// controllers/chatbotController.js
const Conversation = require('../models/Conversation');

exports.chat = async (req, res) => {
  try {
    const { message, userId = "demo-user" } = req.body;
    
    // Get or create conversation
    let conversation = await Conversation.findOne({ userId });
    if (!conversation) {
      conversation = new Conversation({ userId, messages: [] });
    }
    
    // Add user message to conversation
    conversation.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });
    
    // Generate AI response with conversation history
    const aiResponse = await generateAIResponseWithHistory(message, conversation.messages);
    
    // Add AI response to conversation
    conversation.messages.push({
      role: 'assistant',
      content: aiResponse,
      timestamp: new Date()
    });
    
    // Save conversation
    await conversation.save();
    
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
```

### 3. Enhanced User Context

**Improve User Context Function**
```javascript
// controllers/chatbotController.js
const getUserLearningContext = async (userId) => {
  try {
    const [user, progress, modules] = await Promise.all([
      User.findOne({ userId }),
      Progress.find({ userId }),
      Module.find({ isPublished: true })
    ]);

    let context = `User: ${user?.name || 'Anonymous'}\n`;
    
    if (user?.stats) {
      context += `Learning Stats:\n`;
      context += `- Modules Completed: ${user.stats.modulesCompleted}\n`;
      context += `- Total Hours: ${user.stats.totalHours}\n`;
      context += `- Current Level: ${user.level}\n`;
      context += `- Current Streak: ${user.stats.currentStreak} days\n`;
    }

    if (progress && progress.length > 0) {
      context += `\nRecent Progress:\n`;
      progress.slice(0, 5).forEach(p => {
        context += `- ${p.type}: ${p.isCompleted ? 'Completed' : 'In Progress'}\n`;
      });
    }

    return context;
  } catch (error) {
    console.error('Error getting user context:', error);
    return 'User context unavailable';
  }
};
```

## 🚀 Deployment Considerations

### 1. Environment Variables
```bash
# Production .env
NODE_ENV=production
OPENAI_API_KEY=sk-your-production-key
OPENAI_MODEL=gpt-3.5-turbo
CHATBOT_RATE_LIMIT=100
CHATBOT_MAX_TOKENS=500
```

### 2. Error Handling
```javascript
// Enhanced error handling
const handleAIError = (error) => {
  if (error.code === 'insufficient_quota') {
    return 'AI service quota exceeded. Please try again later.';
  } else if (error.code === 'rate_limit_exceeded') {
    return 'Too many requests. Please wait a moment before trying again.';
  } else {
    return 'I apologize, but I\'m having trouble processing your request. Please try again.';
  }
};
```

### 3. Monitoring and Logging
```javascript
// Add comprehensive logging
const logChatbotInteraction = (userId, message, response, duration) => {
  console.log(`🤖 Chatbot Interaction:
    User: ${userId}
    Message: ${message.substring(0, 100)}...
    Response: ${response.substring(0, 100)}...
    Duration: ${duration}ms
    Timestamp: ${new Date().toISOString()}
  `);
};
```

## 📊 Cost Optimization

### 1. Token Management
```javascript
// Optimize token usage
const optimizePrompt = (userContext, message) => {
  // Truncate context if too long
  const maxContextLength = 1000;
  const truncatedContext = userContext.length > maxContextLength 
    ? userContext.substring(0, maxContextLength) + '...'
    : userContext;
    
  return `Context: ${truncatedContext}\nMessage: ${message}`;
};
```

### 2. Caching Responses
```javascript
// Add response caching
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 300 }); // 5 minutes

const getCachedResponse = (message) => {
  return cache.get(message.toLowerCase());
};

const setCachedResponse = (message, response) => {
  cache.set(message.toLowerCase(), response);
};
```

## 🧪 Testing

### 1. Unit Tests
```javascript
// tests/chatbot.test.js
const request = require('supertest');
const app = require('../app');

describe('Chatbot API', () => {
  it('should respond to chat message', async () => {
    const response = await request(app)
      .post('/api/chatbot/chat')
      .send({
        message: 'Hello, how can I learn React?',
        userId: 'test-user'
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.response).toBeDefined();
  });
});
```

### 2. Integration Tests
```javascript
// Test with real AI service
describe('AI Integration', () => {
  it('should generate meaningful responses', async () => {
    const response = await generateAIResponse(
      'What skills should I learn for web development?',
      'User is a beginner in programming'
    );
    
    expect(response).toContain('web development');
    expect(response.length).toBeGreaterThan(50);
  });
});
```

## 🔒 Security Considerations

### 1. Input Sanitization
```javascript
// Sanitize user input
const sanitizeInput = (input) => {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .trim()
    .substring(0, 1000); // Limit length
};
```

### 2. API Key Protection
```javascript
// Secure API key handling
const getAIResponse = async (message, context) => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('AI service not configured');
  }
  
  // Validate API key format
  if (!process.env.OPENAI_API_KEY.startsWith('sk-')) {
    throw new Error('Invalid API key format');
  }
  
  // Continue with AI call...
};
```

## 📈 Performance Optimization

### 1. Response Streaming
```javascript
// Stream responses for better UX
const streamResponse = async (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/plain',
    'Transfer-Encoding': 'chunked'
  });
  
  // Stream AI response chunks
  const stream = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: messages,
    stream: true
  });
  
  for await (const chunk of stream) {
    res.write(chunk.choices[0]?.delta?.content || '');
  }
  
  res.end();
};
```

### 2. Background Processing
```javascript
// Process AI requests in background
const processAIRequest = async (message, userId) => {
  // Add to queue for processing
  await aiQueue.add('process-message', {
    message,
    userId,
    timestamp: new Date()
  });
};
```

## 🎯 Implementation Checklist

### Phase 1: Basic Integration
- [ ] Choose AI provider (OpenAI recommended)
- [ ] Set up API keys and environment variables
- [ ] Update chatbot controller with real AI calls
- [ ] Test basic functionality
- [ ] Add error handling

### Phase 2: Enhanced Features
- [ ] Implement conversation memory
- [ ] Add rate limiting
- [ ] Improve user context
- [ ] Add response caching
- [ ] Implement monitoring

### Phase 3: Production Ready
- [ ] Add comprehensive logging
- [ ] Implement security measures
- [ ] Add performance monitoring
- [ ] Set up cost tracking
- [ ] Deploy with proper configuration

## 🚀 Quick Start Implementation

**For immediate implementation with OpenAI:**

1. **Get OpenAI API Key**
2. **Install package**: `npm install openai`
3. **Add to .env**: `OPENAI_API_KEY=sk-your-key`
4. **Update controller** with the OpenAI code above
5. **Test the integration**

The chatbot will now provide real AI responses instead of placeholder text!

---

**Need help?** Check the troubleshooting section or create an issue in the repository.
