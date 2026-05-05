import { AppSidebar } from "@/components/AppSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden">
        {/* Fixed Sidebar - 260px expanded, 72px collapsed */}
        <AppSidebar />
        
        {/* Main content area */}
        <div className="flex-1 flex flex-col h-screen min-w-0">
          {/* Top Bar - sticky within content area */}
          <header className="sticky top-0 z-50 h-16 flex items-center px-6 gap-4 shrink-0" style={{ backgroundColor: 'hsl(var(--topbar-background))', borderBottom: '1px solid hsl(var(--topbar-border))' }}>
            <SidebarTrigger className="text-sidebar-foreground hover:bg-[hsl(var(--sidebar-hover))] transition-colors duration-200" />
            <DashboardHeader />
          </header>
          
          {/* Scrollable content area */}
          <main className="flex-1 overflow-auto bg-background">
            <div className="p-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
