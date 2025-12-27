# SkillBuddy API Documentation

## Overview

The SkillBuddy API provides endpoints for managing learning modules, user profiles, progress tracking, CTF challenges, job opportunities, and AI chatbot functionality.

## Base URL
```
http://localhost:5000/api
```

## Authentication
Currently, the API uses a simple user ID system. In production, implement proper JWT authentication.

## Response Format

All API responses follow this format:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

## Endpoints

### Health Check

#### GET /health
Returns the current status of the API server.

**Response:**
```json
{
  "success": true,
  "message": "SkillBuddy API is running!",
  "timestamp": "2025-09-29T08:00:00.000Z",
  "version": "1.0.0",
  "uptime": 3600,
  "environment": "development"
}
```

### User Management

#### GET /users/:userId
Get user profile by user ID.

**Parameters:**
- `userId` (string): The user's unique identifier

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "userId": "user_123",
    "name": "John Doe",
    "email": "john@example.com",
    "bio": "Learning enthusiast",
    "location": "San Francisco, CA",
    "avatar": "base64_image_data",
    "level": 3,
    "xp": 2450,
    "nextLevelXp": 3000,
    "stats": {
      "modulesCompleted": 12,
      "totalHours": 45,
      "ctfChallenges": 8,
      "jobsApplied": 5,
      "currentStreak": 7,
      "longestStreak": 15
    },
    "preferences": {
      "theme": "dark",
      "notifications": {
        "email": true,
        "push": true
      }
    },
    "joinDate": "2025-01-01T00:00:00.000Z",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

#### POST /users
Create or update user profile.

**Request Body:**
```json
{
  "userId": "user_123",
  "name": "John Doe",
  "email": "john@example.com",
  "bio": "Learning enthusiast",
  "location": "San Francisco, CA",
  "avatar": "base64_image_data"
}
```

#### PUT /users/:userId
Update user profile.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "bio": "Updated bio",
  "location": "New York, NY",
  "avatar": "base64_image_data"
}
```

#### PUT /users/:userId/stats
Update user statistics.

**Request Body:**
```json
{
  "modulesCompleted": 15,
  "totalHours": 50,
  "ctfChallenges": 10,
  "jobsApplied": 7,
  "currentStreak": 10,
  "longestStreak": 20
}
```

#### POST /users/:userId/xp
Add experience points to user.

**Request Body:**
```json
{
  "amount": 100
}
```

### Learning Modules

#### GET /modules
Get all available learning modules.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "module_id",
      "title": "Web Development Fundamentals",
      "description": "Master the core technologies of web development",
      "category": "Web Development",
      "difficulty": "Beginner",
      "estimatedTime": 120,
      "isPublished": true,
      "lessons": [
        {
          "title": "Introduction to Web Development",
          "content": "Detailed lesson content...",
          "order": 1
        }
      ],
      "questions": [
        {
          "question": "What does HTML stand for?",
          "options": ["HyperText Markup Language", "High Tech Modern Language"],
          "correctAnswer": "HyperText Markup Language",
          "explanation": "HTML stands for HyperText Markup Language"
        }
      ]
    }
  ]
}
```

#### GET /modules/:id
Get a specific module by ID.

#### POST /modules/:id/start
Start a module for a user.

**Request Body:**
```json
{
  "userId": "user_123"
}
```

### Progress Tracking

#### GET /progress/:userId
Get user's learning progress.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "progress_id",
      "userId": "user_123",
      "type": "module",
      "contentId": "module_id",
      "contentType": "Module",
      "completedItems": [
        {
          "itemId": 0,
          "completedAt": "2025-01-01T00:00:00.000Z",
          "answers": [
            {
              "questionId": "q1",
              "answer": "HyperText Markup Language",
              "isCorrect": true,
              "submittedAt": "2025-01-01T00:00:00.000Z"
            }
          ]
        }
      ],
      "currentItem": 1,
      "isCompleted": false,
      "startedAt": "2025-01-01T00:00:00.000Z",
      "score": 85
    }
  ]
}
```

#### POST /progress
Update user progress.

**Request Body:**
```json
{
  "userId": "user_123",
  "type": "module",
  "contentId": "module_id",
  "contentType": "Module",
  "completedItems": [
    {
      "itemId": 0,
      "answers": [
        {
          "questionId": "q1",
          "answer": "HyperText Markup Language",
          "isCorrect": true
        }
      ]
    }
  ],
  "currentItem": 1,
  "score": 85
}
```

### CTF Challenges

#### GET /ctfs
Get all available CTF challenges.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "ctf_id",
      "title": "Web Security Challenge",
      "description": "Test your web security knowledge",
      "category": "Web Security",
      "difficulty": "Intermediate",
      "points": 100,
      "isActive": true,
      "startDate": "2025-01-01T00:00:00.000Z",
      "endDate": "2025-12-31T23:59:59.000Z",
      "tasks": [
        {
          "title": "SQL Injection",
          "description": "Find the SQL injection vulnerability",
          "points": 50,
          "flag": "FLAG{example_flag}"
        }
      ]
    }
  ]
}
```

### Job Opportunities

#### GET /jobs
Get all available job opportunities.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "job_id",
      "title": "Frontend Developer",
      "company": "TechCorp Inc.",
      "location": "San Francisco, CA",
      "type": "Full-time",
      "description": "We're looking for a skilled frontend developer...",
      "requirements": ["React", "TypeScript", "CSS"],
      "salary": "$80,000 - $120,000",
      "isActive": true,
      "postedDate": "2025-01-01T00:00:00.000Z",
      "applicationDeadline": "2025-12-31T23:59:59.000Z"
    }
  ]
}
```

### AI Chatbot

#### POST /chatbot/chat
Send a message to the AI chatbot.

**Request Body:**
```json
{
  "message": "How do I learn React?",
  "userId": "user_123"
}
```

**Response:**
```json
{
  "success": true,
  "response": "React is a JavaScript library for building user interfaces. Here's how to get started...",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 400 | Bad Request |
| 404 | Not Found |
| 500 | Internal Server Error |

## Rate Limiting

Currently, no rate limiting is implemented. In production, implement rate limiting to prevent abuse.

## CORS

The API is configured to accept requests from:
- `http://localhost:8080` (Frontend dev server)
- `http://localhost:3000` (Alternative frontend port)

## Database Models

### User Model
```javascript
{
  userId: String,
  name: String,
  email: String,
  bio: String,
  location: String,
  avatar: String,
  level: Number,
  xp: Number,
  nextLevelXp: Number,
  stats: {
    modulesCompleted: Number,
    totalHours: Number,
    ctfChallenges: Number,
    jobsApplied: Number,
    currentStreak: Number,
    longestStreak: Number
  },
  preferences: {
    theme: String,
    notifications: {
      email: Boolean,
      push: Boolean
    }
  }
}
```

### Module Model
```javascript
{
  title: String,
  description: String,
  category: String,
  difficulty: String,
  estimatedTime: Number,
  isPublished: Boolean,
  lessons: [{
    title: String,
    content: String,
    order: Number
  }],
  questions: [{
    question: String,
    options: [String],
    correctAnswer: String,
    explanation: String
  }]
}
```

### Progress Model
```javascript
{
  userId: String,
  type: String, // 'module', 'ctf', 'job'
  contentId: ObjectId,
  contentType: String, // 'Module', 'CTF', 'Job'
  completedItems: [{
    itemId: Number,
    completedAt: Date,
    answers: [{
      questionId: String,
      answer: String,
      isCorrect: Boolean,
      submittedAt: Date
    }]
  }],
  currentItem: Number,
  isCompleted: Boolean,
  startedAt: Date,
  completedAt: Date,
  score: Number
}
```

## Development Notes

- All timestamps are in ISO 8601 format
- User IDs are generated automatically
- Progress is tracked per user per content item
- Images are stored as base64 strings
- The API supports both development and production environments
