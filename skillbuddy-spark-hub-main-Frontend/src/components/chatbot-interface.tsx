import { useState } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { sendChatMessage } from "@/services/api";

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const initialMessages: Message[] = [
  {
    id: 1,
    text: "Hi there! I'm your SkillBuddy AI assistant. I'm here to help you discover new skills, find learning paths, and guide you through your educational journey. What would you like to learn about today?",
    isUser: false,
    timestamp: new Date(),
  },
];

const suggestedQuestions = [
  "What skills should I learn for web development?",
  "Show me beginner-friendly coding challenges",
  "Help me find internship opportunities",
  "What are the trending tech skills?",
];

export function ChatbotInterface() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    try {
      // Call real AI API
      const response = await sendChatMessage(inputValue, "demo-user");
      
      const aiResponse: Message = {
        id: messages.length + 2,
        text: response.response,
        isUser: false,
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      
      // Fallback response
      const errorResponse: Message = {
        id: messages.length + 2,
        text: "I'm sorry, I'm having trouble connecting right now. Please try again later. In the meantime, feel free to explore our learning modules and CTF challenges!",
        isUser: false,
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestedQuestion = (question: string) => {
    setInputValue(question);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Enhanced Header */}
      <div className="flex items-center justify-between p-8 border-b border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <Bot className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">SkillBuddy AI</h1>
            <p className="text-slate-300 font-medium">Your intelligent learning companion</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm text-slate-300 bg-green-500/20 px-4 py-3 rounded-2xl border border-green-500/30">
          <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
          <Sparkles className="h-5 w-5 text-green-400" />
          <span className="font-semibold">Online</span>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-8">
        <div className="space-y-8 max-w-4xl mx-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-4 animate-fade-in ${
                message.isUser ? "justify-end" : "justify-start"
              }`}
            >
              {!message.isUser && (
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 mt-1 shadow-lg">
                  <Bot className="h-6 w-6 text-white" />
                </div>
              )}
              
              <Card className={`max-w-2xl p-6 shadow-lg rounded-2xl ${
                message.isUser 
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white ml-20 border-indigo-500/20" 
                  : "bg-slate-800/40 backdrop-blur-xl mr-20 border-slate-700/50"
              }`}>
                <p className="text-base leading-relaxed font-medium">{message.text}</p>
                <p className={`text-xs mt-4 font-medium ${
                  message.isUser 
                    ? "text-white/70" 
                    : "text-slate-400"
                }`}>
                  {message.timestamp.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </Card>

              {message.isUser && (
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center shrink-0 mt-1 shadow-lg">
                  <User className="h-6 w-6 text-white" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-4 animate-fade-in">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 mt-1 shadow-lg">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <Card className="max-w-2xl p-6 shadow-lg rounded-2xl border-slate-700/50 bg-slate-800/40 backdrop-blur-xl mr-20">
                <div className="flex items-center gap-4">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse"></div>
                    <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse delay-75"></div>
                    <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse delay-150"></div>
                  </div>
                  <span className="text-sm text-slate-300 font-semibold">AI is thinking...</span>
                </div>
              </Card>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Enhanced Suggested Questions */}
      {messages.length === 1 && (
        <div className="px-8 pb-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <p className="text-slate-300 font-semibold mb-6">💡 Try asking me:</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {suggestedQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSuggestedQuestion(question)}
                  className="text-sm rounded-2xl border-slate-600/50 bg-slate-800/40 text-slate-300 hover:bg-gradient-to-r hover:from-indigo-500 hover:to-purple-600 hover:text-white hover:border-indigo-500/50 transition-all duration-300 p-6 h-auto text-left justify-start"
                >
                  <span className="font-semibold">{question}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Input */}
      <div className="p-8 border-t border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Input
                placeholder="Ask me anything about skills, learning, or career opportunities..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                className="min-h-[60px] resize-none rounded-2xl border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400 shadow-lg focus:shadow-xl focus:border-indigo-500 transition-all duration-300 text-base"
              />
            </div>
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping}
              className="h-[60px] w-[60px] rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg hover:shadow-indigo-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-6 w-6" />
            </Button>
          </div>
          <div className="mt-4 text-center">
            <p className="text-xs text-slate-400">
              Press <kbd className="px-3 py-1 bg-slate-700/50 rounded text-xs text-slate-300">Enter</kbd> to send, <kbd className="px-3 py-1 bg-slate-700/50 rounded text-xs text-slate-300">Shift + Enter</kbd> for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}