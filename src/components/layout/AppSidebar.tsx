import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  Building2,
  LogOut,
  ChevronRight
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

const navigationItems = [
  { 
    title: "Dashboard", 
    url: "/dashboard", 
    icon: LayoutDashboard,
    description: "Overview and analytics"
  },
  { 
    title: "Customers", 
    url: "/dashboard/customers", 
    icon: Users,
    description: "Manage customer accounts"
  },
  { 
    title: "Settings", 
    url: "/dashboard/settings", 
    icon: Settings,
    description: "Application settings"
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const { logout, session } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;

  const collapsed = state === "collapsed";

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return currentPath === '/dashboard';
    }
    return currentPath.startsWith(path);
  };

  const getNavClassName = (path: string) => {
    const baseClasses = "w-full justify-start transition-smooth group";
    const activeClasses = "bg-primary text-primary-foreground shadow-sm";
    const inactiveClasses = "hover:bg-accent hover:text-accent-foreground";
    
    return `${baseClasses} ${isActive(path) ? activeClasses : inactiveClasses}`;
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <Sidebar
      className={`${collapsed ? "w-16" : "w-64"} transition-all duration-300 bg-card border-r`}
      collapsible="icon"
    >
      {/* Header */}
      <SidebarHeader className="border-b bg-gradient-to-r from-primary/5 to-primary/10">
        <div className={`flex items-center gap-3 p-4 ${collapsed ? 'justify-center' : ''}`}>
          <div className="flex items-center justify-center w-10 h-10 bg-gradient-primary rounded-xl shadow-primary">
            <Building2 className="w-5 h-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <h2 className="text-lg font-bold text-foreground">Banking Admin</h2>
              <p className="text-xs text-muted-foreground">Management Panel</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? "sr-only" : ""}>
            Navigation
          </SidebarGroupLabel>
          
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end={item.url === '/dashboard'}
                      className={getNavClassName(item.url)}
                    >
                      <item.icon className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4 mr-3'} flex-shrink-0`} />
                      {!collapsed && (
                        <div className="flex flex-col items-start flex-1 min-w-0">
                          <span className="font-medium truncate">{item.title}</span>
                          <span className="text-xs text-muted-foreground truncate group-hover:text-accent-foreground/70">
                            {item.description}
                          </span>
                        </div>
                      )}
                      {!collapsed && isActive(item.url) && (
                        <ChevronRight className="w-4 h-4 ml-auto opacity-60" />
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="border-t p-2">
        <div className={`flex items-center gap-3 p-2 ${collapsed ? 'justify-center' : ''}`}>
          {!collapsed && (
            <div className="flex flex-col flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {session?.user.name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {session?.user.email}
              </p>
            </div>
          )}
          <Button
            variant="ghost"
            size={collapsed ? "sm" : "sm"}
            onClick={handleLogout}
            className="flex-shrink-0 hover:bg-destructive/10 hover:text-destructive transition-smooth"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && <span className="ml-2">Logout</span>}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}