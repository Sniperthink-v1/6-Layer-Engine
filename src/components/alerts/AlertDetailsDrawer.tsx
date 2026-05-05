import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Alert } from "./AlertCard";
import { Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

interface AlertDetailsDrawerProps {
  alert: Alert | null;
  open: boolean;
  onClose: () => void;
}

export const AlertDetailsDrawer = ({ alert, open, onClose }: AlertDetailsDrawerProps) => {
  if (!alert) return null;

  const severityColors = {
    Critical: "bg-red-100 text-red-800 border-red-200",
    Warning: "bg-orange-100 text-orange-800 border-orange-200",
    Info: "bg-blue-100 text-blue-800 border-blue-200",
  };

  // Mock graph data
  const graphData = [
    { date: "Feb 1", value: 52000 },
    { date: "Feb 3", value: 48000 },
    { date: "Feb 5", value: 51000 },
    { date: "Feb 7", value: 38500 },
    { date: "Feb 9", value: 41000 },
    { date: "Feb 11", value: 39000 },
  ];

  // Mock historical context data
  const contextData = {
    lastWeekAvg: "₹52,000/day",
    thisWeekAvg: "₹38,500/day",
    difference: "–26%",
  };

  // Mock activities
  const activities = [
    { action: "Assigned to Rohan", date: "Feb 10, 2:30 PM" },
    { action: "Comment added by Rohan", date: "Feb 10, 4:15 PM" },
    { action: "Snoozed until Feb 13 by Admin", date: "Feb 11, 9:00 AM" },
  ];

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-[480px] overflow-y-auto">
        <SheetHeader className="space-y-3">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <SheetTitle className="text-xl">{alert.title}</SheetTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={cn("text-xs", severityColors[alert.severity])}>
                  {alert.severity}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {alert.category}
                </Badge>
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Alert Summary */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-2">Alert Summary</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {alert.summary}
            </p>
          </div>

          <Separator />

          {/* Supporting Graph */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Trend Analysis</h3>
            <Card className="bg-muted/20">
              <CardContent className="p-4">
                <ResponsiveContainer width="100%" height={140}>
                  <AreaChart data={graphData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="date"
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
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="hsl(var(--primary))"
                      fill="url(#colorValue)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* Historical Context */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Historical Context</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last week average:</span>
                <span className="font-medium text-foreground">{contextData.lastWeekAvg}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">This week average:</span>
                <span className="font-medium text-foreground">{contextData.thisWeekAvg}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Difference:</span>
                <span className="font-medium text-red-600">{contextData.difference}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* AI Suggestion */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Suggested Action</h3>
            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="p-4">
                <div className="flex gap-3">
                  <Lightbulb className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-900 leading-relaxed">
                    Follow up with top 3 customers who missed orders this week. Consider offering a
                    promotional discount to re-engage them.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* Add Note */}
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

          {/* Activity Trail */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Activity Trail</h3>
            <div className="space-y-3">
              {activities.map((activity, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="text-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
