# SkillBuddy - AI-Powered Learning Platform

A comprehensive learning platform that combines AI assistance, interactive modules, CTF challenges, and job opportunities to help users master new skills.

## 🚀 Features

### 🤖 AI Chatbot
- Intelligent learning assistant
- Context-aware responses based on user progress
- Personalized learning recommendations

### 📚 Learning Modules
- Interactive lessons with detailed content
- Progress tracking and completion status
- Quiz questions with explanations
- Multiple difficulty levels

### 🏆 CTF Challenges
- Capture the Flag cybersecurity challenges
- Real-world security scenarios
- Point-based scoring system
- Leaderboards and achievements

### 💼 Job Opportunities
- Curated job listings and internships
- Application tracking
- Skill-based recommendations
- Career path guidance

### 👤 User Profiles
- Editable profile information
- Progress statistics and achievements
- Learning streaks and milestones
- Custom profile pictures

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first styling
- **Shadcn/ui** - Beautiful component library
- **React Router** - Client-side routing
- **TanStack Query** - Data fetching and caching

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
skillbuddy-spark-hub-main/
├── skillbuddy-spark-hub-main-Frontend/     # React frontend
│   ├── src/
│   │   ├── components/                     # Reusable UI components
│   │   ├── contexts/                       # React contexts
│   │   ├── pages/                          # Page components
│   │   ├── services/                       # API service layer
│   │   └── utils/                          # Utility functions
│   ├── public/                             # Static assets
│   └── package.json
├── skillbuddy-spark-hub-main-Backend/      # Node.js backend
│   ├── controllers/                        # Route controllers
│   ├── models/                             # Database models
│   ├── routes/                             # API routes
│   ├── scripts/                            # Database seeding
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd skillbuddy-spark-hub-main
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd skillbuddy-spark-hub-main-Frontend
   npm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd ../skillbuddy-spark-hub-main-Backend
   npm install
   ```

4. **Set up Environment Variables**
   ```bash
   # Backend (.env file)
   MONGODB_URI=mongodb://localhost:27017/skillbuddy
   NODE_ENV=development
   PORT=5000
   FRONTEND_URL=http://localhost:8080
   ```

5. **Start the Development Servers**

   **Backend (Terminal 1):**
   ```bash
   cd skillbuddy-spark-hub-main-Backend
   npm run dev
   ```

   **Frontend (Terminal 2):**
   ```bash
   cd skillbuddy-spark-hub-main-Frontend
   npm run dev
   ```

6. **Seed the Database (Optional)**
   ```bash
   cd skillbuddy-spark-hub-main-Backend
   npm run seed
   ```

## 🌐 Access the Application

- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## 📚 API Documentation

### Core Endpoints

#### Health Check
```
GET /api/health
```

#### Modules
```
GET /api/modules              # Get all modules
GET /api/modules/:id          # Get specific module
POST /api/modules/:id/start   # Start a module
```

#### Users
```
GET /api/users/:userId        # Get user profile
POST /api/users               # Create/update user
PUT /api/users/:userId        # Update user profile
```

#### Progress
```
GET /api/progress/:userId     # Get user progress
POST /api/progress            # Update progress
```

#### Chatbot
```
POST /api/chatbot/chat        # Send message to AI
```

## 🎯 Key Features Explained

### User Management
- **Automatic User Creation**: Users are created automatically on first visit
- **Profile Management**: Editable profiles with avatar upload
- **Progress Tracking**: Comprehensive learning progress tracking

### Learning System
- **Interactive Modules**: Detailed lessons with rich content
- **Progress Persistence**: All progress saved to database
- **Achievement System**: Badges and milestones for motivation

### AI Integration
- **Context-Aware Responses**: AI considers user's learning progress
- **Personalized Recommendations**: Tailored learning suggestions
- **Intelligent Assistance**: Help with specific topics and questions

## 🔧 Development Guidelines

### Code Structure
- **Frontend**: Component-based architecture with TypeScript
- **Backend**: MVC pattern with Express.js
- **Database**: MongoDB with Mongoose ODM
- **API**: RESTful API design with consistent response format

### Best Practices
- **Error Handling**: Comprehensive error handling throughout
- **Type Safety**: TypeScript for type-safe development
- **Code Documentation**: Extensive comments and documentation
- **Responsive Design**: Mobile-first approach
- **Performance**: Optimized queries and caching

### Adding New Features
1. **Backend**: Create model → controller → route
2. **Frontend**: Create component → add to routing
3. **API Integration**: Update service layer
4. **Testing**: Test all functionality

## 🐛 Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Kill processes using ports 5000 or 8080
npx kill-port 5000
npx kill-port 8080
```

**Database Connection Issues**
- Ensure MongoDB is running
- Check connection string in .env file
- Verify network connectivity

**Frontend Build Issues**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

---

**Built with ❤️ for the learning community**
