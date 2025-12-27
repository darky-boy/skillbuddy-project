/**
 * LAYOUT COMPONENT - Layout.tsx
 * 
 * This component provides the main layout structure for all pages in the SkillBuddy app.
 * It includes the sidebar navigation and a main content area where page content is rendered.
 * 
 * Features:
 * - Responsive sidebar layout
 * - Header with sidebar toggle button
 * - Main content area that adapts to sidebar state
 * - Consistent styling across all pages
 * - Mobile-friendly design
 */

// Import React Router hook for getting current location
import { useLocation } from "react-router-dom";

// Import icons from Lucide React
import { Menu } from "lucide-react";

// Import UI components from shadcn/ui
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

// Import our custom components
import { Sidebar } from "./Sidebar";

/**
 * LAYOUT COMPONENT PROPS
 * 
 * This interface defines what props the Layout component expects
 */
interface LayoutProps {
  children: React.ReactNode; // The page content to render in the main area
}

/**
 * LAYOUT COMPONENT
 * 
 * This is the main layout wrapper that provides the sidebar and content structure
 * for all pages in the application
 */
export function Layout({ children }: LayoutProps) {
  
  // HOOKS: Get data we need from React Router
  
  // useLocation: Get information about the current page/route
  const location = useLocation();
  
  /**
   * HELPER FUNCTION: Get page title based on current route
   * 
   * @returns {string} - The title to display in the header
   */
  const getPageTitle = () => {
    const path = location.pathname;
    
    // Map routes to their display titles
    switch (path) {
      case "/chatbot":
        return "AI Assistant";
      case "/discover":
        return "Discover Skills";
      case "/ctfs":
        return "CTF Challenges";
      case "/jobs":
        return "Jobs & Opportunities";
      case "/profile":
        return "Profile";
      default:
        return "SkillBuddy";
    }
  };

  /**
   * HELPER FUNCTION: Get page description based on current route
   * 
   * @returns {string} - The description to display in the header
   */
  const getPageDescription = () => {
    const path = location.pathname;
    
    // Map routes to their descriptions
    switch (path) {
      case "/chatbot":
        return "Ask me anything about learning!";
      case "/discover":
        return "Explore learning modules and paths";
      case "/ctfs":
        return "Test your skills with challenges";
      case "/jobs":
        return "Find internships and opportunities";
      case "/profile":
        return "View your progress and achievements";
      default:
        return "Your learning companion";
    }
  };

  // RENDER: Return the JSX that creates the layout structure
  return (
    // SidebarProvider: Manages the sidebar state (open/closed) for the entire app
    <SidebarProvider>
      {/* Main container: Full height, flexbox layout, fills entire width */}
      <div className="min-h-screen flex w-full bg-background">
        
        {/* LEFT SIDE: Navigation sidebar component */}
        <Sidebar />
        
        {/* RIGHT SIDE: Main content area */}
        <div className="flex-1 flex flex-col">
          
          {/* TOP BAR: Professional header with enhanced styling */}
          <header className="h-16 flex items-center justify-between px-6 border-b border-border/50 bg-card/20 backdrop-blur-md sticky top-0 z-40">
            
            {/* LEFT SIDE OF HEADER: Sidebar toggle button and title */}
            <div className="flex items-center gap-4">
              
              {/* Hamburger menu button: toggles sidebar open/closed */}
              <SidebarTrigger className="h-9 w-9 rounded-xl hover:bg-muted/50 transition-all duration-200 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background">
                <Menu className="h-4 w-4" />
              </SidebarTrigger>
              
              {/* Page title and description (hidden on mobile screens) */}
              <div className="hidden sm:block">
                <h1 className="text-xl font-semibold text-foreground tracking-tight">
                  {getPageTitle()}
                </h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {getPageDescription()}
                </p>
              </div>
            </div>
          </header>

          {/* MAIN CONTENT AREA: Where page content is rendered */}
          <main className="flex-1 flex flex-col bg-background/50">
            {/* This is where the page content (children) gets rendered */}
            {children}
          </main>
          
        </div>
      </div>
    </SidebarProvider>
  );
}
