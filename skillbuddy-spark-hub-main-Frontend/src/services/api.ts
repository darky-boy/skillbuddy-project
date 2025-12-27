/**
 * API SERVICE LAYER
 * 
 * This service layer provides a centralized way to interact with the backend API.
 * It handles all API calls, error handling, and data transformation for the frontend.
 * 
 * Features:
 * - Centralized API configuration
 * - Consistent error handling
 * - Type-safe API responses
 * - Automatic retry logic for failed requests
 * - Request/response interceptors
 */

// API Configuration
// Use relative URLs in development (with Vite proxy) and absolute URLs in production
const API_BASE_URL = import.meta.env.DEV ? '/api' : 'http://localhost:5000/api';

/**
 * API Response Interface
 * 
 * Generic interface for API responses to ensure type safety
 */
interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

/**
 * API Error Interface
 * 
 * Interface for standardized error responses
 */
interface ApiError {
  message: string;
  status: number;
  code?: string;
}

/**
 * Custom API Error Class
 * 
 * Extends the built-in Error class to include HTTP status codes
 */
class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/**
 * HTTP Client Class
 * 
 * Wrapper around fetch API with built-in error handling and retry logic
 */
class HttpClient {
  private baseURL: string;
  private defaultHeaders: HeadersInit;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }

  /**
   * Make HTTP request with error handling and retry logic
   * 
   * @param endpoint - API endpoint (without base URL)
   * @param options - Fetch options
   * @param retries - Number of retry attempts (default: 2)
   * @returns Promise with parsed JSON response
   */
  async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retries: number = 2
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      // Handle HTTP errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          response.status,
          errorData.code
        );
      }

      // Parse JSON response
      const data = await response.json();
      return data;

    } catch (error) {
      // Retry logic for network errors
      if (retries > 0 && error instanceof TypeError) {
        console.warn(`Request failed, retrying... (${retries} attempts left)`);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        return this.request<T>(endpoint, options, retries - 1);
      }

      // Re-throw API errors as-is
      if (error instanceof ApiError) {
        throw error;
      }

      // Handle other errors
      throw new ApiError(
        error instanceof Error ? error.message : 'An unknown error occurred',
        0,
        'NETWORK_ERROR'
      );
    }
  }

  /**
   * GET request helper
   */
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  /**
   * POST request helper
   */
  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * PUT request helper
   */
  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * DELETE request helper
   */
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Create HTTP client instance
const httpClient = new HttpClient(API_BASE_URL);

/**
 * USER INTERFACES
 * 
 * TypeScript interfaces for user profile management
 */

export interface User {
  _id: string;
  userId: string;
  name: string;
  email: string;
  bio: string;
  location: string;
  avatar: string | null;
  level: number;
  xp: number;
  nextLevelXp: number;
  joinDate: string;
  preferences: {
    theme: 'light' | 'dark' | 'auto';
    notifications: {
      email: boolean;
      push: boolean;
    };
  };
  stats: {
    modulesCompleted: number;
    totalHours: number;
    ctfChallenges: number;
    jobsApplied: number;
    currentStreak: number;
    longestStreak: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface UserUpdateData {
  name?: string;
  email?: string;
  bio?: string;
  location?: string;
  avatar?: string;
}

export interface UserStats {
  modulesCompleted?: number;
  totalHours?: number;
  ctfChallenges?: number;
  jobsApplied?: number;
  currentStreak?: number;
  longestStreak?: number;
}

/**
 * MODULE INTERFACES
 * 
 * TypeScript interfaces that match the backend data models
 */

export interface Module {
  _id: string;
  title: string;
  description: string;
  lessons: Array<{
    title: string;
    content: string;
    order: number;
  }>;
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  estimatedTime: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CTF {
  _id: string;
  title: string;
  description: string;
  tasks: Array<{
    title: string;
    description: string;
    flag: string;
    points: number;
    category: 'Web' | 'Crypto' | 'Forensics' | 'Reverse Engineering' | 'Pwn' | 'Misc';
    difficulty: 'Easy' | 'Medium' | 'Hard';
    hints: string[];
    files: Array<{
      name: string;
      url: string;
    }>;
  }>;
  startDate: string;
  endDate: string;
  isActive: boolean;
  maxParticipants: number;
  currentParticipants: number;
  createdAt: string;
  updatedAt: string;
}

export interface Job {
  _id: string;
  title: string;
  company: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  location: string;
  salary?: {
    min?: number;
    max?: number;
    currency: string;
  };
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  experienceLevel: 'Entry' | 'Mid' | 'Senior' | 'Lead';
  skills: string[];
  isRemote: boolean;
  isActive: boolean;
  applicationDeadline?: string;
  contactEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface Progress {
  _id?: string;
  userId: string;
  type: 'module' | 'ctf' | 'job';
  contentId: string;
  contentType: 'Module' | 'CTF' | 'Job';
  completedItems: Array<{
    itemId: number;
    completedAt: string;
    answers: Array<{
      questionId: string;
      answer: string;
      isCorrect: boolean;
      submittedAt: string;
    }>;
  }>;
  currentItem: number;
  isCompleted: boolean;
  startedAt?: string;
  completedAt?: string;
  score?: number;
  metadata?: {
    totalLessons?: number;
    totalQuestions?: number;
    totalTasks?: number;
    totalPoints?: number;
    earnedPoints?: number;
    totalSteps?: number;
    applicationStatus?: string;
  };
  progressPercentage?: number;
  totalItems?: number;
  completedItemsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

// Legacy Progress interface for backward compatibility
export interface LegacyProgress {
  _id?: string;
  userId: string;
  moduleId: string;
  completedLessons: number[];
  completedQuestions: Array<{
    questionIndex: number;
    answer: string;
    isCorrect: boolean;
    completedAt: string;
  }>;
  currentLesson: number;
  isCompleted: boolean;
  startedAt?: string;
  completedAt?: string;
  score?: number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * API SERVICE FUNCTIONS
 * 
 * Functions to interact with specific backend endpoints
 */

/**
 * Fetch all learning modules
 * 
 * @param userId - Optional user ID to include progress data
 * @returns Promise with array of modules
 * FIXED: Added optional userId parameter for progress data
 */
export const fetchModules = async (userId?: string): Promise<Module[]> => {
  try {
    const url = userId ? `/modules?userId=${userId}` : '/modules';
    const modules = await httpClient.get<Module[]>(url);
    return modules;
  } catch (error) {
    console.error('Error fetching modules:', error);
    throw error;
  }
};

/**
 * Fetch a specific module by ID
 * 
 * @param id - Module ID
 * @returns Promise with module data
 */
export const fetchModule = async (id: string): Promise<Module> => {
  try {
    const module = await httpClient.get<Module>(`/modules/${id}`);
    return module;
  } catch (error) {
    console.error(`Error fetching module ${id}:`, error);
    throw error;
  }
};

/**
 * Fetch all CTF challenges
 * 
 * @returns Promise with array of CTFs
 */
export const fetchCTFs = async (): Promise<CTF[]> => {
  try {
    const ctfs = await httpClient.get<CTF[]>('/ctfs');
    return ctfs;
  } catch (error) {
    console.error('Error fetching CTFs:', error);
    throw error;
  }
};

/**
 * Fetch a specific CTF by ID
 * 
 * @param id - CTF ID
 * @returns Promise with CTF data
 */
export const fetchCTF = async (id: string): Promise<CTF> => {
  try {
    const ctf = await httpClient.get<CTF>(`/ctfs/${id}`);
    return ctf;
  } catch (error) {
    console.error(`Error fetching CTF ${id}:`, error);
    throw error;
  }
};

/**
 * Fetch all job opportunities
 * 
 * @returns Promise with array of jobs
 */
export const fetchJobs = async (): Promise<Job[]> => {
  try {
    const jobs = await httpClient.get<Job[]>('/jobs');
    return jobs;
  } catch (error) {
    console.error('Error fetching jobs:', error);
    throw error;
  }
};

/**
 * Fetch a specific job by ID
 * 
 * @param id - Job ID
 * @returns Promise with job data
 */
export const fetchJob = async (id: string): Promise<Job> => {
  try {
    const job = await httpClient.get<Job>(`/jobs/${id}`);
    return job;
  } catch (error) {
    console.error(`Error fetching job ${id}:`, error);
    throw error;
  }
};

/**
 * MODULE COMPLETION API FUNCTIONS
 */

/**
 * Complete a module for a user
 * 
 * @param moduleId - Module ID
 * @param userId - User ID
 * @returns Promise with completion data
 */
export const completeModule = async (moduleId: string, userId: string): Promise<{
  success: boolean;
  message: string;
  data: {
    moduleId: string;
    userId: string;
    completedAt: string;
    progressPercentage: number;
    totalLessons: number;
    totalQuestions: number;
  };
}> => {
  try {
    const result = await httpClient.post(`/modules/${moduleId}/complete`, {
      userId
    });
    return result;
  } catch (error) {
    console.error(`Error completing module ${moduleId}:`, error);
    throw error;
  }
};

/**
 * Submit answers for module questions
 * 
 * @param moduleId - Module ID
 * @param userId - User ID
 * @param answers - Array of answers
 * @returns Promise with submission result
 */
export const submitModuleQuestions = async (moduleId: string, userId: string, answers: string[]): Promise<{
  success: boolean;
  message: string;
  data: {
    moduleId: string;
    userId: string;
    answersSubmitted: number;
    progressPercentage: number;
    completedQuestions: number;
  };
}> => {
  try {
    const result = await httpClient.post(`/modules/${moduleId}/questions/submit`, {
      userId,
      answers
    });
    return result;
  } catch (error) {
    console.error(`Error submitting questions for module ${moduleId}:`, error);
    throw error;
  }
};

/**
 * Get user progress for a specific module
 * 
 * @param moduleId - Module ID
 * @param userId - User ID
 * @returns Promise with progress data
 */
export const getUserModuleProgress = async (moduleId: string, userId: string): Promise<{
  success: boolean;
  data: {
    userId: string;
    moduleId: string;
    completedLessons: number[];
    completedQuestions: Array<{
      questionIndex: number;
      answer: string;
      isCorrect: boolean;
      completedAt: string;
    }>;
    progressPercentage: number;
    isCompleted: boolean;
    completedAt: string | null;
  };
}> => {
  try {
    const result = await httpClient.get(`/modules/${moduleId}/progress/${userId}`);
    return result;
  } catch (error) {
    console.error(`Error fetching progress for module ${moduleId}:`, error);
    throw error;
  }
};

/**
 * Get all modules with user progress
 * 
 * @param userId - User ID
 * @returns Promise with modules and progress data
 */
export const getModulesWithProgress = async (userId: string): Promise<Array<Module & {
  userProgress: {
    userId: string;
    completedLessons: number[];
    completedQuestions: Array<{
      questionIndex: number;
      answer: string;
      isCorrect: boolean;
      completedAt: string;
    }>;
    progressPercentage: number;
    isCompleted: boolean;
    completedAt: string | null;
  };
  isCompleted: boolean;
}>> => {
  try {
    const modules = await httpClient.get(`/modules/progress/${userId}`);
    return modules;
  } catch (error) {
    console.error(`Error fetching modules with progress:`, error);
    throw error;
  }
};

/**
 * UNIFIED PROGRESS TRACKING API FUNCTIONS
 */

/**
 * Update progress for any content type (module, ctf, job)
 * 
 * @param userId - User ID
 * @param type - Content type ('module', 'ctf', 'job')
 * @param contentId - Content ID
 * @param itemId - Item ID (lesson/task/step index)
 * @param answers - Array of answers (optional)
 * @returns Promise with updated progress data
 */
export const updateProgress = async (
  userId: string, 
  type: 'module' | 'ctf' | 'job', 
  contentId: string, 
  itemId: number, 
  answers?: Array<{
    questionId: string;
    answer: string;
    isCorrect: boolean;
  }>
): Promise<{
  success: boolean;
  data: Progress;
}> => {
  try {
    const result = await httpClient.post('/progress/update', {
      userId,
      type,
      contentId,
      itemId,
      answers
    });
    return result;
  } catch (error) {
    console.error(`Error updating progress for ${type} ${contentId}:`, error);
    throw error;
  }
};

/**
 * Get progress for specific content
 * 
 * @param userId - User ID
 * @param type - Content type ('module', 'ctf', 'job')
 * @param contentId - Content ID
 * @returns Promise with progress data
 */
export const getProgress = async (
  userId: string, 
  type: 'module' | 'ctf' | 'job', 
  contentId: string
): Promise<{
  success: boolean;
  data: Progress;
}> => {
  try {
    const result = await httpClient.get(`/progress/${userId}/${type}/${contentId}`);
    return result;
  } catch (error) {
    console.error(`Error fetching progress for ${type} ${contentId}:`, error);
    throw error;
  }
};

/**
 * Get all progress for a user across all content types
 * 
 * @param userId - User ID
 * @returns Promise with all progress data
 */
export const getAllProgress = async (userId: string): Promise<{
  success: boolean;
  data: {
    userId: string;
    progress: {
      modules: Progress[];
      ctfs: Progress[];
      jobs: Progress[];
    };
    statistics: {
      modules: {
        total: number;
        completed: number;
        percentage: number;
      };
      ctfs: {
        total: number;
        completed: number;
        percentage: number;
      };
      jobs: {
        total: number;
        completed: number;
        percentage: number;
      };
    };
  };
}> => {
  try {
    const result = await httpClient.get(`/progress/${userId}/all`);
    return result;
  } catch (error) {
    console.error('Error fetching all progress:', error);
    throw error;
  }
};

/**
 * Submit lesson answers and update progress
 * 
 * @param userId - User ID
 * @param moduleId - Module ID
 * @param lessonIndex - Lesson index
 * @param answers - Array of question answers
 * @returns Promise with submission result
 */
export const submitLessonAnswers = async (
  userId: string,
  moduleId: string,
  lessonIndex: number,
  answers: Array<{
    questionId: string;
    answer: string;
    isCorrect: boolean;
  }>
): Promise<{
  success: boolean;
  data: Progress;
}> => {
  try {
    const result = await updateProgress(userId, 'module', moduleId, lessonIndex, answers);
    return result;
  } catch (error) {
    console.error(`Error submitting lesson answers for module ${moduleId}:`, error);
    throw error;
  }
};

/**
 * PROGRESS TRACKING API FUNCTIONS (Legacy - for backward compatibility)
 */

/**
 * Get user progress for a specific module (legacy)
 * 
 * @param userId - User ID
 * @param moduleId - Module ID
 * @returns Promise with progress data
 */
export const getModuleProgress = async (userId: string, moduleId: string): Promise<LegacyProgress> => {
  try {
    const progress = await httpClient.get<LegacyProgress>(`/progress/${userId}/${moduleId}`);
    return progress;
  } catch (error) {
    console.error(`Error fetching progress for module ${moduleId}:`, error);
    throw error;
  }
};

/**
 * Get all user progress
 * 
 * @param userId - User ID
 * @returns Promise with array of progress data
 */
export const getUserProgress = async (userId: string): Promise<LegacyProgress[]> => {
  try {
    const progress = await httpClient.get<LegacyProgress[]>(`/progress/${userId}`);
    return progress;
  } catch (error) {
    console.error(`Error fetching user progress:`, error);
    throw error;
  }
};

/**
 * Start a module (create progress record)
 * 
 * @param userId - User ID
 * @param moduleId - Module ID
 * @returns Promise with progress data
 */
export const startModule = async (userId: string, contentId: string): Promise<{
  success: boolean;
  data: Progress;
}> => {
  try {
    const result = await httpClient.post('/progress/start', {
      userId,
      contentId
    });
    return result;
  } catch (error) {
    console.error(`Error starting module ${contentId}:`, error);
    throw error;
  }
};

/**
 * Mark a lesson as completed (simplified - no answers)
 * 
 * @param userId - User ID
 * @param contentId - Content ID (module ID)
 * @param lessonIndex - Lesson index
 * @returns Promise with updated progress data
 */
export const completeLesson = async (userId: string, contentId: string, lessonIndex: number): Promise<Progress> => {
  try {
    console.log('📡 Completing lesson - userId:', userId);
    console.log('📡 Completing lesson - contentId:', contentId);
    console.log('📡 Completing lesson - lessonIndex:', lessonIndex);
    console.log('📡 Completing lesson - types:', {
      userIdType: typeof userId,
      contentIdType: typeof contentId,
      lessonIndexType: typeof lessonIndex
    });
    
    // Validate inputs
    if (!userId || !contentId || lessonIndex === undefined) {
      throw new Error('Missing required parameters: userId, contentId, or lessonIndex');
    }
    
    if (typeof lessonIndex !== 'number' || lessonIndex < 0) {
      throw new Error('lessonIndex must be a non-negative number');
    }
    
    // Create proper payload structure matching Progress schema
    const requestBody = {
      userId: userId,
      type: "module", // Default type for modules
      contentId: contentId, // Valid MongoDB ObjectId
      contentType: "Module", // Must match enum in schema
      currentItem: lessonIndex,
      completedItems: [
        {
          itemId: lessonIndex,
          completedAt: new Date()
        }
      ]
    };
    
    console.log('📡 Request body:', requestBody);
    
    const result = await httpClient.post('/progress/update', requestBody);
    
    console.log('✅ Lesson completion response:', result.data);
    
    // Handle both direct data response and wrapped response
    if (result.data && result.data.data) {
      return result.data.data; // Wrapped response
    } else {
      return result.data; // Direct response
    }
  } catch (error) {
    console.error(`Error completing lesson ${lessonIndex}:`, error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      status: error.status,
      response: error.response
    });
    throw error;
  }
};

/**
 * Complete a module (mark as fully completed) - NEW SIMPLIFIED VERSION
 * 
 * @param userId - User ID
 * @param contentId - Content ID (module ID)
 * @returns Promise with updated progress data
 */
export const completeModuleProgress = async (userId: string, contentId: string): Promise<Progress> => {
  try {
    console.log('🎯 Completing module:', { userId, contentId });
    
    const result = await httpClient.post('/progress/completeModule', {
      userId,
      contentId,
      contentType: "Module"
    });
    
    console.log('✅ Module completion response:', result.data);
    return result.data;
  } catch (error) {
    console.error(`Error completing module ${contentId}:`, error);
    throw error;
  }
};

/**
 * Get progress for a specific module - SIMPLIFIED
 */
export const getModuleProgressSimple = async (userId: string, contentId: string): Promise<Progress | null> => {
  try {
    const result = await httpClient.get(`/progress/${userId}/module/${contentId}`);
    console.log('📡 getModuleProgressSimple response:', result);
    return result.data;
  } catch (error) {
    console.error(`Error fetching progress for module ${contentId}:`, error);
    // The backend should return a default progress object, not 404
    // If we get here, it's a real error
    throw error;
  }
};

// ============================================================================
// CHATBOT API FUNCTIONS
// ============================================================================

/**
 * Send a message to the SkillBuddy AI chatbot
 * 
 * @param message - The user's message
 * @param userId - User ID (optional, defaults to "demo-user")
 * @returns Promise with AI response
 */
export const sendChatMessage = async (message: string, userId: string = "demo-user"): Promise<{ response: string; timestamp: Date }> => {
  try {
    console.log('🤖 Sending chat message:', { message, userId });
    
    const result = await httpClient.post('/chatbot/chat', {
      message,
      userId
    });
    
    console.log('🤖 Chat response received:', result.data);
    
    // Handle the response structure: { success: true, response: "...", timestamp: "..." }
    if (result.data && result.data.success) {
      return {
        response: result.data.response,
        timestamp: new Date(result.data.timestamp)
      };
    } else {
      throw new Error('Invalid response format from chatbot API');
    }
  } catch (error) {
    console.error('Error sending chat message:', error);
    throw error;
  }
};

/**
 * Check chatbot service health
 * 
 * @returns Promise with service status
 */
export const checkChatbotHealth = async (): Promise<{ success: boolean; status: string; features: string[] }> => {
  try {
    const result = await httpClient.get('/chatbot/health');
    console.log('🤖 Chatbot health check:', result.data);
    return result.data;
  } catch (error) {
    console.error('Error checking chatbot health:', error);
    throw error;
  }
};

/**
 * Submit quiz answers and complete module
 * 
 * @param userId - User ID
 * @param moduleId - Module ID
 * @param answers - Array of answers
 * @returns Promise with quiz results
 */
export const submitQuiz = async (userId: string, moduleId: string, answers: string[]): Promise<{
  success: boolean;
  message: string;
  data: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    passed: boolean;
    progress: LegacyProgress;
  };
}> => {
  try {
    const result = await httpClient.post(`/progress/${userId}/${moduleId}/quiz`, {
      answers
    });
    return result;
  } catch (error) {
    console.error(`Error submitting quiz for module ${moduleId}:`, error);
    throw error;
  }
};

/**
 * Reset module progress
 * 
 * @param userId - User ID
 * @param moduleId - Module ID
 * @returns Promise with reset confirmation
 */
export const resetProgress = async (userId: string, moduleId: string): Promise<{
  success: boolean;
  message: string;
}> => {
  try {
    const result = await httpClient.delete(`/progress/${userId}/${moduleId}`);
    return result;
  } catch (error) {
    console.error(`Error resetting progress for module ${moduleId}:`, error);
    throw error;
  }
};

/**
 * UTILITY FUNCTIONS
 * 
 * Helper functions for data transformation and formatting
 */

/**
 * Format date string for display
 * 
 * @param dateString - ISO date string
 * @returns Formatted date string
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Format time duration in minutes to readable format
 * 
 * @param minutes - Duration in minutes
 * @returns Formatted time string
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
};

/**
 * Get difficulty color class for UI styling
 * 
 * @param difficulty - Difficulty level
 * @returns CSS class string
 */
export const getDifficultyColor = (difficulty: string): string => {
  switch (difficulty) {
    case 'Beginner':
    case 'Easy':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    case 'Intermediate':
    case 'Medium':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    case 'Advanced':
    case 'Hard':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  }
};

/**
 * Check if a date is in the future
 * 
 * @param dateString - ISO date string
 * @returns Boolean indicating if date is in the future
 */
export const isFutureDate = (dateString: string): boolean => {
  return new Date(dateString) > new Date();
};

/**
 * Check if a CTF is currently active
 * 
 * @param ctf - CTF object
 * @returns Boolean indicating if CTF is active
 */
export const isCTFActive = (ctf: CTF): boolean => {
  const now = new Date();
  const startDate = new Date(ctf.startDate);
  const endDate = new Date(ctf.endDate);
  return ctf.isActive && now >= startDate && now <= endDate;
};

/**
 * USER PROFILE API FUNCTIONS
 */

/**
 * Get user profile by userId
 * 
 * @param userId - User ID
 * @returns Promise with user profile data
 */
export const getUserProfile = async (userId: string): Promise<User> => {
  try {
    const response = await httpClient.get<{success: boolean, data: User}>(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching user profile for ${userId}:`, error);
    throw error;
  }
};

/**
 * Create or update user profile
 * 
 * @param userData - User profile data
 * @returns Promise with user data
 */
export const createOrUpdateUser = async (userData: {
  userId: string;
  name: string;
  email: string;
  bio?: string;
  location?: string;
  avatar?: string;
}): Promise<{
  success: boolean;
  data: User;
  message: string;
}> => {
  try {
    const result = await httpClient.post<{success: boolean, data: User, message: string}>('/users', userData);
    return result;
  } catch (error) {
    console.error('Error creating/updating user:', error);
    throw error;
  }
};

/**
 * Update user profile
 * 
 * @param userId - User ID
 * @param updateData - Profile update data
 * @returns Promise with updated user data
 */
export const updateUserProfile = async (userId: string, updateData: UserUpdateData): Promise<{
  success: boolean;
  data: User;
  message: string;
}> => {
  try {
    const result = await httpClient.put<{success: boolean, data: User, message: string}>(`/users/${userId}`, updateData);
    return result;
  } catch (error) {
    console.error(`Error updating user profile for ${userId}:`, error);
    throw error;
  }
};

/**
 * Update user statistics
 * 
 * @param userId - User ID
 * @param stats - Statistics to update
 * @returns Promise with updated user data
 */
export const updateUserStats = async (userId: string, stats: UserStats): Promise<{
  success: boolean;
  data: User;
  message: string;
}> => {
  try {
    const result = await httpClient.put(`/users/${userId}/stats`, stats);
    return result;
  } catch (error) {
    console.error(`Error updating user stats for ${userId}:`, error);
    throw error;
  }
};

/**
 * Add XP to user
 * 
 * @param userId - User ID
 * @param amount - XP amount to add
 * @returns Promise with updated user data and level up info
 */
export const addUserXP = async (userId: string, amount: number): Promise<{
  success: boolean;
  data: User;
  leveledUp: boolean;
  message: string;
}> => {
  try {
    const result = await httpClient.post(`/users/${userId}/xp`, { amount });
    return result;
  } catch (error) {
    console.error(`Error adding XP for user ${userId}:`, error);
    throw error;
  }
};

// Export the HTTP client for advanced usage
export { httpClient, ApiError };
