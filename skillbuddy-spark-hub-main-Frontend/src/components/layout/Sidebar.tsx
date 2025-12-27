/**
 * SIDEBAR COMPONENT - Sidebar.tsx
 * 
 * This component creates the main navigation sidebar for the SkillBuddy app.
 * It provides navigation links to all major sections of the application.
 * 
 * Features:
 * - Collapsible sidebar (can be minimized to show only icons)
 * - Active route highlighting (shows which page you're currently on)
 * - Navigation items with icons and descriptions
 * - User profile section at the bottom
 * - Responsive design that works on mobile and desktop
 * - Consistent styling with the rest of the app
 */

// Import React Router hooks for navigation and detecting current page
import { NavLink, useLocation } from "react-router-dom";

// Import icons from Lucide React icon library
import { 
  MessageCircle,  // Chat/message icon for Chatbot section
  BookOpen,       // Book icon for Discover Skills section
  Trophy,         // Trophy icon for CTFs section
  Briefcase,      // Briefcase icon for Jobs & Opportunities section
  User,           // User icon for Profile section
  GraduationCap,  // Graduation cap for the app logo
  Route           // Route/path icon for learning paths
} from "lucide-react";

// Import UI components from our shadcn/ui component library
import {
  Sidebar as SidebarPrimitive,     // Main sidebar container
  SidebarContent,                  // Content area inside sidebar
  SidebarGroup,                    // Groups of navigation items
  SidebarGroupContent,             // Content within a group
  SidebarGroupLabel,               // Label/title for a group
  SidebarMenu,                     // Menu container
  SidebarMenuButton,               // Individual menu button
  SidebarMenuItem,                 // Individual menu item wrapper
  useSidebar,                      // Hook to get sidebar state (collapsed/expanded)
} from "@/components/ui/sidebar";

/**
 * NAVIGATION ITEMS CONFIGURATION
 * 
 * This array defines all the navigation items in our sidebar.
 * Each item has:
 * - title: The display name
 * - url: The route/path to navigate to
 * - icon: The React component for the icon
 * - description: Subtitle text shown in expanded mode
 */
const navigationItems = [
  { 
    title: "Chatbot", 
    url: "/chatbot", 
    icon: MessageCircle,
    description: "AI Assistant"
  },
  { 
    title: "Discover Skills", 
    url: "/discover", 
    icon: BookOpen,
    description: "Learning Modules & Paths"
  },
  { 
    title: "CTFs", 
    url: "/ctfs", 
    icon: Trophy,
    description: "Capture the Flag Challenges"
  },
  { 
    title: "Jobs & Opportunities", 
    url: "/jobs", 
    icon: Briefcase,
    description: "Internships, Jobs & Scholarships"
  },
  { 
    title: "Profile", 
    url: "/profile", 
    icon: User,
    description: "Your Progress & Details"
  },
];

/**
 * SIDEBAR COMPONENT
 * 
 * This is the main sidebar component that renders the navigation menu
 * and handles the visual state of the sidebar (collapsed/expanded)
 */
export function Sidebar() {
  
  // HOOKS: Get data we need from React and React Router
  
  // useSidebar: Get the current state of the sidebar (collapsed or expanded)
  const { state } = useSidebar();
  
  // useLocation: Get information about the current page/route
  const location = useLocation();
  const currentPath = location.pathname; // The current URL path (like "/profile")
  
  // isCollapsed: Boolean to check if sidebar is in collapsed (mini) mode
  const isCollapsed = state === "collapsed";

  /**
   * HELPER FUNCTION: Check if a navigation item is currently active
   * 
   * @param {string} path - The path to check (like "/discover")
   * @returns {boolean} - True if this path is the current active page
   */
  const isActive = (path: string) => {
    // Special case: Chatbot page should only be active for exact match
    if (path === "/chatbot") return currentPath === "/chatbot";
    
    // For other pages: active if current path starts with this path
    // Example: "/discover/modules" would make "/discover" active
    return currentPath.startsWith(path);
  };

  /**
   * HELPER FUNCTION: Get CSS classes for navigation items
   * 
   * @param {string} path - The path for this navigation item
   * @returns {string} - The CSS class string with appropriate styling
   */
  const getNavClasses = (path: string) => {
    // Base styles that apply to all navigation buttons
    const baseClasses = "w-full justify-start gap-3 h-12 rounded-xl transition-all duration-200 font-medium";
    
    // If this navigation item is active (current page)
    if (isActive(path)) {
      return `${baseClasses} bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg hover:from-indigo-600 hover:to-purple-700`;
    }
    
    // If this navigation item is not active
    return `${baseClasses} hover:bg-muted/50 text-muted-foreground hover:text-foreground hover:shadow-sm`;
  };

  // RENDER: Return the JSX that creates the sidebar UI
  return (
    // Main sidebar container with enhanced professional styling
    <SidebarPrimitive className="border-r border-border/50 bg-card/80 backdrop-blur-md shadow-lg">
      
      {/* Sidebar content wrapper with enhanced padding */}
      <SidebarContent className="px-5 py-6">
        
        {/* APP HEADER/LOGO SECTION */}
        <div className="mb-8">
          <div className="flex items-center gap-3 px-2">
            
            {/* App logo: Enhanced gradient circle with graduation cap icon */}
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            
            {/* App name and tagline (only shown when sidebar is expanded) */}
            {!isCollapsed && (
              <div>
                <h2 className="text-xl font-bold text-foreground tracking-tight">SkillBuddy</h2>
                <p className="text-xs text-muted-foreground font-medium">Learn & Grow</p>
              </div>
            )}
          </div>
        </div>

        {/* NAVIGATION SECTION */}
        <SidebarGroup>
          
          {/* Section label (only shown when sidebar is expanded) */}
          <SidebarGroupLabel className="text-xs font-medium text-muted-foreground mb-4">
            {!isCollapsed && "Navigation"}
          </SidebarGroupLabel>
          
          {/* Navigation menu container */}
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              
              {/* Loop through each navigation item and create a menu button */}
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  
                  {/* Menu button wrapper - asChild means the NavLink becomes the button */}
                  <SidebarMenuButton asChild className="p-0">
                    
                    {/* Navigation link - handles routing and active state */}
                    <NavLink 
                      to={item.url}                      // Where to navigate when clicked
                      className={getNavClasses(item.url)}  // CSS classes for styling
                      title={isCollapsed ? item.title : undefined}  // Tooltip when collapsed
                    >
                      
                      {/* Icon for this navigation item */}
                      <item.icon className="h-5 w-5 shrink-0" />
                      
                      {/* Text content (only shown when sidebar is expanded) */}
                      {!isCollapsed && (
                        <div className="flex-1 min-w-0">
                          {/* Main title */}
                          <div className="font-medium text-sm">{item.title}</div>
                          {/* Description/subtitle */}
                          <div className="text-xs opacity-70 truncate">{item.description}</div>
                        </div>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* USER PROFILE SECTION (bottom of sidebar) */}
        {/* Only shown when sidebar is expanded */}
        {!isCollapsed && (
          <div className="mt-auto pt-6 border-t border-border/50">
            
            {/* User info card */}
            <div className="flex items-center gap-3 px-3 py-4 rounded-xl bg-muted/30 border border-border/30 hover:bg-muted/50 transition-all duration-200">
              
              {/* User avatar: Enhanced gradient circle with user icon */}
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                <User className="h-4 w-4 text-white" />
              </div>
              
              {/* User details */}
              <div className="flex-1 min-w-0">
                {/* User name/type */}
                <div className="font-semibold text-sm text-foreground">Student</div>
                {/* User level/progress indicator */}
                <div className="text-xs text-muted-foreground font-medium">Level 3 Learner</div>
              </div>
            </div>
          </div>
        )}
        
      </SidebarContent>
    </SidebarPrimitive>
  );
}
