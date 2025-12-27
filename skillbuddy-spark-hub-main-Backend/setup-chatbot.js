#!/usr/bin/env node

/**
 * CHATBOT SETUP SCRIPT
 * 
 * This script helps developers quickly set up a working chatbot
 * by installing dependencies and configuring the environment.
 * 
 * Usage: node setup-chatbot.js [provider]
 * Providers: openai, gemini, claude
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

const log = (message, color = 'reset') => {
  console.log(`${colors[color]}${message}${colors.reset}`);
};

const main = () => {
  log('🤖 SkillBuddy Chatbot Setup Script', 'cyan');
  log('=====================================', 'cyan');
  
  const provider = process.argv[2] || 'openai';
  
  if (!['openai', 'gemini', 'claude'].includes(provider)) {
    log('❌ Invalid provider. Use: openai, gemini, or claude', 'red');
    process.exit(1);
  }
  
  log(`\n📦 Setting up ${provider.toUpperCase()} integration...`, 'yellow');
  
  try {
    // Step 1: Install required packages
    log('\n1️⃣ Installing required packages...', 'blue');
    
    const packages = {
      openai: ['openai'],
      gemini: ['@google/generative-ai'],
      claude: ['@anthropic-ai/sdk']
    };
    
    const packageToInstall = packages[provider];
    if (packageToInstall) {
      execSync(`npm install ${packageToInstall.join(' ')}`, { stdio: 'inherit' });
      log('✅ Package installed successfully', 'green');
    }
    
    // Step 2: Create environment configuration
    log('\n2️⃣ Setting up environment variables...', 'blue');
    
    const envContent = getEnvContent(provider);
    const envPath = path.join(__dirname, '.env');
    
    if (fs.existsSync(envPath)) {
      // Append to existing .env file
      const existingContent = fs.readFileSync(envPath, 'utf8');
      if (!existingContent.includes('CHATBOT_')) {
        fs.appendFileSync(envPath, '\n' + envContent);
        log('✅ Environment variables added to .env', 'green');
      } else {
        log('⚠️  Chatbot environment variables already exist', 'yellow');
      }
    } else {
      // Create new .env file
      fs.writeFileSync(envPath, envContent);
      log('✅ .env file created with chatbot configuration', 'green');
    }
    
    // Step 3: Create backup of current controller
    log('\n3️⃣ Creating backup of current controller...', 'blue');
    
    const controllerPath = path.join(__dirname, 'controllers', 'chatbotController.js');
    const backupPath = path.join(__dirname, 'controllers', 'chatbotController.backup.js');
    
    if (fs.existsSync(controllerPath)) {
      fs.copyFileSync(controllerPath, backupPath);
      log('✅ Backup created: chatbotController.backup.js', 'green');
    }
    
    // Step 4: Generate new controller
    log('\n4️⃣ Generating new chatbot controller...', 'blue');
    
    const newController = generateController(provider);
    fs.writeFileSync(controllerPath, newController);
    log('✅ New chatbot controller generated', 'green');
    
    // Step 5: Create Conversation model (optional)
    log('\n5️⃣ Creating Conversation model for memory...', 'blue');
    
    const conversationModel = generateConversationModel();
    const modelPath = path.join(__dirname, 'models', 'Conversation.js');
    
    if (!fs.existsSync(modelPath)) {
      fs.writeFileSync(modelPath, conversationModel);
      log('✅ Conversation model created', 'green');
    } else {
      log('⚠️  Conversation model already exists', 'yellow');
    }
    
    // Step 6: Update routes with rate limiting
    log('\n6️⃣ Updating routes with rate limiting...', 'blue');
    
    updateRoutes();
    log('✅ Routes updated with rate limiting', 'green');
    
    // Step 7: Final instructions
    log('\n🎉 Setup Complete!', 'green');
    log('==================', 'green');
    log('\n📋 Next Steps:', 'yellow');
    log('1. Get your API key from the provider:', 'blue');
    log(`   - OpenAI: https://platform.openai.com/api-keys`, 'blue');
    log(`   - Gemini: https://makersuite.google.com/app/apikey`, 'blue');
    log(`   - Claude: https://console.anthropic.com/`, 'blue');
    log('\n2. Add your API key to the .env file:', 'blue');
    log(`   ${getEnvKeyName(provider)}=your-api-key-here`, 'blue');
    log('\n3. Restart your backend server:', 'blue');
    log('   npm run dev', 'blue');
    log('\n4. Test the chatbot:', 'blue');
    log('   curl -X POST http://localhost:5000/api/chatbot/chat \\', 'blue');
    log('     -H "Content-Type: application/json" \\', 'blue');
    log('     -d \'{"message": "Hello, how can I learn React?"}\'', 'blue');
    
    log('\n🚀 Your chatbot is ready to go!', 'green');
    
  } catch (error) {
    log(`❌ Setup failed: ${error.message}`, 'red');
    process.exit(1);
  }
};

const getEnvContent = (provider) => {
  const envVars = {
    openai: `
# OpenAI Configuration
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-3.5-turbo
CHATBOT_MAX_TOKENS=300
CHATBOT_TEMPERATURE=0.7`,
    
    gemini: `
# Google Gemini Configuration
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-pro
CHATBOT_MAX_TOKENS=300
CHATBOT_TEMPERATURE=0.7`,
    
    claude: `
# Anthropic Claude Configuration
ANTHROPIC_API_KEY=your-claude-api-key-here
CLAUDE_MODEL=claude-3-sonnet-20240229
CHATBOT_MAX_TOKENS=500
CHATBOT_TEMPERATURE=0.7`
  };
  
  return envVars[provider];
};

const getEnvKeyName = (provider) => {
  const keyNames = {
    openai: 'OPENAI_API_KEY',
    gemini: 'GEMINI_API_KEY',
    claude: 'ANTHROPIC_API_KEY'
  };
  
  return keyNames[provider];
};

const generateController = (provider) => {
  const controllers = {
    openai: `/**
 * CHATBOT CONTROLLER - chatbotController.js
 * 
 * OpenAI Integration for SkillBuddy Chatbot
 * Generated by setup-chatbot.js
 */

const { OpenAI } = require('openai');
const mongoose = require('mongoose');

// Import models
const Progress = require('../models/Progress');
const Module = require('../models/Module');
const User = require('../models/User');

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

exports.chat = async (req, res) => {
  try {
    const { message, userId = "demo-user" } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    const userContext = await getUserLearningContext(userId);
    const aiResponse = await generateOpenAIResponse(message, userContext);
    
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

const generateOpenAIResponse = async (message, userContext) => {
  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
    messages: [
      { 
        role: 'system', 
        content: \`You are SkillBuddy, an AI learning assistant. User Context: \${userContext}\` 
      },
      { role: 'user', content: message }
    ],
    max_tokens: parseInt(process.env.CHATBOT_MAX_TOKENS) || 300,
    temperature: parseFloat(process.env.CHATBOT_TEMPERATURE) || 0.7,
  });

  return completion.choices[0].message.content;
};

const getUserLearningContext = async (userId) => {
  try {
    const [user, progress] = await Promise.all([
      User.findOne({ userId }),
      Progress.find({ userId }).limit(5)
    ]);

    let context = \`User: \${user?.name || 'Anonymous'}\n\`;
    
    if (user?.stats) {
      context += \`Level: \${user.level}, Modules: \${user.stats.modulesCompleted}, Streak: \${user.stats.currentStreak}\`;
    }

    return context;
  } catch (error) {
    return 'User context unavailable';
  }
};

exports.health = async (req, res) => {
  res.json({
    success: true,
    status: 'Chatbot service is running',
    provider: 'OpenAI',
    timestamp: new Date().toISOString()
  });
};`,
    
    gemini: `/**
 * CHATBOT CONTROLLER - chatbotController.js
 * 
 * Google Gemini Integration for SkillBuddy Chatbot
 * Generated by setup-chatbot.js
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const mongoose = require('mongoose');

// Import models
const Progress = require('../models/Progress');
const Module = require('../models/Module');
const User = require('../models/User');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.chat = async (req, res) => {
  try {
    const { message, userId = "demo-user" } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    const userContext = await getUserLearningContext(userId);
    const aiResponse = await generateGeminiResponse(message, userContext);
    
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

const generateGeminiResponse = async (message, userContext) => {
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });
  
  const prompt = \`You are SkillBuddy, an AI learning assistant. 
  User Context: \${userContext}
  User Message: \${message}
  
  Provide helpful, encouraging guidance for their learning journey.\`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
};

const getUserLearningContext = async (userId) => {
  try {
    const [user, progress] = await Promise.all([
      User.findOne({ userId }),
      Progress.find({ userId }).limit(5)
    ]);

    let context = \`User: \${user?.name || 'Anonymous'}\n\`;
    
    if (user?.stats) {
      context += \`Level: \${user.level}, Modules: \${user.stats.modulesCompleted}, Streak: \${user.stats.currentStreak}\`;
    }

    return context;
  } catch (error) {
    return 'User context unavailable';
  }
};

exports.health = async (req, res) => {
  res.json({
    success: true,
    status: 'Chatbot service is running',
    provider: 'Google Gemini',
    timestamp: new Date().toISOString()
  });
};`,
    
    claude: `/**
 * CHATBOT CONTROLLER - chatbotController.js
 * 
 * Anthropic Claude Integration for SkillBuddy Chatbot
 * Generated by setup-chatbot.js
 */

const Anthropic = require('@anthropic-ai/sdk');
const mongoose = require('mongoose');

// Import models
const Progress = require('../models/Progress');
const Module = require('../models/Module');
const User = require('../models/User');

// Initialize Claude
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

exports.chat = async (req, res) => {
  try {
    const { message, userId = "demo-user" } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    const userContext = await getUserLearningContext(userId);
    const aiResponse = await generateClaudeResponse(message, userContext);
    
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

const generateClaudeResponse = async (message, userContext) => {
  const response = await anthropic.messages.create({
    model: process.env.CLAUDE_MODEL || "claude-3-sonnet-20240229",
    max_tokens: parseInt(process.env.CHATBOT_MAX_TOKENS) || 500,
    system: \`You are SkillBuddy, an AI learning assistant. User Context: \${userContext}\`,
    messages: [
      { role: "user", content: message }
    ]
  });

  return response.content[0].text;
};

const getUserLearningContext = async (userId) => {
  try {
    const [user, progress] = await Promise.all([
      User.findOne({ userId }),
      Progress.find({ userId }).limit(5)
    ]);

    let context = \`User: \${user?.name || 'Anonymous'}\n\`;
    
    if (user?.stats) {
      context += \`Level: \${user.level}, Modules: \${user.stats.modulesCompleted}, Streak: \${user.stats.currentStreak}\`;
    }

    return context;
  } catch (error) {
    return 'User context unavailable';
  }
};

exports.health = async (req, res) => {
  res.json({
    success: true,
    status: 'Chatbot service is running',
    provider: 'Anthropic Claude',
    timestamp: new Date().toISOString()
  });
};`
  };
  
  return controllers[provider];
};

const generateConversationModel = () => {
  return `/**
 * CONVERSATION MODEL
 * 
 * Stores conversation history for chatbot memory
 */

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

// Index for better performance
conversationSchema.index({ userId: 1, 'messages.timestamp': -1 });

module.exports = mongoose.model('Conversation', conversationSchema);`;
};

const updateRoutes = () => {
  const routesPath = path.join(__dirname, 'routes', 'chatbot.js');
  
  if (fs.existsSync(routesPath)) {
    const routesContent = fs.readFileSync(routesPath, 'utf8');
    
    if (!routesContent.includes('rateLimit')) {
      const updatedContent = routesContent.replace(
        'router.post(\'/chat\', chatbotController.chat);',
        `const rateLimit = require('express-rate-limit');

const chatbotRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests, please try again later.'
  }
});

router.post('/chat', chatbotRateLimit, chatbotController.chat);`
      );
      
      fs.writeFileSync(routesPath, updatedContent);
    }
  }
};

// Run the setup
if (require.main === module) {
  main();
}

module.exports = { main };
