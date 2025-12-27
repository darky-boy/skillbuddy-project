/**
 * CTFS PAGE - CTFs.tsx
 * 
 * This page displays Capture the Flag (CTF) challenges for users to test their skills.
 * It fetches data from the backend API and provides a gamified learning experience with various difficulty levels.
 * 
 * Features:
 * - Fetches CTF challenges from backend API
 * - Grid layout of CTF challenges
 * - Difficulty levels and categories
 * - Progress tracking and scoring
 * - Search and filter functionality (placeholder)
 * - Loading and error states
 * - Consistent card-based design with challenge-specific styling
 */

// Import React hooks for state management and side effects
import { useState, useEffect } from "react";

// Import icons from Lucide React
import { 
  Trophy, 
  Clock, 
  Users, 
  Star, 
  Play,
  Lock,
  CheckCircle,
  AlertTriangle,
  Search,
  Filter,
  Flag,
  Target,
  Zap,
  Shield,
  Key,
  Globe,
  Database,
  Loader2,
  AlertCircle
} from "lucide-react";

// Import UI components from shadcn/ui
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Import API service and types
import { fetchCTFs, CTF, getDifficultyColor, isCTFActive, formatDate, ApiError } from "@/services/api";

/**
 * ICON MAPPING
 * 
 * Maps icon names from the backend to actual Lucide React components
 */
const iconMap: { [key: string]: any } = {
  'globe': Globe,
  'key': Key,
  'target': Target,
  'shield': Shield,
  'database': Database,
  'zap': Zap,
  'trophy': Trophy,
  'flag': Flag,
  'default': Shield
};

/**
 * HELPER FUNCTION: Get difficulty color
 * 
 * @param {string} difficulty - The difficulty level
 * @returns {string} - The appropriate color class
 */
const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case "Easy":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "Medium":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
    case "Hard":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
    case "Expert":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
  }
};

/**
 * HELPER FUNCTION: Get status icon
 * 
 * @param {string} status - The challenge status
 * @returns {React.Component} - The appropriate icon component
 */
const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed":
      return CheckCircle;
    case "locked":
      return Lock;
    case "available":
      return Play;
    default:
      return Play;
  }
};

/**
 * CTFS PAGE COMPONENT
 * 
 * This component renders the CTF challenges interface.
 * It fetches data from the backend API and handles loading and error states.
 */
const CTFs = () => {
  
  // STATE MANAGEMENT: Using React hooks to manage component data that changes
  
  // ctfs: Array of CTF challenges fetched from the API
  const [ctfs, setCtfs] = useState<CTF[]>([]);
  
  // loading: Boolean that shows/hides the loading spinner
  const [loading, setLoading] = useState(true);
  
  // error: String that contains error message if API call fails
  const [error, setError] = useState<string | null>(null);

  /**
   * API FETCH FUNCTION: Fetch CTF challenges from backend
   * 
   * This function uses the centralized API service to fetch CTF challenges.
   * It handles the response and updates the component state accordingly.
   */
  const loadCTFs = async () => {
    try {
      // Set loading state to true while fetching
      setLoading(true);
      setError(null);
      
      // Use the centralized API service to fetch CTFs
      const data = await fetchCTFs();
      
      // Update the ctfs state with the fetched data
      setCtfs(data || []);
      
    } catch (err) {
      // Handle any errors that occur during the API call
      console.error('Error fetching CTFs:', err);
      
      // Provide more specific error messages based on error type
      if (err instanceof ApiError) {
        if (err.status === 0) {
          setError('Unable to connect to the server. Please check your internet connection.');
        } else if (err.status >= 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(err.message || 'Failed to load CTFs');
        }
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      // Set loading state to false when the API call is complete
      setLoading(false);
    }
  };

  /**
   * USE EFFECT HOOK: Fetch CTFs when component mounts
   * 
   * This hook runs when the component first mounts and fetches the CTF challenges
   * from the backend API.
   */
  useEffect(() => {
    loadCTFs();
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

  // RENDER: Return the JSX that creates the CTF challenges interface
  return (
    // Main container: Full height with gradient background
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      
      {/* HEADER SECTION */}
      <div className="p-8 border-b border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto">
          
          {/* Page title and description */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg">
                <Trophy className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">CTF Challenges</h1>
                <p className="text-slate-300 text-lg">
                  Test your cybersecurity skills with hands-on challenges and competitions
                </p>
              </div>
            </div>
          </div>
          
          {/* Search and filter bar */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input
                placeholder="Search challenges, categories, or difficulty..."
                className="pl-12 h-12 rounded-2xl border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400 shadow-lg focus:shadow-xl focus:border-orange-500 transition-all duration-300"
              />
            </div>
            <Button variant="outline" className="h-12 px-6 rounded-2xl border-slate-600 bg-slate-700/50 text-white hover:bg-slate-600/50 hover:border-slate-500 transition-all duration-300">
              <Filter className="h-5 w-5 mr-2" />
              Filter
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
                <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
                <span className="text-slate-300 text-lg">Loading challenges...</span>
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
                    onClick={loadCTFs}
                  >
                    Try Again
                  </Button>
                </AlertDescription>
              </Alert>
            </div>
          )}
          
          {/* SUCCESS STATE: Show CTFs if data is loaded successfully */}
          {!loading && !error && (
            <>
              {/* CTF challenges grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                
                {/* Loop through each CTF challenge and create a card */}
                {ctfs.map((ctf) => {
                  const isActive = isCTFActive(ctf);
                  const totalPoints = ctf.tasks.reduce((sum, task) => sum + task.points, 0);
                  
                  return (
                    <Card 
                      key={ctf._id} 
                      className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-slate-700/50 bg-slate-800/40 backdrop-blur-xl overflow-hidden"
                    >
                      <CardHeader className="pb-6">
                        
                        {/* Challenge icon and status */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg group-hover:shadow-orange-500/25 transition-all duration-300">
                            <Trophy className="h-8 w-8 text-white" />
                          </div>
                          <div className="flex flex-col gap-2">
                            <Badge className={`${getDifficultyColor(ctf.tasks[0]?.difficulty || 'Easy')} font-semibold px-3 py-1`}>
                              {ctf.tasks[0]?.difficulty || 'Easy'}
                            </Badge>
                            <Badge 
                              variant={isActive ? "default" : "secondary"} 
                              className={`text-xs px-3 py-1 ${
                                isActive 
                                  ? "bg-green-500/20 text-green-300 border-green-500/30" 
                                  : "bg-slate-600/50 text-slate-400 border-slate-600/50"
                              }`}
                            >
                              {isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                        </div>
                        
                        {/* Challenge title and description */}
                        <CardTitle className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors mb-3">
                          {ctf.title}
                        </CardTitle>
                        <CardDescription className="text-slate-300 text-base leading-relaxed">
                          {ctf.description}
                        </CardDescription>
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        
                        {/* CTF metadata */}
                        <div className="mb-6 space-y-3">
                          {/* Total points */}
                          <div className="flex items-center gap-3 text-slate-300">
                            <Trophy className="h-5 w-5 text-orange-500" />
                            <span className="font-semibold text-lg">{totalPoints} points</span>
                          </div>
                          
                          {/* Number of tasks */}
                          <div className="flex items-center gap-3 text-slate-400">
                            <Target className="h-5 w-5 text-blue-400" />
                            <span className="text-sm">{ctf.tasks.length} challenges</span>
                          </div>
                          
                          {/* Participants */}
                          <div className="flex items-center gap-3 text-slate-400">
                            <Users className="h-5 w-5 text-green-400" />
                            <span className="text-sm">{ctf.currentParticipants}/{ctf.maxParticipants} participants</span>
                          </div>
                          
                          {/* Duration */}
                          <div className="flex items-center gap-3 text-slate-400">
                            <Clock className="h-5 w-5 text-purple-400" />
                            <span className="text-sm">
                              {formatDate(ctf.startDate)} - {formatDate(ctf.endDate)}
                            </span>
                          </div>
                        </div>
                        
                        {/* Action button */}
                        <Button 
                          className={`w-full h-12 rounded-2xl font-semibold text-lg transition-all duration-300 ${
                            isActive 
                              ? "bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 shadow-lg hover:shadow-orange-500/25" 
                              : "bg-slate-700/50 text-slate-500 border-slate-600/50"
                          }`}
                          disabled={!isActive}
                        >
                          {isActive ? (
                            <>
                              <Play className="h-5 w-5 mr-2" />
                              Join Challenge
                            </>
                          ) : (
                            <>
                              <Lock className="h-5 w-5 mr-2" />
                              Not Available
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              
              {/* EMPTY STATE: Show message if no CTFs are found */}
              {ctfs.length === 0 && (
                <div className="text-center py-20">
                  <div className="h-24 w-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-orange-500/20 to-red-600/20 flex items-center justify-center">
                    <Trophy className="h-12 w-12 text-orange-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">No CTFs found</h3>
                  <p className="text-slate-300 text-lg max-w-md mx-auto">
                    There are no CTF challenges available at the moment. Check back later for new competitions!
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

export default CTFs;
