import { Search, Bell, MessageSquare, ChevronDown, LogOut, User, Settings } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";

export const DashboardHeader = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Add any logout logic here (clear tokens, etc.)
    navigate("/login");
  };

  return <div className="flex-1 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <Button variant="ghost" className="gap-2 text-white font-semibold hover:bg-[hsl(var(--sidebar-hover))] transition-colors">
          ​Sniperthink
          <ChevronDown size={16} />
        </Button>
        <span className="text-sm text-white/70 font-medium">Home</span>
      </div>

      <div className="flex-1 max-w-2xl mx-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70" size={20} strokeWidth={1.5} />
          <Input placeholder="Search or Press '/' for commands" className="h-10 pl-10 text-white placeholder:text-white/50 border-transparent rounded-lg focus:ring-2 focus:ring-[hsl(var(--sidebar-active-indicator))] transition-all duration-150" style={{
          backgroundColor: 'hsl(var(--search-background))'
        }} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative w-10 h-10 rounded-lg text-white hover:bg-[hsl(var(--sidebar-hover))] transition-all duration-150">
          <Bell size={20} strokeWidth={1.5} />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[hsl(var(--sidebar-active-indicator))]"></span>
        </Button>
        <Button variant="ghost" size="icon" className="w-10 h-10 rounded-lg text-white hover:bg-[hsl(var(--sidebar-hover))] transition-all duration-150">
          <MessageSquare size={20} strokeWidth={1.5} />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Avatar className="w-10 h-10 cursor-pointer rounded-lg" style={{
            backgroundColor: 'hsl(var(--sidebar-hover))'
          }}>
              <AvatarFallback className="text-[hsl(var(--sidebar-active-indicator))] font-semibold text-sm rounded-lg" style={{
              backgroundColor: 'hsl(var(--sidebar-hover))'
            }}>
                S
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem className="cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>;
};