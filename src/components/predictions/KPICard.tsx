import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, ChevronRight } from "lucide-react";
import { LineChart, Line, ResponsiveContainer } from "recharts";

interface KPICardProps {
  id: string;
  category: string;
  title: string;
  value: string;
  change: number;
  confidence: number;
  sparklineData: number[];
  onClick: (id: string) => void;
}

export const KPICard = ({
  id,
  category,
  title,
  value,
  change,
  confidence,
  sparklineData,
  onClick
}: KPICardProps) => {
  const isPositive = change >= 0;
  const chartData = sparklineData.map((val, idx) => ({ value: val, idx }));

  const getConfidenceColor = (conf: number) => {
    if (conf >= 80) return "bg-green-100 text-green-800 border-green-200";
    if (conf >= 60) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  return (
    <Card
      className="p-5 cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-primary/30 group"
      onClick={() => onClick(id)}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {category}
          </span>
          <Badge variant="outline" className={getConfidenceColor(confidence)}>
            {confidence}%
          </Badge>
        </div>

        <div>
          <h3 className="text-sm font-medium text-foreground mb-1">{title}</h3>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            {isPositive ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
            <span className={`text-sm font-medium ${isPositive ? "text-green-600" : "text-red-600"}`}>
              {isPositive ? "+" : ""}{change.toFixed(1)}%
            </span>
          </div>

          <div className="w-20 h-8">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={isPositive ? "#10B981" : "#EF4444"}
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex items-center justify-end text-xs text-muted-foreground group-hover:text-primary transition-colors">
          <span>View Details</span>
          <ChevronRight className="h-3 w-3 ml-1" />
        </div>
      </div>
    </Card>
  );
};
