import { 
  MessageCircle, 
  BookOpen, 
  Trophy, 
  Briefcase, 
  User,
  GraduationCap,
  Route
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const navigationItems = [
  { 
    title: "ChatBOT", 
    url: "/", 
    icon: MessageCircle,
    description: "AI Assistant"
  },
  { 
    title: "Discover Skills", 
    url: "/discover", 
    icon: BookOpen,
    description: "Learning Modules & Paths",
    subItems: [
      { title: "Learning Modules", url: "/discover/modules", icon: GraduationCap },
      { title: "Learning Paths", url: "/discover/paths", icon: Route }
    ]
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

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const isCollapsed = state === "collapsed";

  const isActive = (path: string) => {
    if (path === "/") return currentPath === "/";
    return currentPath.startsWith(path);
  };

  const getNavClasses = (path: string) => {
    const baseClasses = "w-full justify-start gap-3 h-12 rounded-xl transition-all duration-200";
    if (isActive(path)) {
      return `${baseClasses} bg-primary text-primary-foreground shadow-soft`;
    }
    return `${baseClasses} hover:bg-muted text-muted-foreground hover:text-foreground`;
  };

  return (
    <Sidebar className="border-r-0 bg-card shadow-card">
      <SidebarContent className="px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 px-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            {!isCollapsed && (
              <div>
                <h2 className="text-lg font-bold text-foreground">SkillBuddy</h2>
                <p className="text-xs text-muted-foreground">Learn & Grow</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium text-muted-foreground mb-4">
            {!isCollapsed && "Navigation"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="p-0">
                    <NavLink 
                      to={item.url} 
                      className={getNavClasses(item.url)}
                      title={isCollapsed ? item.title : undefined}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      {!isCollapsed && (
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm">{item.title}</div>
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

        {/* User section at bottom */}
        {!isCollapsed && (
          <div className="mt-auto pt-6 border-t border-border">
            <div className="flex items-center gap-3 px-2 py-3 rounded-xl bg-muted/50">
              <div className="h-8 w-8 rounded-full bg-gradient-primary flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-foreground">Student</div>
                <div className="text-xs text-muted-foreground">Level 3 Learner</div>
              </div>
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}