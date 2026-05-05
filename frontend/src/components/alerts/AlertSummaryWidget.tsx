import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface AlertSummaryWidgetProps {
  title: string;
  count: number;
  trend: string;
  icon: LucideIcon;
  variant: "critical" | "warning" | "risk" | "resolved";
}

export const AlertSummaryWidget = ({
  title,
  count,
  trend,
  icon: Icon,
  variant,
}: AlertSummaryWidgetProps) => {
  const variantStyles = {
    critical: "text-red-600 bg-red-50 border-red-200",
    warning: "text-orange-600 bg-orange-50 border-orange-200",
    risk: "text-amber-600 bg-amber-50 border-amber-200",
    resolved: "text-green-600 bg-green-50 border-green-200",
  };

  return (
    <Card className="border">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground">{count}</p>
            <p className="text-xs text-muted-foreground">{trend}</p>
          </div>
          <div className={cn("p-3 rounded-lg", variantStyles[variant])}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
