/**
 * DISCOVER SKILLS PAGE - Discover.tsx
 * 
 * This page displays learning modules and skill development paths for users.
 * It fetches data from the backend API and provides a structured way to explore different learning opportunities.
 * 
 * Features:
 * - Fetches learning modules from backend API
 * - Grid layout of learning modules
 * - Skill categories and difficulty levels
 * - Progress tracking indicators
 * - Search and filter functionality (placeholder)
 * - Loading and error states
 * - Consistent card-based design
 */

// Import React hooks for state management and side effects
import { useState, useEffect } from "react";

// Import icons from Lucide React
import { 
  BookOpen, 
  Clock, 
  Users, 
  Star, 
  ArrowRight,
  Search,
  Filter,
  GraduationCap,
  Code,
  RefreshCw,
  Database,
  Globe,
  Shield,
  Loader2,
  AlertCircle,
  CheckCircle,
  Play
} from "lucide-react";

// Import UI components from shadcn/ui
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Import API service and types
import { fetchModules, getUserProgress, getModulesWithProgress, getAllProgress, Module, Progress, getDifficultyColor, formatDuration, ApiError } from "@/services/api";
import { useUser } from "@/contexts/UserContext";
import { useNavigate } from "react-router-dom";

/**
 * ICON MAPPING
 * 
 * Maps icon names from the backend to actual Lucide React components
 */
const iconMap: { [key: string]: any } = {
  'globe': Globe,
  'code': Code,
  'database': Database,
  'shield': Shield,
  'graduation-cap': GraduationCap,
  'book-open': BookOpen,
  'default': BookOpen
};

/**
 * DISCOVER SKILLS PAGE COMPONENT
 * 
 * This component renders the learning modules and skill discovery interface.
 * It fetches data from the backend API and handles loading and error states.
 */
const Discover = () => {
  const { userId } = useUser();
  const navigate = useNavigate();
  
  // STATE MANAGEMENT: Using React hooks to manage component data that changes
  
  // modules: Array of learning modules with user progress fetched from the API
  const [modules, setModules] = useState<Array<Module & {
    userProgress: {
      userId: string;
      type: 'module';
      contentId: string;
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
      progressPercentage: number;
      isCompleted: boolean;
      completedAt: string | null;
      totalItems: number;
      completedItemsCount: number;
    };
    isCompleted: boolean;
  }>>([]);
  
  // loading: Boolean that shows/hides the loading spinner
  const [loading, setLoading] = useState(true);
  
  // error: String that contains error message if API call fails
  const [error, setError] = useState<string | null>(null);

  /**
   * API FETCH FUNCTION: Fetch learning modules with user progress from backend
   * 
   * This function uses the centralized API service to fetch learning modules with user progress.
   * It handles the response and updates the component state accordingly.
   * COMPLETELY FIXED: Added comprehensive safe handling for all undefined data and API errors
   */
  const loadModules = async () => {
    try {
      // Set loading state to true while fetching
      setLoading(true);
      setError(null);
      
      console.log('🔄 Loading modules for user:', userId || 'anonymous');
      
      // COMPLETELY FIXED: Robust approach with multiple fallback layers
      let modulesData = [];
      
      if (userId) {
        try {
          // Try to fetch modules with progress data
          console.log('📡 Fetching modules with progress data...');
          const modulesWithProgress = await fetchModules(userId);
          
          if (Array.isArray(modulesWithProgress)) {
            // Transform backend response to frontend format with comprehensive safety checks
            modulesData = modulesWithProgress.map(module => {
              // FIXED: Ensure module exists and has required fields
              if (!module || !module._id) {
                console.warn('⚠️ Skipping invalid module:', module);
                return null;
              }
              
              // FIXED: Safely extract progress data with comprehensive fallbacks
              const progress = module.progress || {};
              const lessons = module.lessons || [];
              
              // Enhanced logging for completion debugging
              const completionStatus = Boolean(progress.isCompleted);
              console.log(`🔍 Module ${module._id} completion analysis:`, {
                moduleTitle: module.title,
                progressIsCompleted: progress.isCompleted,
                progressPercentage: progress.progressPercentage,
                completedItemsCount: progress.completedItems?.length || 0,
                totalItems: progress.totalItems || lessons.length,
                finalIsCompleted: completionStatus,
                rawProgress: progress
              });

              return {
                ...module,
                // FIXED: Ensure all required fields exist with safe defaults
                _id: module._id,
                title: module.title || 'Untitled Module',
                description: module.description || 'No description available',
                lessons: lessons,
                isPublished: module.isPublished !== false, // Default to true if undefined
                userProgress: {
                  userId: progress.userId || userId,
                  type: progress.type || 'module',
                  contentId: progress.contentId || module._id,
                  completedItems: Array.isArray(progress.completedItems) ? progress.completedItems : [],
                  progressPercentage: typeof progress.progressPercentage === 'number' ? progress.progressPercentage : 0,
                  isCompleted: completionStatus,
                  completedAt: progress.completedAt || null,
                  totalItems: typeof progress.totalItems === 'number' ? progress.totalItems : lessons.length,
                  completedItemsCount: typeof progress.completedItemsCount === 'number' ? progress.completedItemsCount : 0,
                  score: typeof progress.score === 'number' ? progress.score : null
                },
                isCompleted: completionStatus
              };
            }).filter(Boolean); // Remove any null entries
          } else {
            console.warn('⚠️ Invalid modules response format:', modulesWithProgress);
            modulesData = [];
          }
          
        } catch (progressError) {
          console.warn('⚠️ Failed to fetch modules with progress, trying fallback:', progressError);
          
          // FIXED: Fallback to basic modules without progress
          try {
            const basicModules = await fetchModules();
            if (Array.isArray(basicModules)) {
              modulesData = basicModules.map(module => {
                if (!module || !module._id) return null;
                
                return {
                  ...module,
                  _id: module._id,
                  title: module.title || 'Untitled Module',
                  description: module.description || 'No description available',
                  lessons: module.lessons || [],
                  isPublished: module.isPublished !== false,
                  userProgress: {
                    userId: userId,
                    type: 'module' as const,
                    contentId: module._id,
                    completedItems: [],
                    progressPercentage: 0,
                    isCompleted: false,
                    completedAt: null,
                    totalItems: (module.lessons || []).length,
                    completedItemsCount: 0,
                    score: null
                  },
                  isCompleted: false
                };
              }).filter(Boolean);
            }
          } catch (fallbackError) {
            console.error('❌ Fallback module fetch also failed:', fallbackError);
            modulesData = [];
          }
        }
      } else {
        // FIXED: Handle non-logged-in users with safe defaults
        try {
          const basicModules = await fetchModules();
          if (Array.isArray(basicModules)) {
            modulesData = basicModules.map(module => {
              if (!module || !module._id) return null;
              
              return {
                ...module,
                _id: module._id,
                title: module.title || 'Untitled Module',
                description: module.description || 'No description available',
                lessons: module.lessons || [],
                isPublished: module.isPublished !== false,
                userProgress: {
                  userId: '',
                  type: 'module' as const,
                  contentId: module._id,
                  completedItems: [],
                  progressPercentage: 0,
                  isCompleted: false,
                  completedAt: null,
                  totalItems: (module.lessons || []).length,
                  completedItemsCount: 0,
                  score: null
                },
                isCompleted: false
              };
            }).filter(Boolean);
          }
        } catch (error) {
          console.error('❌ Failed to fetch basic modules:', error);
          modulesData = [];
        }
      }
      
      // FIXED: Ensure modulesData is always a valid array
      const safeModulesData = Array.isArray(modulesData) ? modulesData : [];
      setModules(safeModulesData);
      
      console.log(`✅ Successfully loaded ${safeModulesData.length} modules`);
      
    } catch (err) {
      // FIXED: Comprehensive error handling with detailed logging
      console.error('❌ Critical error in loadModules:', err);
      
      // Provide more specific error messages based on error type
      if (err instanceof ApiError) {
        if (err.status === 0) {
          setError('Unable to connect to the server. Please check your internet connection.');
        } else if (err.status >= 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(err.message || 'Failed to load modules');
        }
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
      
      // FIXED: Always set empty array as fallback to prevent crashes
      setModules([]);
    } finally {
      // FIXED: Always set loading state to false
      setLoading(false);
    }
  };

  /**
   * USE EFFECT HOOK: Fetch modules when component mounts or userId changes
   * 
   * This hook runs when the component first mounts and fetches the learning modules
   * and user progress from the backend API.
   */
  useEffect(() => {
    loadModules();
  }, [userId]);

  /**
   * USE EFFECT HOOK: Refresh data when user returns to the page
   * 
   * This hook listens for focus events to refresh data when the user returns
   * from completing a module, ensuring the UI shows updated progress.
   */
  useEffect(() => {
    const handleFocus = () => {
      // Refresh data when user returns to the page
      if (userId) {
        console.log('🔄 User returned to Discover page, refreshing progress...');
        // Add a small delay to ensure any pending operations complete
        setTimeout(() => {
          loadModules();
        }, 500);
      }
    };

    // Also refresh when the page becomes visible (handles tab switching)
    const handleVisibilityChange = () => {
      if (!document.hidden && userId) {
        console.log('🔄 Page became visible, refreshing progress...');
        // Add a small delay to ensure any pending operations complete
        setTimeout(() => {
          loadModules();
        }, 500);
      }
    };

    // Add additional refresh on page load
    const handlePageLoad = () => {
      if (userId) {
        console.log('🔄 Page loaded, refreshing progress...');
        setTimeout(() => {
          loadModules();
        }, 1000);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('load', handlePageLoad);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('load', handlePageLoad);
    };
  }, [userId]);

  /**
   * Manual refresh function for testing and user control
   */
  const handleRefresh = () => {
    console.log('🔄 Manual refresh triggered');
    loadModules();
  };

  /**
   * Force refresh function that can be called externally
   * This ensures data is refreshed when modules are completed
   */
  const forceRefresh = () => {
    console.log('🔄 Force refresh triggered - clearing cache and reloading');
    setModules([]); // Clear current modules to force reload
    setTimeout(() => {
      loadModules();
    }, 100);
  };

  // Expose forceRefresh function globally for external calls
  useEffect(() => {
    (window as any).refreshDiscoverTab = forceRefresh;
    return () => {
      delete (window as any).refreshDiscoverTab;
    };
  }, []);

  /**
   * HELPER FUNCTION: Get icon component from icon name
   * 
   * @param {string} iconName - The icon name from the backend
   * @returns {React.Component} - The appropriate Lucide React icon component
   */
  const getIconComponent = (iconName?: string) => {
    if (!iconName) return iconMap['default'];
    return iconMap[iconName] || iconMap['default'];
  };

  /**
   * HELPER FUNCTION: Get module progress for a specific module
   * 
   * @param {string} moduleId - The module ID
   * @returns {object | null} - The progress object or null if not found
   * FIXED: Added safe handling for undefined modules and progress
   */
  const getLocalModuleProgress = (moduleId: string) => {
    if (!moduleId || !Array.isArray(modules)) return null;
    const module = modules.find(m => m && m._id === moduleId);
    const progress = module?.userProgress || null;
    
    // Debug logging to see what progress data we're getting
    if (progress) {
      console.log(`📊 Progress for module ${moduleId}:`, {
        progressPercentage: progress.progressPercentage,
        completedItemsCount: progress.completedItemsCount,
        totalItems: progress.totalItems,
        isCompleted: progress.isCompleted,
        completedItems: progress.completedItems,
        rawProgress: progress
      });
    } else {
      console.log(`❌ No progress found for module ${moduleId}`);
    }
    
    return progress;
  };

  /**
   * HELPER FUNCTION: Get button state for a module
   * 
   * @param {Module} module - The module object
   * @returns {object} - Button state information
   * FIXED: Added safe handling for undefined module and progress data
   */
  const getModuleButtonState = (module: Module & { isCompleted: boolean; userProgress: any }) => {
    if (!module) {
      return {
        text: 'Start Learning',
        variant: 'default' as const,
        disabled: true,
        icon: ArrowRight
      };
    }
    
    const moduleProgress = module.userProgress;
    
    // Enhanced debug logging for button state
    console.log(`🔘 Button state for module ${module._id}:`, {
      hasProgress: !!moduleProgress,
      moduleIsCompleted: module.isCompleted,
      progressIsCompleted: moduleProgress?.isCompleted,
      combinedIsCompleted: module.isCompleted || moduleProgress?.isCompleted,
      completedItemsCount: moduleProgress?.completedItemsCount,
      totalItems: moduleProgress?.totalItems,
      progressPercentage: moduleProgress?.progressPercentage,
      rawProgress: moduleProgress
    });
    
    if (!moduleProgress) {
      return {
        text: 'Start Learning',
        variant: 'default' as const,
        disabled: !module.isPublished,
        icon: ArrowRight
      };
    }
    
    // Enhanced completion detection with multiple fallbacks
    const isCompleted = module.isCompleted || 
                       moduleProgress.isCompleted || 
                       (moduleProgress.progressPercentage >= 100) ||
                       (moduleProgress.completedItemsCount >= moduleProgress.totalItems && moduleProgress.totalItems > 0) ||
                       (moduleProgress.completedAt !== null) ||
                       (moduleProgress.completedItems && moduleProgress.completedItems.length > 0 && 
                        moduleProgress.completedItems.length >= moduleProgress.totalItems);
    
    if (isCompleted) {
      console.log(`✅ Module ${module._id} is completed - showing "Completed" button`, {
        moduleIsCompleted: module.isCompleted,
        progressIsCompleted: moduleProgress.isCompleted,
        progressPercentage: moduleProgress.progressPercentage,
        completedItemsCount: moduleProgress.completedItemsCount,
        totalItems: moduleProgress.totalItems,
        completedAt: moduleProgress.completedAt,
        completedItemsLength: moduleProgress.completedItems?.length
      });
      return {
        text: 'Completed',
        variant: 'secondary' as const,
        disabled: false,
        icon: CheckCircle
      };
    }
    
    if (moduleProgress.completedItemsCount > 0) {
      return {
        text: 'Resume',
        variant: 'default' as const,
        disabled: false,
        icon: Play
      };
    }
    
    return {
      text: 'Start Learning',
      variant: 'default' as const,
      disabled: !module.isPublished,
      icon: ArrowRight
    };
  };

  /**
   * HANDLER FUNCTION: Handle module button click
   * 
   * @param {Module} module - The module to navigate to
   * FIXED: Added safe handling for undefined module data
   */
  const handleModuleClick = (module: Module) => {
    if (!module || !module._id || !module.isPublished) return;
    navigate(`/module/${module._id}`);
  };

  // RENDER: Return the JSX that creates the discover skills interface
  return (
    // Main container: Full height with professional dark background
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      
      {/* HEADER SECTION */}
      <div className="p-8 border-b border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto">
          
          {/* Page title and description */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">Discover Skills</h1>
                <p className="text-slate-300 text-lg">
                  Explore learning modules and skill development paths tailored to your goals
                </p>
              </div>
            </div>
          </div>
          
          {/* Search and filter bar */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input
                placeholder="Search modules, skills, or topics..."
                className="pl-12 h-12 rounded-2xl border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400 shadow-lg focus:shadow-xl focus:border-indigo-500 transition-all duration-300"
              />
            </div>
            <Button variant="outline" className="h-12 px-6 rounded-2xl border-slate-600 bg-slate-700/50 text-white hover:bg-slate-600/50 hover:border-slate-500 transition-all duration-300">
              <Filter className="h-5 w-5 mr-2" />
              Filter
            </Button>
            <Button 
              variant="outline" 
              className="h-12 px-6 rounded-2xl border-slate-600 bg-slate-700/50 text-white hover:bg-slate-600/50 hover:border-slate-500 transition-all duration-300"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw className={`h-5 w-5 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          
          {/* LOADING STATE: Show spinner while fetching data */}
          {loading && (
            <div className="flex items-center justify-center py-16">
              <div className="flex items-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                <span className="text-slate-300 text-lg">Loading modules...</span>
              </div>
            </div>
          )}
          
          {/* ERROR STATE: Show error message if API call fails */}
          {error && (
            <div className="py-12">
              <Alert variant="destructive" className="border-red-500/50 bg-red-900/20 backdrop-blur-sm">
                <AlertCircle className="h-5 w-5" />
                <AlertDescription className="text-red-200">
                  {error}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="ml-4 border-red-500/50 text-red-200 hover:bg-red-500/20"
                    onClick={loadModules}
                  >
                    Try Again
                  </Button>
                </AlertDescription>
              </Alert>
            </div>
          )}
          
          {/* SUCCESS STATE: Show modules if data is loaded successfully */}
          {!loading && !error && (
            <>
              {/* Learning modules grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                
                {/* Loop through each learning module and create a card */}
                {modules.map((module) => {
                  // FIXED: Added safe handling for undefined module data
                  if (!module || !module._id) return null;
                  
                  const buttonState = getModuleButtonState(module);
                  const moduleProgress = getLocalModuleProgress(module._id);
                  const ButtonIcon = buttonState.icon;
                  
                  return (
                    <Card 
                      key={module._id} 
                      className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-slate-700/50 bg-slate-800/40 backdrop-blur-xl rounded-2xl overflow-hidden"
                    >
                      <CardHeader className="pb-6">
                        
                        {/* Module icon and difficulty badge */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:shadow-indigo-500/25 transition-all duration-300">
                            <BookOpen className="h-8 w-8 text-white" />
                          </div>
                          <div className="flex flex-col gap-2">
                            <Badge className={`${getDifficultyColor(module.difficulty)} font-semibold px-3 py-1`}>
                              {module.difficulty}
                            </Badge>
                            {(moduleProgress?.isCompleted || 
                              moduleProgress?.progressPercentage >= 100 ||
                              (moduleProgress?.completedItemsCount >= moduleProgress?.totalItems && moduleProgress?.totalItems > 0) ||
                              moduleProgress?.completedAt !== null ||
                              (moduleProgress?.completedItems && moduleProgress.completedItems.length > 0 && 
                               moduleProgress.completedItems.length >= moduleProgress.totalItems)) && (
                              <Badge variant="default" className="bg-green-500/20 text-green-300 border-green-500/30 text-xs font-medium px-3 py-1">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Completed
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        {/* Module title and description */}
                        <CardTitle className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors leading-tight mb-3">
                          {module.title}
                        </CardTitle>
                        <CardDescription className="text-slate-300 text-base leading-relaxed">
                          {module.description}
                        </CardDescription>
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        
                        {/* Module metadata */}
                        <div className="mb-6 space-y-3">
                          {/* Category */}
                          <div className="flex items-center gap-2 text-slate-300">
                            <Badge variant="outline" className="text-xs border-slate-600/50 text-slate-300 bg-slate-700/30">
                              {module.category}
                            </Badge>
                          </div>
                          
                          {/* Estimated time */}
                          <div className="flex items-center gap-3 text-slate-400">
                            <Clock className="h-5 w-5 text-blue-400" />
                            <span className="text-sm font-medium">{formatDuration(module.estimatedTime)}</span>
                          </div>
                          
                          {/* Number of lessons and progress */}
                          <div className="flex items-center gap-3 text-slate-400">
                            <Users className="h-5 w-5 text-green-400" />
                            <span className="text-sm font-medium">
                              {moduleProgress ? 
                                `${moduleProgress.completedItemsCount || 0}/${moduleProgress.totalItems || 0} lessons` :
                                `${module.lessons ? module.lessons.length : 0} lessons`
                              }
                            </span>
                          </div>
                          
                          {/* Progress bar for started modules */}
                          {moduleProgress && 
                           !moduleProgress.isCompleted && 
                           moduleProgress.progressPercentage < 100 &&
                           !(moduleProgress.completedItemsCount >= moduleProgress.totalItems && moduleProgress.totalItems > 0) &&
                           moduleProgress.completedAt === null &&
                           !(moduleProgress.completedItems && moduleProgress.completedItems.length > 0 && 
                             moduleProgress.completedItems.length >= moduleProgress.totalItems) && (
                            <div className="space-y-2">
                              <div className="w-full bg-slate-700 rounded-full h-3">
                                <div 
                                  className="bg-gradient-to-r from-indigo-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                                  style={{ 
                                    width: `${(() => {
                                      // Calculate progress percentage with fallbacks
                                      let percentage = 0;
                                      
                                      if (typeof moduleProgress.progressPercentage === 'number') {
                                        percentage = moduleProgress.progressPercentage;
                                      } else if (moduleProgress.completedItemsCount && moduleProgress.totalItems) {
                                        percentage = Math.round((moduleProgress.completedItemsCount / moduleProgress.totalItems) * 100);
                                      } else if (moduleProgress.completedItems && moduleProgress.totalItems) {
                                        percentage = Math.round((moduleProgress.completedItems.length / moduleProgress.totalItems) * 100);
                                      }
                                      
                                      console.log(`🎯 Progress calculation for ${module._id}:`, {
                                        progressPercentage: moduleProgress.progressPercentage,
                                        completedItemsCount: moduleProgress.completedItemsCount,
                                        totalItems: moduleProgress.totalItems,
                                        completedItems: moduleProgress.completedItems?.length,
                                        calculatedPercentage: percentage
                                      });
                                      
                                      return Math.min(100, Math.max(0, percentage));
                                    })()}%`
                                  }}
                                />
                              </div>
                              <div className="text-xs text-slate-400 font-medium">
                                {(() => {
                                  const completed = moduleProgress.completedItemsCount || moduleProgress.completedItems?.length || 0;
                                  const total = moduleProgress.totalItems || module.lessons?.length || 0;
                                  return `${completed}/${total} lessons completed`;
                                })()}
                              </div>
                            </div>
                          )}
                          
                          {/* Completion status for completed modules */}
                          {(moduleProgress?.isCompleted || 
                            moduleProgress?.progressPercentage >= 100 ||
                            (moduleProgress?.completedItemsCount >= moduleProgress?.totalItems && moduleProgress?.totalItems > 0) ||
                            moduleProgress?.completedAt !== null ||
                            (moduleProgress?.completedItems && moduleProgress.completedItems.length > 0 && 
                             moduleProgress.completedItems.length >= moduleProgress.totalItems)) && (
                            <div className="flex items-center gap-3 text-green-400">
                              <CheckCircle className="h-5 w-5" />
                              <span className="text-sm font-semibold">
                                {moduleProgress?.score !== undefined ? `Score: ${moduleProgress.score}%` : 'Completed'}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        {/* Action button */}
                        <Button 
                          variant={buttonState.variant}
                          className={`w-full h-12 rounded-2xl font-semibold text-lg transition-all duration-300 ${
                            buttonState.variant === 'default' 
                              ? "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg hover:shadow-indigo-500/25" 
                              : buttonState.variant === 'secondary'
                              ? "bg-slate-700/50 text-slate-300 border-slate-600/50 hover:bg-slate-600/50"
                              : "bg-slate-600/50 text-slate-400 border-slate-600/50"
                          }`}
                          disabled={buttonState.disabled}
                          onClick={() => handleModuleClick(module)}
                        >
                          {buttonState.text}
                          <ButtonIcon className="h-5 w-5 ml-2" />
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              
              {/* EMPTY STATE: Show message if no modules are found */}
              {modules.length === 0 && (
                <div className="text-center py-20">
                  <div className="h-24 w-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 flex items-center justify-center">
                    <BookOpen className="h-12 w-12 text-indigo-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">No modules found</h3>
                  <p className="text-slate-300 text-lg max-w-md mx-auto">
                    There are no learning modules available at the moment. Check back later for new content!
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Discover;
