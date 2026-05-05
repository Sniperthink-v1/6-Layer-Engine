import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  isPositive?: boolean;
  icon: LucideIcon;
}

export const MetricCard = ({ title, value, change, isPositive = true, icon: Icon }: MetricCardProps) => {
  return (
    <Card className="p-5 border border-border hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 cursor-pointer group">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-lg bg-assistive flex items-center justify-center group-hover:bg-border/50 transition-colors">
          <Icon size={18} strokeWidth={1.5} className="text-text-secondary" />
        </div>
        <p className="text-[13px] text-text-secondary font-medium pt-2">{title}</p>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-baseline gap-2 flex-wrap">
          <h3 className="text-[28px] font-semibold text-text-primary leading-none tracking-tight">{value.replace('$', '₹')}</h3>
          <span className={cn(
            "text-[13px] font-medium flex items-center gap-1 whitespace-nowrap",
            isPositive ? "text-success" : "text-destructive"
          )}>
            {isPositive ? "↑" : "↓"} {change}
            <span className="text-text-tertiary font-normal">vs last month</span>
          </span>
        </div>
      </div>
    </Card>
  );
};
