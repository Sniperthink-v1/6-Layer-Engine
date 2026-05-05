import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Sparkles } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface ScenarioResultPanelProps {
  targetMetric: string;
  period: string;
  baselineValue: number;
  scenarioValue: number;
  monthlyData: Array<{ month: string; baseline: number; scenario: number }>;
}

const formatCurrency = (val: number) => {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return `₹${val.toLocaleString("en-IN")}`;
};

export const ScenarioResultPanel = ({
  targetMetric,
  period,
  baselineValue,
  scenarioValue,
  monthlyData,
}: ScenarioResultPanelProps) => {
  const changeAbs = scenarioValue - baselineValue;
  const changePct = baselineValue > 0 ? (changeAbs / baselineValue) * 100 : 0;
  const isPositive = changeAbs >= 0;

  const getTargetLabel = () => {
    switch (targetMetric) {
      case "total-revenue": return "Total Revenue";
      case "net-profit": return "Net Profit";
      case "cash-balance": return "Cash Balance";
      case "customers": return "Number of Customers";
      default: return "Total Revenue";
    }
  };

  const getPeriodLabel = () => {
    switch (period) {
      case "1m": return "Next 1 Month";
      case "3m": return "Next 3 Months";
      case "6m": return "Next 6 Months";
      case "12m": return "Next 12 Months";
      default: return "Next 12 Months";
    }
  };

  const maxValue = Math.max(baselineValue, scenarioValue);
  const baselineProgress = (baselineValue / maxValue) * 100;
  const scenarioProgress = (scenarioValue / maxValue) * 100;

  return (
    <div className="space-y-4 sticky top-4">
      {/* Main Result Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">
            Scenario Result – {getTargetLabel()}
          </CardTitle>
          <p className="text-sm text-muted-foreground">{getPeriodLabel()}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Baseline vs Scenario Values */}
          <div className="space-y-4">
            {/* Baseline */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Baseline</span>
                <span className="font-medium">{formatCurrency(baselineValue)}</span>
              </div>
              <Progress value={baselineProgress} className="h-3 bg-muted" />
            </div>

            {/* Scenario */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-primary font-medium">Scenario</span>
                <span className="font-bold text-lg">{formatCurrency(scenarioValue)}</span>
              </div>
              <Progress value={scenarioProgress} className="h-3 [&>div]:bg-primary" />
            </div>
          </div>

          {/* Change Indicator */}
          <div className={`flex items-center justify-center gap-2 p-3 rounded-lg ${isPositive ? "bg-emerald-500/10" : "bg-red-500/10"}`}>
            {isPositive ? (
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            ) : (
              <TrendingDown className="w-5 h-5 text-red-500" />
            )}
            <span className={`font-semibold ${isPositive ? "text-emerald-600" : "text-red-500"}`}>
              {isPositive ? "+" : ""}{formatCurrency(changeAbs)} ({isPositive ? "+" : ""}{changePct.toFixed(1)}%)
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Time Chart */}
      {monthlyData.length > 1 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Monthly Projection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `₹${(val / 100000).toFixed(0)}L`}
                  />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Line
                    type="monotone"
                    dataKey="baseline"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={2}
                    dot={false}
                    name="Baseline"
                  />
                  <Line
                    type="monotone"
                    dataKey="scenario"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                    name="Scenario"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Insight Box */}
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">AI Insight</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {changePct > 0 ? (
                  <>
                    With the current driver adjustments, {getTargetLabel().toLowerCase()} is projected to increase by ~{changePct.toFixed(1)}%. 
                    {changePct < 15 && " Consider increasing customer acquisition or improving average revenue per customer to accelerate growth."}
                    {changePct >= 15 && " This is a strong growth trajectory. Focus on execution to achieve these targets."}
                  </>
                ) : changePct < 0 ? (
                  <>
                    The current scenario shows a {Math.abs(changePct).toFixed(1)}% decrease in {getTargetLabel().toLowerCase()}. 
                    Review cost drivers and consider strategies to improve customer retention or revenue per customer.
                  </>
                ) : (
                  <>
                    No changes detected from baseline. Adjust the drivers on the left to simulate different business scenarios and see their impact.
                  </>
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
