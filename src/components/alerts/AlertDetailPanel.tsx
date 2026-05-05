import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertItem } from "./AlertInboxCard";
import { X, Clock, Zap, Lightbulb, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface AlertDetailPanelProps {
  alert: AlertItem | null;
  onClose: () => void;
  onIgnore: (id: string) => void;
  onSnooze: (id: string) => void;
  onTakeAction: (id: string) => void;
}

export const AlertDetailPanel = ({
  alert,
  onClose,
  onIgnore,
  onSnooze,
  onTakeAction,
}: AlertDetailPanelProps) => {
  const [status, setStatus] = useState<string>(alert?.status || "Open");

  if (!alert) {
    return (
      <div className="flex-1 flex items-center justify-center bg-muted/20 text-muted-foreground">
        <p className="text-sm">Select an alert to view details</p>
      </div>
    );
  }

  const severityColors = {
    High: "bg-red-100 text-red-800 border-red-200",
    Medium: "bg-amber-100 text-amber-800 border-amber-200",
    Low: "bg-cyan-100 text-cyan-800 border-cyan-200",
  };

  // Mock sparkline data
  const sparklineData = [
    { day: "Day 1", value: 85000 },
    { day: "Day 2", value: 78000 },
    { day: "Day 3", value: 82000 },
    { day: "Day 4", value: 65000 },
    { day: "Day 5", value: 58000 },
    { day: "Day 6", value: 52000 },
    { day: "Day 7", value: 48000 },
  ];

  // Mock contributing factors
  const contributingFactors = [
    { label: "Top Product", value: "Running Shoes (-32%)" },
    { label: "Top Branch", value: "North Zone (-28%)" },
    { label: "vs Last Period", value: "-24%" },
  ];

  // Mock activity history
  const activityHistory = [
    { action: "Alert triggered", timestamp: "Feb 12, 10:30 AM" },
    { action: "Viewed by Admin", timestamp: "Feb 12, 11:45 AM" },
  ];

  return (
    <div className="flex-1 bg-background border-l border-border overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-background z-10 p-6 border-b border-border">
        <div className="flex items-start justify-between mb-4">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-foreground">{alert.title}</h2>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={cn("text-xs", severityColors[alert.severity])}>
                {alert.severity}
              </Badge>
              <Badge variant="outline" className="text-xs bg-background">
                {alert.businessFunction}
              </Badge>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[140px] h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Open">Open</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Resolved">Resolved</SelectItem>
              <SelectItem value="Dismissed">Dismissed</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2 ml-auto">
            <Button variant="outline" size="sm" onClick={() => onIgnore(alert.id)}>
              <X className="h-3.5 w-3.5 mr-1.5" />
              Ignore
            </Button>
            <Button variant="outline" size="sm" onClick={() => onSnooze(alert.id)}>
              <Clock className="h-3.5 w-3.5 mr-1.5" />
              Snooze
            </Button>
            <Button size="sm" onClick={() => onTakeAction(alert.id)}>
              <Zap className="h-3.5 w-3.5 mr-1.5" />
              Take Action
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* What Happened Summary */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">What Happened</h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            Sales in North zone are down 24%, mainly due to drop in orders from 3 customers. 
            This trend started 5 days ago and is continuing.
          </p>
          
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center p-3 bg-muted/30 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Current Value</p>
              <p className="text-lg font-semibold text-foreground">{alert.currentValue}</p>
            </div>
            <div className="text-center p-3 bg-muted/30 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Threshold</p>
              <p className="text-lg font-semibold text-foreground">{alert.threshold}</p>
            </div>
            <div className="text-center p-3 bg-muted/30 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">% Change</p>
              <p className="text-lg font-semibold text-red-600">-24%</p>
            </div>
          </div>

          {/* Sparkline Chart */}
          <Card className="bg-muted/20">
            <CardContent className="p-4">
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={sparklineData}>
                  <defs>
                    <linearGradient id="colorAlert" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, "Value"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--primary))"
                    fill="url(#colorAlert)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Separator />

        {/* Contributing Factors */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">Contributing Factors</h3>
          <div className="flex flex-wrap gap-2">
            {contributingFactors.map((factor, index) => (
              <div key={index} className="px-3 py-2 bg-muted/30 rounded-lg">
                <p className="text-xs text-muted-foreground">{factor.label}</p>
                <p className="text-sm font-medium text-foreground">{factor.value}</p>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* AI Recommendation Preview */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">AI Recommendation</h3>
          <Card className="bg-amber-50 border-amber-200 cursor-pointer hover:shadow-md transition-shadow" onClick={() => onTakeAction(alert.id)}>
            <CardContent className="p-4">
              <div className="flex gap-3">
                <Lightbulb className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-amber-900 leading-relaxed line-clamp-2">
                    Suggested: Improve collections from top overdue customers. Focus on the 3 accounts 
                    responsible for 60% of the decline...
                  </p>
                  <div className="flex items-center gap-1 mt-2 text-xs font-medium text-amber-700">
                    <span>View full action plan</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Separator />

        {/* User Notes */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">Add Note</h3>
          <Textarea
            placeholder="Add your comments or observations..."
            className="min-h-[80px] resize-none"
          />
          <Button size="sm" className="mt-2">
            Save Note
          </Button>
        </div>

        <Separator />

        {/* Activity History */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">Activity History</h3>
          <div className="space-y-3">
            {activityHistory.map((activity, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="text-foreground">{activity.action}</p>
                  <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
