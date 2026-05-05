import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Clock, CheckCircle2, UserPlus, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Alert {
  id: string;
  title: string;
  summary: string;
  category: string;
  severity: "Critical" | "Warning" | "Info";
  timestamp: string;
  confidence?: "High" | "Medium" | "Low";
  status: "Open" | "Snoozed" | "Resolved";
}

interface AlertCardProps {
  alert: Alert;
  onResolve: (id: string) => void;
  onSnooze: (id: string, duration: string) => void;
  onAssign: (id: string) => void;
  onViewDetails: (id: string) => void;
}

export const AlertCard = ({
  alert,
  onResolve,
  onSnooze,
  onAssign,
  onViewDetails,
}: AlertCardProps) => {
  const severityColors = {
    Critical: "bg-red-500",
    Warning: "bg-orange-500",
    Info: "bg-blue-500",
  };

  const confidenceColors = {
    High: "bg-green-100 text-green-800 border-green-200",
    Medium: "bg-amber-100 text-amber-800 border-amber-200",
    Low: "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <Card className="border border-border hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex gap-4">
          {/* Severity Indicator */}
          <div className="flex-shrink-0 pt-1">
            <div className={cn("w-3 h-3 rounded-full", severityColors[alert.severity])} />
          </div>

          {/* Content */}
          <div className="flex-1 space-y-3">
            {/* Header Row */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-base font-semibold text-foreground mb-1">
                  {alert.title}
                </h3>
                <Badge variant="outline" className="text-xs">
                  {alert.category}
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {alert.timestamp}
              </span>
            </div>

            {/* Summary */}
            <p className="text-sm text-muted-foreground leading-relaxed">
              {alert.summary}
            </p>

            {/* Confidence Tag */}
            {alert.confidence && (
              <Badge variant="outline" className={cn("text-xs", confidenceColors[alert.confidence])}>
                {alert.confidence} confidence
              </Badge>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onResolve(alert.id)}
                className="h-8"
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                Resolve
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" className="h-8">
                    <Clock className="h-3.5 w-3.5 mr-1.5" />
                    Snooze
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={() => onSnooze(alert.id, "1 day")}>
                    1 day
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSnooze(alert.id, "3 days")}>
                    3 days
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSnooze(alert.id, "7 days")}>
                    7 days
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSnooze(alert.id, "custom")}>
                    Custom
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                size="sm"
                variant="outline"
                onClick={() => onAssign(alert.id)}
                className="h-8"
              >
                <UserPlus className="h-3.5 w-3.5 mr-1.5" />
                Assign
              </Button>

              <Button
                size="sm"
                variant="default"
                onClick={() => onViewDetails(alert.id)}
                className="h-8 ml-auto"
              >
                <Eye className="h-3.5 w-3.5 mr-1.5" />
                View Details
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
