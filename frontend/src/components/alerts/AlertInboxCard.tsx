import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, X, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AlertItem {
  id: string;
  title: string;
  summary: string;
  businessFunction: string;
  severity: "High" | "Medium" | "Low";
  status: "Open" | "Snoozed" | "Resolved" | "Dismissed";
  timestamp: string;
  currentValue: string;
  threshold: string;
  isNew?: boolean;
}

interface AlertInboxCardProps {
  alert: AlertItem;
  isSelected: boolean;
  onSelect: (alert: AlertItem) => void;
  onIgnore: (id: string) => void;
  onSnooze: (id: string) => void;
  onTakeAction: (id: string) => void;
}

export const AlertInboxCard = ({
  alert,
  isSelected,
  onSelect,
  onIgnore,
  onSnooze,
  onTakeAction,
}: AlertInboxCardProps) => {
  const severityColors = {
    High: "bg-[#D9534F]",
    Medium: "bg-[#F0AD4E]",
    Low: "bg-[#5BC0DE]",
  };

  const severityBadgeColors = {
    High: "bg-red-100 text-red-800 border-red-200",
    Medium: "bg-amber-100 text-amber-800 border-amber-200",
    Low: "bg-cyan-100 text-cyan-800 border-cyan-200",
  };

  return (
    <div
      className={cn(
        "p-4 border-b border-border cursor-pointer transition-all hover:bg-muted/50",
        isSelected && "bg-muted/70 border-l-2 border-l-primary",
        alert.status === "Snoozed" && "opacity-60",
        alert.status === "Resolved" && "opacity-40"
      )}
      onClick={() => onSelect(alert)}
    >
      <div className="flex gap-3">
        {/* Severity Dot */}
        <div className="flex-shrink-0 pt-1.5">
          <div className={cn("w-2.5 h-2.5 rounded-full", severityColors[alert.severity])} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <h4 className={cn(
                "text-sm text-foreground truncate",
                alert.isNew && "font-semibold"
              )}>
                {alert.title}
              </h4>
              {alert.isNew && (
                <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
              )}
              {alert.status === "Snoozed" && (
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {alert.timestamp}
            </span>
          </div>

          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
            {alert.summary}
          </p>

          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-[10px] h-5 bg-background">
              {alert.businessFunction}
            </Badge>
            <Badge variant="outline" className={cn("text-[10px] h-5", severityBadgeColors[alert.severity])}>
              {alert.severity}
            </Badge>
          </div>

          <p className="text-xs text-muted-foreground mb-3">
            Current: <span className="font-medium text-foreground">{alert.currentValue}</span> · 
            Threshold: <span className="font-medium text-foreground">{alert.threshold}</span>
          </p>

          {/* Quick Actions */}
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => onIgnore(alert.id)}
            >
              <X className="h-3 w-3 mr-1" />
              Ignore
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => onSnooze(alert.id)}
            >
              <Clock className="h-3 w-3 mr-1" />
              Snooze
            </Button>
            <Button
              variant="default"
              size="sm"
              className="h-7 text-xs ml-auto"
              onClick={() => onTakeAction(alert.id)}
            >
              <Zap className="h-3 w-3 mr-1" />
              Take Action
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
