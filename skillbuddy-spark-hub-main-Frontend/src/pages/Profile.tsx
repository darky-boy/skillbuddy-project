/**
 * PROFILE PAGE - Profile.tsx
 * 
 * This page displays the user's profile information, progress, and achievements.
 * It provides a comprehensive view of the user's learning journey and accomplishments.
 * 
 * Features:
 * - User profile information and avatar
 * - Learning progress and statistics
 * - Achievements and badges
 * - Recent activity and completed modules
 * - Settings and preferences (placeholder)
 * - Consistent card-based design
 * - Editable profile information
 */

// Import React hooks for state management and side effects
import { useState, useEffect } from "react";

// Import icons from Lucide React
import { 
  User, 
  Trophy, 
  BookOpen, 
  Clock, 
  Star, 
  Target, 
  Award, 
  Calendar,
  Edit,
  Settings,
  Download,
  Share,
  CheckCircle,
  TrendingUp,
  Shield,
  Code,
  Globe,
  MapPin,
  Save,
  X,
  Loader2,
  AlertCircle
} from "lucide-react";

// Import UI components from shadcn/ui
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Import API service and types
import { 
  getUserProfile, 
  createOrUpdateUser, 
  updateUserProfile, 
  User as UserType, 
  UserUpdateData,
  ApiError 
} from "@/services/api";
import { useUser } from "@/contexts/UserContext";

/**
 * DEFAULT USER DATA
 * 
 * Default values for new users
 */
const defaultUserProfile = {
  name: "New User",
  email: "user@example.com",
  level: 1,
  xp: 0,
  nextLevelXp: 1000,
  joinDate: new Date().toISOString(),
  avatar: null,
  bio: "Welcome to SkillBuddy! Start your learning journey today.",
  location: "",
  stats: {
    modulesCompleted: 0,
    totalHours: 0,
    ctfChallenges: 0,
    jobsApplied: 0,
    currentStreak: 0,
    longestStreak: 0
  }
};

/**
 * SAMPLE ACHIEVEMENTS DATA
 * These achievements are displayed based on user progress
 */
const getAchievements = (userProfile: UserType | null) => [
  {
    id: 1,
    title: "First Steps",
    description: "Completed your first learning module",
    icon: BookOpen,
    earned: (userProfile?.stats?.modulesCompleted || 0) >= 1,
    date: "2024-01-15"
  },
  {
    id: 2,
    title: "CTF Warrior",
    description: "Solved 5 CTF challenges",
    icon: Shield,
    earned: (userProfile?.stats?.ctfChallenges || 0) >= 5,
    date: "2024-02-10"
  },
  {
    id: 3,
    title: "Code Master",
    description: "Completed 10 coding modules",
    icon: Code,
    earned: (userProfile?.stats?.modulesCompleted || 0) >= 10,
    date: "2024-02-20"
  },
  {
    id: 4,
    title: "Streak Keeper",
    description: "Maintained a 7-day learning streak",
    icon: Clock,
    earned: (userProfile?.stats?.currentStreak || 0) >= 7,
    date: "2024-03-01"
  },
  {
    id: 5,
    title: "Web Developer",
    description: "Complete the full-stack web development path",
    icon: Globe,
    earned: (userProfile?.stats?.modulesCompleted || 0) >= 15,
    date: null
  },
  {
    id: 6,
    title: "Security Expert",
    description: "Solve 20 CTF challenges",
    icon: Shield,
    earned: (userProfile?.stats?.ctfChallenges || 0) >= 20,
    date: null
  }
];

/**
 * SAMPLE RECENT ACTIVITY DATA
 * These activities are generated based on user progress
 */
const getRecentActivity = (userProfile: UserType | null) => [
  {
    id: 1,
    type: "module",
    title: "React Hooks Deep Dive",
    description: "Completed module with 95% score",
    date: "2 hours ago",
    icon: BookOpen
  },
  {
    id: 2,
    type: "ctf",
    title: "Web Security Challenge",
    description: "Solved CTF challenge - 250 points",
    date: "1 day ago",
    icon: Shield
  },
  {
    id: 3,
    type: "job",
    title: "Applied to Frontend Developer",
    description: "Applied to TechCorp Inc. position",
    date: "3 days ago",
    icon: Target
  },
  {
    id: 4,
    type: "achievement",
    title: "Code Master Badge",
    description: "Earned new achievement",
    date: "1 week ago",
    icon: Award
  }
];

/**
 * PROFILE PAGE COMPONENT
 * 
 * This component renders the user profile interface with editing capabilities
 */
const Profile = () => {
  const { userId } = useUser();
  
  // State management
  const [userProfile, setUserProfile] = useState<UserType | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<UserUpdateData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load user profile on component mount
  useEffect(() => {
    const loadUserProfile = async () => {
      if (!userId) return;
      
      try {
        setLoading(true);
        setError(null);
        
        console.log('Loading profile for userId:', userId);
        const profile = await getUserProfile(userId);
        console.log('Profile loaded successfully:', profile);
        setUserProfile(profile);
      } catch (err) {
        console.error('Error loading user profile:', err);
        
        // If user doesn't exist, create a default profile
        if (err instanceof ApiError && err.status === 404) {
          console.log('User not found, creating new user...');
          try {
            const newUser = await createOrUpdateUser({
              userId,
              name: "Alex Johnson",
              email: "alex.johnson@email.com",
              bio: "Passionate about learning new technologies and building amazing projects. Currently focused on web development and cybersecurity.",
              location: "San Francisco, CA"
            });
            
            console.log('New user created:', newUser);
            setUserProfile(newUser.data);
          } catch (createErr) {
            console.error('Error creating user profile:', createErr);
            setError('Failed to create profile. Please try again.');
          }
        } else {
          console.error('Unexpected error:', err);
          setError('Failed to load profile');
        }
      } finally {
        setLoading(false);
      }
    };

    loadUserProfile();
  }, [userId]);

  // Handle edit mode toggle
  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel editing
      setEditData({});
      setIsEditing(false);
      setError(null);
    } else {
      // Start editing
      setEditData({
        name: userProfile?.name || '',
        email: userProfile?.email || '',
        bio: userProfile?.bio || '',
        location: userProfile?.location || '',
        avatar: userProfile?.avatar || ''
      });
      setIsEditing(true);
    }
  };

  // Handle input changes
  const handleInputChange = (field: keyof UserUpdateData, value: string) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle profile picture upload
  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }
      
      // Convert to base64 for preview and upload
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setEditData(prev => ({
          ...prev,
          avatar: result
        }));
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle save profile
  const handleSaveProfile = async () => {
    if (!userId || !userProfile) return;
    
    try {
      setSaving(true);
      setError(null);
      
      const result = await updateUserProfile(userId, editData);
      setUserProfile(result.data);
      setIsEditing(false);
      setEditData({});
      setSuccess('Profile updated successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error saving profile:', err);
      setError('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };


  // Calculate progress percentage for next level
  const progressPercentage = userProfile ? (userProfile.xp / userProfile.nextLevelXp) * 100 : 0;

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
          <span className="text-slate-300 text-lg">Loading profile...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !userProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    // Main container: Full height with gradient background
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      
      {/* HEADER SECTION */}
      <div className="p-8 border-b border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto">
          
          {/* Page title */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                <User className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">Profile</h1>
                <p className="text-slate-300 text-lg">
                  Manage your learning progress and achievements
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          
          {/* Success/Error Messages */}
          {success && (
            <Alert className="mb-6 border-green-500/50 bg-green-900/20">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription className="text-green-200">
                {success}
              </AlertDescription>
            </Alert>
          )}
          
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error}
              </AlertDescription>
            </Alert>
          )}
          
          {/* Profile Overview Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            
            {/* USER PROFILE CARD */}
            <Card className="lg:col-span-1 border-slate-700/50 bg-slate-800/40 backdrop-blur-xl">
              <CardHeader className="text-center pb-6">
                
                {/* User Avatar */}
                <div className="flex justify-center mb-6">
                  <Avatar className="h-32 w-32 border-4 border-slate-600/50">
                    <AvatarImage src={userProfile?.avatar || undefined} />
                    <AvatarFallback className="text-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-bold">
                      {userProfile?.name ? userProfile.name.split(' ').map(n => n[0]).join('') : 'NU'}
                    </AvatarFallback>
                  </Avatar>
                </div>
                
                {/* User Info - Editable */}
                {isEditing ? (
                  <div className="space-y-4">
                    {/* Profile Picture Upload */}
                    <div className="flex flex-col items-center space-y-3">
                      <div className="relative">
                        <Avatar className="h-24 w-24 border-4 border-slate-600/50">
                          <AvatarImage src={editData.avatar || userProfile?.avatar || undefined} />
                          <AvatarFallback className="text-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-bold">
                            {editData.name ? editData.name.split(' ').map(n => n[0]).join('') : userProfile?.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          id="avatar-upload"
                        />
                      </div>
                      <label 
                        htmlFor="avatar-upload" 
                        className="text-sm text-slate-300 hover:text-white cursor-pointer underline"
                      >
                        Change Profile Picture
                      </label>
                    </div>
                    
                    <Input
                      value={editData.name || ''}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Full Name"
                      className="text-center text-2xl font-bold bg-slate-700/50 border-slate-600 text-white"
                    />
                    <Input
                      value={editData.email || ''}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="Email"
                      className="text-center bg-slate-700/50 border-slate-600 text-slate-300"
                    />
                    <Textarea
                      value={editData.bio || ''}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="Tell us about yourself..."
                      className="bg-slate-700/50 border-slate-600 text-slate-300 min-h-[100px]"
                    />
                    <Input
                      value={editData.location || ''}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="Location"
                      className="bg-slate-700/50 border-slate-600 text-slate-300"
                    />
                  </div>
                ) : (
                  <>
                    <CardTitle className="text-2xl font-bold text-white mb-2">
                      {userProfile?.name || 'New User'}
                    </CardTitle>
                    <CardDescription className="text-slate-300 text-lg">
                      Level {userProfile?.level || 1} Learner
                    </CardDescription>
                    
                    {/* Bio */}
                    <p className="text-slate-300 mt-4 leading-relaxed">
                      {userProfile?.bio || 'Welcome to SkillBuddy! Start your learning journey today.'}
                    </p>
                    
                    {/* Location and Join Date */}
                    <div className="space-y-3 mt-6 text-slate-400">
                      {userProfile?.location && (
                        <div className="flex items-center justify-center gap-3">
                          <MapPin className="h-5 w-5 text-green-400" />
                          <span className="text-sm">{userProfile.location}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-center gap-3">
                        <Calendar className="h-5 w-5 text-blue-400" />
                        <span className="text-sm">
                          Joined {userProfile?.joinDate ? new Date(userProfile.joinDate).toLocaleDateString() : 'Recently'}
                        </span>
                      </div>
                    </div>
                  </>
                )}
                
                {/* Action Buttons */}
                <div className="flex gap-3 mt-6">
                  {isEditing ? (
                    <>
                      <Button 
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="flex-1 h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white"
                      >
                        {saving ? (
                          <>
                            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="h-5 w-5 mr-2" />
                            Save
                          </>
                        )}
                      </Button>
                      <Button 
                        onClick={handleEditToggle}
                        variant="outline"
                        className="h-12 px-6 rounded-2xl border-slate-600 bg-slate-700/50 text-white hover:bg-slate-600/50"
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </>
                  ) : (
                    <Button 
                      onClick={handleEditToggle}
                      className="w-full h-12 rounded-2xl border-slate-600 bg-slate-700/50 text-white hover:bg-slate-600/50 hover:border-slate-500 transition-all duration-300" 
                      variant="outline"
                    >
                      <Edit className="h-5 w-5 mr-2" />
                      Edit Profile
                    </Button>
                  )}
                </div>
              </CardHeader>
            </Card>
            
            {/* PROGRESS AND STATS CARDS */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Level Progress Card */}
              <Card className="border-slate-700/50 bg-slate-800/40 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-white text-xl">
                    <TrendingUp className="h-6 w-6 text-emerald-400" />
                    Learning Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-white">Level {userProfile?.level || 1}</span>
                      <span className="text-slate-300 font-medium">
                        {userProfile?.xp || 0} / {userProfile?.nextLevelXp || 1000} XP
                      </span>
                    </div>
                    <Progress value={progressPercentage} className="h-3 bg-slate-700" />
                    <p className="text-sm text-slate-400">
                      {(userProfile?.nextLevelXp || 1000) - (userProfile?.xp || 0)} XP until Level {(userProfile?.level || 1) + 1}
                    </p>
                  </div>
                </CardContent>
              </Card>
              
              {/* Statistics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <Card className="border-slate-700/50 bg-slate-800/40 backdrop-blur-xl hover:bg-slate-800/60 transition-all duration-300">
                  <CardContent className="p-6 text-center">
                    <BookOpen className="h-10 w-10 mx-auto mb-3 text-blue-400" />
                    <div className="text-3xl font-bold text-white">{userProfile?.stats?.modulesCompleted || 0}</div>
                    <div className="text-sm text-slate-400 font-medium">Modules</div>
                  </CardContent>
                </Card>
                
                <Card className="border-slate-700/50 bg-slate-800/40 backdrop-blur-xl hover:bg-slate-800/60 transition-all duration-300">
                  <CardContent className="p-6 text-center">
                    <Clock className="h-10 w-10 mx-auto mb-3 text-green-400" />
                    <div className="text-3xl font-bold text-white">{userProfile?.stats?.totalHours || 0}</div>
                    <div className="text-sm text-slate-400 font-medium">Hours</div>
                  </CardContent>
                </Card>
                
                <Card className="border-slate-700/50 bg-slate-800/40 backdrop-blur-xl hover:bg-slate-800/60 transition-all duration-300">
                  <CardContent className="p-6 text-center">
                    <Shield className="h-10 w-10 mx-auto mb-3 text-orange-400" />
                    <div className="text-3xl font-bold text-white">{userProfile?.stats?.ctfChallenges || 0}</div>
                    <div className="text-sm text-slate-400 font-medium">CTFs</div>
                  </CardContent>
                </Card>
                
                <Card className="border-slate-700/50 bg-slate-800/40 backdrop-blur-xl hover:bg-slate-800/60 transition-all duration-300">
                  <CardContent className="p-6 text-center">
                    <Target className="h-10 w-10 mx-auto mb-3 text-purple-400" />
                    <div className="text-3xl font-bold text-white">{userProfile?.stats?.jobsApplied || 0}</div>
                    <div className="text-sm text-slate-400 font-medium">Applications</div>
                  </CardContent>
                </Card>
                
                <Card className="border-slate-700/50 bg-slate-800/40 backdrop-blur-xl hover:bg-slate-800/60 transition-all duration-300">
                  <CardContent className="p-6 text-center">
                    <Clock className="h-10 w-10 mx-auto mb-3 text-yellow-400" />
                    <div className="text-3xl font-bold text-white">{userProfile?.stats?.currentStreak || 0}</div>
                    <div className="text-sm text-slate-400 font-medium">Day Streak</div>
                  </CardContent>
                </Card>
                
                <Card className="border-slate-700/50 bg-slate-800/40 backdrop-blur-xl hover:bg-slate-800/60 transition-all duration-300">
                  <CardContent className="p-6 text-center">
                    <Trophy className="h-10 w-10 mx-auto mb-3 text-emerald-400" />
                    <div className="text-3xl font-bold text-white">{userProfile?.stats?.longestStreak || 0}</div>
                    <div className="text-sm text-slate-400 font-medium">Best Streak</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
          
          {/* Achievements and Recent Activity Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* ACHIEVEMENTS CARD */}
            <Card className="border-slate-700/50 bg-slate-800/40 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-white text-xl">
                  <Award className="h-6 w-6 text-yellow-400" />
                  Achievements
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Your learning milestones and badges
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {getAchievements(userProfile).map((achievement) => (
                    <div 
                      key={achievement.id}
                      className={`flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${
                        achievement.earned 
                          ? "bg-green-500/10 border border-green-500/30 hover:bg-green-500/15" 
                          : "bg-slate-700/30 border border-slate-600/50 hover:bg-slate-700/50"
                      }`}
                    >
                      <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                        achievement.earned 
                          ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg" 
                          : "bg-slate-600/50 text-slate-400"
                      }`}>
                        <achievement.icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-white text-base">
                          {achievement.title}
                        </div>
                        <div className="text-sm text-slate-300 mt-1">
                          {achievement.description}
                        </div>
                        {achievement.earned && achievement.date && (
                          <div className="text-xs text-green-400 mt-2 font-medium">
                            Earned {new Date(achievement.date).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      {achievement.earned && (
                        <CheckCircle className="h-6 w-6 text-green-400" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* RECENT ACTIVITY CARD */}
            <Card className="border-slate-700/50 bg-slate-800/40 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-white text-xl">
                  <Clock className="h-6 w-6 text-blue-400" />
                  Recent Activity
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Your latest learning activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {getRecentActivity(userProfile).map((activity) => (
                    <div key={activity.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-700/30 border border-slate-600/50 hover:bg-slate-700/50 transition-all duration-300">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                        <activity.icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-white text-base">
                          {activity.title}
                        </div>
                        <div className="text-sm text-slate-300 mt-1">
                          {activity.description}
                        </div>
                        <div className="text-xs text-slate-400 mt-2 font-medium">
                          {activity.date}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
