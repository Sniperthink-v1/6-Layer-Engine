import { 
  LayoutDashboard, 
  ShoppingBag, 
  Calendar, 
  Package, 
  Users, 
  MessageSquare, 
  CreditCard, 
  PieChart,
  ChevronRight,
  Settings,
  RotateCcw
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: ShoppingBag, label: "Products", badge: "32" },
  { icon: Calendar, label: "Calendar" },
  { icon: Package, label: "Orders" },
  { icon: Users, label: "Customers" },
  { icon: MessageSquare, label: "Messages" },
  { icon: CreditCard, label: "Payments" },
  { icon: PieChart, label: "Analytics" },
  { icon: RotateCcw, label: "Returns" },
];

export const DashboardSidebar = () => {
  return (
    <aside className="w-[72px] bg-sidebar border-r border-sidebar-border flex flex-col items-center py-6 gap-3">
      {/* Logo/Menu Button */}
      <button className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center hover:bg-primary/90 transition-all duration-150">
        <svg width="22" height="22" viewBox="0 0 20 20" fill="none" className="text-primary-foreground">
          <path d="M3 7L10 3L17 7V17L10 21L3 17V7Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
          <circle cx="10" cy="12" r="3" fill="currentColor"/>
        </svg>
      </button>

      {/* Navigation Items */}
      <nav className="flex-1 w-full flex flex-col items-center gap-3 mt-2">
        {navigationItems.map((item, index) => (
          <button
            key={index}
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-150 relative group",
              item.active 
                ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                : "text-sidebar-foreground hover:bg-assistive"
            )}
          >
            <item.icon size={22} strokeWidth={1.5} />
            {item.badge && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] flex items-center justify-center font-medium">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Settings */}
      <button className="w-12 h-12 rounded-xl flex items-center justify-center text-sidebar-foreground hover:bg-assistive transition-all duration-150">
        <Settings size={22} strokeWidth={1.5} />
      </button>
    </aside>
  );
};
