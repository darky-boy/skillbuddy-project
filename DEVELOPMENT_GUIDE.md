# SkillBuddy Development Guide

## 🚀 Quick Start for New Developers

This guide will help new developers understand the codebase structure, set up the development environment, and contribute effectively to the SkillBuddy project.

## 📋 Prerequisites

Before starting development, ensure you have:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (local or cloud) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)
- **VS Code** (recommended) - [Download here](https://code.visualstudio.com/)

## 🏗️ Project Architecture

### Frontend (React + TypeScript)
```
skillbuddy-spark-hub-main-Frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Shadcn/ui components
│   │   └── layout/         # Layout components
│   ├── contexts/           # React contexts
│   │   └── UserContext.tsx # User management
│   ├── pages/              # Page components
│   │   ├── Chatbot.tsx     # AI chatbot interface
│   │   ├── Discover.tsx    # Learning modules
│   │   ├── Profile.tsx     # User profile
│   │   └── ...
│   ├── services/           # API service layer
│   │   └── api.ts          # Centralized API calls
│   └── utils/              # Utility functions
├── public/                 # Static assets
└── package.json
```

### Backend (Node.js + Express)
```
skillbuddy-spark-hub-main-Backend/
├── controllers/            # Route controllers
│   ├── moduleController.js
│   ├── userController.js
│   └── ...
├── models/                 # Database models
│   ├── Module.js
│   ├── User.js
│   └── ...
├── routes/                 # API routes
│   ├── index.js           # Main router
│   ├── modules.js
│   └── ...
├── scripts/               # Database seeding
│   └── seed.js
├── app.js                 # Express configuration
├── server.js              # Server entry point
└── package.json
```

## 🛠️ Development Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd skillbuddy-spark-hub-main

# Install frontend dependencies
cd skillbuddy-spark-hub-main-Frontend
npm install

# Install backend dependencies
cd ../skillbuddy-spark-hub-main-Backend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the backend directory:

```bash
# Backend/.env
MONGODB_URI=mongodb://localhost:27017/skillbuddy
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:8080
```

### 3. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd skillbuddy-spark-hub-main-Backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd skillbuddy-spark-hub-main-Frontend
npm run dev
```

### 4. Seed Database (Optional)
```bash
cd skillbuddy-spark-hub-main-Backend
npm run seed
```

## 📚 Code Structure Explained

### Frontend Architecture

#### Component Structure
```typescript
// Example: Profile.tsx
const Profile = () => {
  // 1. State management
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // 2. Effects for data loading
  useEffect(() => {
    loadUserProfile();
  }, [userId]);
  
  // 3. Event handlers
  const handleSaveProfile = async () => {
    // API call logic
  };
  
  // 4. Render
  return (
    <div>
      {/* JSX content */}
    </div>
  );
};
```

#### API Service Pattern
```typescript
// services/api.ts
export const getUserProfile = async (userId: string): Promise<User> => {
  try {
    const response = await httpClient.get<{success: boolean, data: User}>(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching user profile for ${userId}:`, error);
    throw error;
  }
};
```

### Backend Architecture

#### Controller Pattern
```javascript
// controllers/userController.js
const getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findOne({ userId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
```

#### Model Definition
```javascript
// models/User.js
const userSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  // ... other fields
}, {
  timestamps: true
});
```

## 🔧 Development Workflow

### 1. Feature Development

**Adding a New Feature:**

1. **Backend First:**
   ```bash
   # Create model
   touch models/NewModel.js
   
   # Create controller
   touch controllers/newController.js
   
   # Create routes
   touch routes/newRoutes.js
   
   # Update main routes
   # Edit routes/index.js
   ```

2. **Frontend Integration:**
   ```bash
   # Create component
   touch src/pages/NewPage.tsx
   
   # Add API service
   # Edit src/services/api.ts
   
   # Add routing
   # Edit src/App.tsx
   ```

### 2. Code Quality Guidelines

#### TypeScript Best Practices
```typescript
// ✅ Good: Explicit typing
interface User {
  id: string;
  name: string;
  email: string;
}

const getUser = async (id: string): Promise<User> => {
  // Implementation
};

// ❌ Bad: Any types
const getUser = async (id: any): Promise<any> => {
  // Implementation
};
```

#### Error Handling
```typescript
// ✅ Good: Comprehensive error handling
try {
  const result = await apiCall();
  return result;
} catch (error) {
  console.error('API Error:', error);
  throw new Error('Failed to fetch data');
}

// ❌ Bad: Silent failures
const result = await apiCall(); // No error handling
```

#### Component Structure
```typescript
// ✅ Good: Clear component structure
const MyComponent = () => {
  // 1. Hooks and state
  const [state, setState] = useState();
  
  // 2. Effects
  useEffect(() => {
    // Effect logic
  }, []);
  
  // 3. Event handlers
  const handleClick = () => {
    // Handler logic
  };
  
  // 4. Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
};
```

### 3. Testing Strategy

#### Frontend Testing
```typescript
// Example test structure
describe('Profile Component', () => {
  it('should render user profile', () => {
    // Test implementation
  });
  
  it('should handle edit mode', () => {
    // Test implementation
  });
});
```

#### Backend Testing
```javascript
// Example API test
describe('User API', () => {
  it('should get user profile', async () => {
    const response = await request(app)
      .get('/api/users/test-user')
      .expect(200);
    
    expect(response.body.success).toBe(true);
  });
});
```

## 🐛 Common Issues and Solutions

### Port Conflicts
```bash
# Kill processes using ports
npx kill-port 5000  # Backend
npx kill-port 8080  # Frontend
```

### Database Connection Issues
```bash
# Check MongoDB status
mongod --version

# Start MongoDB
mongod

# Check connection
mongo
```

### Build Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors
```bash
# Check TypeScript configuration
npx tsc --noEmit

# Restart TypeScript server in VS Code
Ctrl+Shift+P -> "TypeScript: Restart TS Server"
```

## 📝 Code Documentation Standards

### Function Documentation
```typescript
/**
 * Get user profile by user ID
 * 
 * @param userId - The user's unique identifier
 * @returns Promise with user profile data
 * @throws {ApiError} When user is not found
 * 
 * @example
 * ```typescript
 * const user = await getUserProfile('user_123');
 * console.log(user.name);
 * ```
 */
export const getUserProfile = async (userId: string): Promise<User> => {
  // Implementation
};
```

### Component Documentation
```typescript
/**
 * PROFILE PAGE COMPONENT
 * 
 * This component displays the user's profile information and allows editing.
 * It integrates with the backend API to fetch and update user data.
 * 
 * Features:
 * - Display user profile information
 * - Edit profile details
 * - Upload profile picture
 * - Save changes to backend
 * 
 * @component
 * @example
 * ```tsx
 * <Profile />
 * ```
 */
const Profile = () => {
  // Implementation
};
```

## 🚀 Deployment Guidelines

### Environment Variables
```bash
# Production environment
NODE_ENV=production
MONGODB_URI=mongodb://production-url
PORT=5000
FRONTEND_URL=https://your-domain.com
```

### Build Process
```bash
# Frontend build
cd skillbuddy-spark-hub-main-Frontend
npm run build

# Backend (no build needed for Node.js)
cd skillbuddy-spark-hub-main-Backend
npm start
```

## 🤝 Contributing Guidelines

### Pull Request Process
1. Create feature branch
2. Make changes with proper documentation
3. Test thoroughly
4. Submit pull request with description

### Code Review Checklist
- [ ] Code follows project conventions
- [ ] Proper error handling
- [ ] TypeScript types are correct
- [ ] Documentation is updated
- [ ] No console.log statements in production code
- [ ] Tests pass (when applicable)

## 📞 Getting Help

### Resources
- **React Documentation**: https://react.dev/
- **TypeScript Handbook**: https://www.typescriptlang.org/docs/
- **Express.js Guide**: https://expressjs.com/
- **MongoDB Documentation**: https://docs.mongodb.com/

### Team Communication
- Create issues for bugs and feature requests
- Use pull requests for code reviews
- Ask questions in team channels

---

**Happy Coding! 🚀**
