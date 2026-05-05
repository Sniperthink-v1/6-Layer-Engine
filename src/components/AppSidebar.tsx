import { LayoutDashboard, Table2, TrendingUp, BarChart3, Bell, FileText, BookOpen } from "lucide-react";
import { NavLink } from "@/components/NavLink";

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

const items = [
  { title: "Input Layer", url: "/input-layer", icon: BookOpen },
  { title: "KPIs", url: "/", icon: LayoutDashboard },
  { title: "Data Grid", url: "/data-grid", icon: Table2 },
  { title: "Predictions", url: "/predictions", icon: TrendingUp },
  { title: "Projections", url: "/projections", icon: BarChart3 },
  { title: "Alerts", url: "/alerts", icon: Bell },
  { title: "Reports", url: "/reports", icon: FileText },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <Sidebar 
      collapsible="icon" 
      className="fixed left-0 top-0 h-screen border-r transition-all duration-200"
      style={{ 
        width: isCollapsed ? '72px' : '260px',
        borderColor: 'hsl(var(--sidebar-border))'
      }}
    >
      <SidebarContent className="h-full" style={{ backgroundColor: 'hsl(var(--sidebar-background))' }}>
        <SidebarGroup className="pt-4">
          <SidebarGroupLabel className="px-6 text-sidebar-foreground/70 text-xs font-medium tracking-wider mb-2">
            {!isCollapsed && "NAVIGATION"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={isCollapsed ? item.title : undefined}>
                    <NavLink
                      to={item.url}
                      end
                      className="relative flex items-center gap-3 h-12 px-6 text-sidebar-foreground hover:bg-[hsl(var(--sidebar-hover))] transition-all duration-200"
                      activeClassName="bg-[hsl(var(--sidebar-accent))] text-sidebar-accent-foreground font-medium before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-[hsl(var(--sidebar-active-indicator))]"
                    >
                      <item.icon className="h-5 w-5 shrink-0" strokeWidth={1.5} />
                      {!isCollapsed && <span className="text-sm font-medium">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
