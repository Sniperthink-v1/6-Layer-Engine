import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface KPISummaryCardProps {
  title: string;
  value: string;
  change: number;
  confidence: "High" | "Medium" | "Low";
}

export const KPISummaryCard = ({ title, value, change, confidence }: KPISummaryCardProps) => {
  const isPositive = change >= 0;
  const confidenceColors = {
    High: "bg-green-100 text-green-800 border-green-200",
    Medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    Low: "bg-red-100 text-red-800 border-red-200"
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
            <Badge variant="outline" className={confidenceColors[confidence]}>
              {confidence}
            </Badge>
          </div>
          
          <div className="space-y-1">
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <div className="flex items-center gap-1 text-sm">
              {isPositive ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
              <span className={isPositive ? "text-green-600" : "text-red-600"}>
                {isPositive ? "+" : ""}{change.toFixed(1)}%
              </span>
              <span className="text-muted-foreground">vs current</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
