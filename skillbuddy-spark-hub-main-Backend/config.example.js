// Example configuration file
// Copy this to config.js and update with your values

module.exports = {
  // Database configuration
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/skillbuddy',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },

  // Server configuration
  server: {
    port: process.env.PORT || 5000,
    host: process.env.HOST || 'localhost'
  },

  // CORS configuration
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  },

  // Application settings
  app: {
    name: 'SkillBuddy API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  }
};

