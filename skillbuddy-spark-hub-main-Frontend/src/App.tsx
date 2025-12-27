/**
 * APP COMPONENT - App.tsx
 * 
 * This is the root component of the SkillBuddy application.
 * It sets up the routing, global providers, and defines all the routes.
 * 
 * Features:
 * - React Router for navigation between pages
 * - TanStack Query for data fetching
 * - Toast notifications (Sonner and shadcn/ui toasters)
 * - Tooltip provider for UI components
 * - Layout wrapper for consistent page structure
 */

// Import React Router components for navigation
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Import global providers and UI components
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Import layout component
import { Layout } from "@/components/layout/Layout";

// Import page components
import Chatbot from "./pages/Chatbot";
import Discover from "./pages/Discover";
import ModuleStudy from "./pages/ModuleStudy";
import CTFs from "./pages/CTFs";
import Jobs from "./pages/Jobs";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

// API test utility removed during cleanup

// Import user context
import { UserProvider } from "./contexts/UserContext";

// Create a new QueryClient instance for TanStack Query
const queryClient = new QueryClient();

/**
 * APP COMPONENT
 * 
 * This is the main component that renders the entire application
 */
const App = () => {
  // Development API testing removed during cleanup

  return (
  // QueryClientProvider: Provides React Query functionality to all child components
  <QueryClientProvider client={queryClient}>
    {/* UserProvider: Provides user context for authentication and progress tracking */}
    <UserProvider>
      {/* TooltipProvider: Enables tooltip functionality for shadcn/ui components */}
      <TooltipProvider>
        {/* Toast notifications: Two different toast systems for flexibility */}
        <Toaster />
        <Sonner />
        
        {/* BrowserRouter: Enables client-side routing with future flags */}
        <BrowserRouter future={{ 
          v7_startTransition: true, 
          v7_relativeSplatPath: true 
        }}>
        <Routes>
          {/* Redirect root path to chatbot */}
          <Route path="/" element={<Navigate to="/chatbot" replace />} />
          
          {/* Chatbot page - Main AI assistant interface */}
          <Route 
            path="/chatbot" 
            element={
              <Layout>
                <Chatbot />
              </Layout>
            } 
          />
          
          {/* Discover Skills page - Learning modules and paths */}
          <Route 
            path="/discover" 
            element={
              <Layout>
                <Discover />
              </Layout>
            } 
          />
          
          {/* Module Study page - Interactive learning experience */}
          <Route 
            path="/module/:moduleId" 
            element={<ModuleStudy />} 
          />
          
          {/* CTFs page - Capture the Flag challenges */}
          <Route 
            path="/ctfs" 
            element={
              <Layout>
                <CTFs />
              </Layout>
            } 
          />
          
          {/* Jobs & Opportunities page - Internships and job listings */}
          <Route 
            path="/jobs" 
            element={
              <Layout>
                <Jobs />
              </Layout>
            } 
          />
          
          {/* Profile page - User progress and details */}
          <Route 
            path="/profile" 
            element={
              <Layout>
                <Profile />
              </Layout>
            } 
          />
          
          {/* 404 Not Found page - Catch-all route for invalid URLs */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </UserProvider>
  </QueryClientProvider>
  );
};

export default App;
