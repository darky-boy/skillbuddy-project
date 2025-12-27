/**
 * CHATBOT PAGE - Chatbot.tsx
 * 
 * This page component wraps the ChatbotInterface component and provides
 * the main AI assistant functionality for the SkillBuddy app.
 * 
 * Features:
 * - Full-height chat interface
 * - AI assistant for learning guidance
 * - Message history and typing indicators
 * - Suggested questions for quick interactions
 * - Consistent styling with the rest of the app
 */

// Import the existing ChatbotInterface component
import { ChatbotInterface } from "@/components/chatbot-interface";

/**
 * CHATBOT PAGE COMPONENT
 * 
 * This component renders the chatbot interface as a full page.
 * It's wrapped by the Layout component which provides the sidebar navigation.
 */
const Chatbot = () => {
  return (
    // Main container: Full height with professional dark background
    <div className="flex flex-col h-full relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Enhanced Animated Background */}
      <div className="absolute inset-0">
        {/* Floating geometric shapes with enhanced animations */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-xl animate-gentle-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-purple-500/10 rounded-full blur-xl animate-float"></div>
        <div className="absolute bottom-32 left-1/4 w-40 h-40 bg-indigo-500/5 rounded-full blur-2xl animate-gentle-pulse delay-2000"></div>
        <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-purple-500/8 rounded-full blur-xl animate-float delay-3000"></div>
        
        {/* Additional floating elements */}
        <div className="absolute top-1/3 left-1/2 w-16 h-16 bg-indigo-500/8 rounded-full blur-lg animate-float delay-1000"></div>
        <div className="absolute bottom-1/3 right-1/4 w-20 h-20 bg-purple-500/6 rounded-full blur-lg animate-gentle-pulse delay-4000"></div>
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
        
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-slate-900/10"></div>
        
        {/* Radial gradient for depth */}
        <div className="absolute inset-0 bg-radial-gradient from-indigo-500/5 via-transparent to-transparent"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        <ChatbotInterface />
      </div>
    </div>
  );
};

export default Chatbot;
