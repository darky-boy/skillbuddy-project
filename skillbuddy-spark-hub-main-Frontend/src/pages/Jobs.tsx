/**
 * JOBS PAGE - Jobs.tsx
 * 
 * This page displays job opportunities, internships, and scholarships for users.
 * It fetches data from the backend API and provides a comprehensive view of career opportunities in tech and related fields.
 * 
 * Features:
 * - Fetches job opportunities from backend API
 * - Grid layout of job opportunities
 * - Job types (Full-time, Internship, Scholarship)
 * - Company information and requirements
 * - Search and filter functionality (placeholder)
 * - Loading and error states
 * - Consistent card-based design with job-specific styling
 */

// Import React hooks for state management and side effects
import { useState, useEffect } from "react";

// Import icons from Lucide React
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  DollarSign, 
  Users, 
  Star, 
  ExternalLink,
  Search,
  Filter,
  Building2,
  GraduationCap,
  Award,
  Calendar,
  Bookmark,
  Shield,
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
import { fetchJobs, Job, formatDate, ApiError } from "@/services/api";

/**
 * ICON MAPPING
 * 
 * Maps icon names from the backend to actual Lucide React components
 */
const iconMap: { [key: string]: any } = {
  'building2': Building2,
  'shield': Shield,
  'graduation-cap': GraduationCap,
  'award': Award,
  'briefcase': Briefcase,
  'default': Briefcase
};

/**
 * HELPER FUNCTION: Get job type color
 * 
 * @param {string} type - The job type
 * @returns {string} - The appropriate color class
 */
const getJobTypeColor = (type: string) => {
  switch (type) {
    case "Full-time":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "Internship":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "Scholarship":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
  }
};

/**
 * HELPER FUNCTION: Get job type icon
 * 
 * @param {string} type - The job type
 * @returns {React.Component} - The appropriate icon component
 */
const getJobTypeIcon = (type: string) => {
  switch (type) {
    case "Full-time":
      return Briefcase;
    case "Internship":
      return Users;
    case "Scholarship":
      return GraduationCap;
    default:
      return Briefcase;
  }
};

/**
 * JOBS PAGE COMPONENT
 * 
 * This component renders the jobs and opportunities interface.
 * It fetches data from the backend API and handles loading and error states.
 */
const Jobs = () => {
  
  // STATE MANAGEMENT: Using React hooks to manage component data that changes
  
  // jobs: Array of job opportunities fetched from the API
  const [jobs, setJobs] = useState<Job[]>([]);
  
  // loading: Boolean that shows/hides the loading spinner
  const [loading, setLoading] = useState(true);
  
  // error: String that contains error message if API call fails
  const [error, setError] = useState<string | null>(null);

  /**
   * API FETCH FUNCTION: Fetch job opportunities from backend
   * 
   * This function uses the centralized API service to fetch job opportunities.
   * It handles the response and updates the component state accordingly.
   */
  const loadJobs = async () => {
    try {
      // Set loading state to true while fetching
      setLoading(true);
      setError(null);
      
      // Use the centralized API service to fetch jobs
      const data = await fetchJobs();
      
      // Update the jobs state with the fetched data
      setJobs(data || []);
      
    } catch (err) {
      // Handle any errors that occur during the API call
      console.error('Error fetching jobs:', err);
      
      // Provide more specific error messages based on error type
      if (err instanceof ApiError) {
        if (err.status === 0) {
          setError('Unable to connect to the server. Please check your internet connection.');
        } else if (err.status >= 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(err.message || 'Failed to load jobs');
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
   * USE EFFECT HOOK: Fetch jobs when component mounts
   * 
   * This hook runs when the component first mounts and fetches the job opportunities
   * from the backend API.
   */
  useEffect(() => {
    loadJobs();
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

  // RENDER: Return the JSX that creates the jobs and opportunities interface
  return (
    // Main container: Full height with gradient background
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      
      {/* HEADER SECTION */}
      <div className="p-8 border-b border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto">
          
          {/* Page title and description */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <Briefcase className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">Jobs & Opportunities</h1>
                <p className="text-slate-300 text-lg">
                  Discover internships, full-time positions, and scholarships in tech and related fields
                </p>
              </div>
            </div>
          </div>
          
          {/* Search and filter bar */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input
                placeholder="Search jobs, companies, or locations..."
                className="pl-12 h-12 rounded-2xl border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400 shadow-lg focus:shadow-xl focus:border-blue-500 transition-all duration-300"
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
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                <span className="text-slate-300 text-lg">Loading opportunities...</span>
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
                    onClick={loadJobs}
                  >
                    Try Again
                  </Button>
                </AlertDescription>
              </Alert>
            </div>
          )}
          
          {/* SUCCESS STATE: Show jobs if data is loaded successfully */}
          {!loading && !error && (
            <>
              {/* Job opportunities grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                
                {/* Loop through each job opportunity and create a card */}
                {jobs.map((job) => (
                  <Card 
                    key={job._id} 
                    className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 border-slate-700/50 bg-slate-800/40 backdrop-blur-xl overflow-hidden"
                  >
                    <CardHeader className="pb-6">
                      
                      {/* Company icon and job type */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:shadow-blue-500/25 transition-all duration-300">
                          <Briefcase className="h-8 w-8 text-white" />
                        </div>
                        <Badge className={`${getJobTypeColor(job.employmentType)} font-semibold px-3 py-1`}>
                          {job.employmentType}
                        </Badge>
                      </div>
                      
                      {/* Job title and company */}
                      <CardTitle className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors mb-3">
                        {job.title}
                      </CardTitle>
                      <CardDescription className="text-slate-300 text-base leading-relaxed">
                        {job.company}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      
                      {/* Job metadata */}
                      <div className="mb-6 space-y-3">
                        {/* Location */}
                        <div className="flex items-center gap-3 text-slate-300">
                          <MapPin className="h-5 w-5 text-green-400" />
                          <span className="text-sm font-medium">
                            {job.location} {job.isRemote && '(Remote)'}
                          </span>
                        </div>
                        
                        {/* Experience level */}
                        <div className="flex items-center gap-3 text-slate-400">
                          <Star className="h-5 w-5 text-yellow-400" />
                          <span className="text-sm">{job.experienceLevel} Level</span>
                        </div>
                        
                        {/* Salary range */}
                        {job.salary && (job.salary.min || job.salary.max) && (
                          <div className="flex items-center gap-3 text-slate-400">
                            <DollarSign className="h-5 w-5 text-green-400" />
                            <span className="text-sm">
                              {job.salary.min && job.salary.max 
                                ? `${job.salary.min} - ${job.salary.max} ${job.salary.currency}`
                                : job.salary.min 
                                  ? `${job.salary.min}+ ${job.salary.currency}`
                                  : `Up to ${job.salary.max} ${job.salary.currency}`
                              }
                            </span>
                          </div>
                        )}
                        
                        {/* Application deadline */}
                        {job.applicationDeadline && (
                          <div className="flex items-center gap-3 text-slate-400">
                            <Calendar className="h-5 w-5 text-purple-400" />
                            <span className="text-sm">
                              Apply by {formatDate(job.applicationDeadline)}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {/* Skills */}
                      {job.skills && job.skills.length > 0 && (
                        <div className="mb-6">
                          <div className="flex flex-wrap gap-2">
                            {job.skills.slice(0, 3).map((skill, index) => (
                              <Badge key={index} variant="outline" className="text-xs border-slate-600/50 text-slate-300 bg-slate-700/30">
                                {skill}
                              </Badge>
                            ))}
                            {job.skills.length > 3 && (
                              <Badge variant="outline" className="text-xs border-slate-600/50 text-slate-400 bg-slate-700/30">
                                +{job.skills.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {/* Action button */}
                      <Button 
                        className={`w-full h-12 rounded-2xl font-semibold text-lg transition-all duration-300 ${
                          job.isActive 
                            ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-blue-500/25" 
                            : "bg-slate-700/50 text-slate-500 border-slate-600/50"
                        }`}
                        onClick={() => window.open(`mailto:${job.contactEmail}?subject=Application for ${job.title}`, '_blank')}
                        disabled={!job.isActive}
                      >
                        {job.isActive ? 'Apply Now' : 'No Longer Available'}
                        <ExternalLink className="h-5 w-5 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              {/* EMPTY STATE: Show message if no jobs are found */}
              {jobs.length === 0 && (
                <div className="text-center py-20">
                  <div className="h-24 w-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 flex items-center justify-center">
                    <Briefcase className="h-12 w-12 text-blue-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">No opportunities found</h3>
                  <p className="text-slate-300 text-lg max-w-md mx-auto">
                    There are no job opportunities available at the moment. Check back later for new positions!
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

export default Jobs;
