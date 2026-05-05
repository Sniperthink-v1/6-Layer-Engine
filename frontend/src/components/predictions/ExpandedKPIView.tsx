import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, TrendingDown, X, Download } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend
} from "recharts";
import { AIExplanationPanel } from "./AIExplanationPanel";

interface ExpandedKPIViewProps {
  kpi: {
    id: string;
    category: string;
    title: string;
    value: string;
    change: number;
    confidence: number;
    dateRange: string;
    graphData: Array<{
      date: string;
      actual?: number;
      predicted?: number;
      confidenceLow?: number;
      confidenceHigh?: number;
    }>;
    tableData: Array<{
      date: string;
      actual: string;
      predicted: string;
      errorPercent: string;
    }>;
    insights: string[];
  };
  onCollapse: () => void;
}

export const ExpandedKPIView = ({ kpi, onCollapse }: ExpandedKPIViewProps) => {
  const isPositive = kpi.change >= 0;
  const predictionStartIndex = kpi.graphData.findIndex(d => d.predicted !== undefined && d.actual === undefined);

  const getConfidenceColor = (conf: number) => {
    if (conf >= 80) return "bg-green-100 text-green-800 border-green-200";
    if (conf >= 60) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  const currencyFormatter = (value: number) => `₹${(value / 100000).toFixed(1)}L`;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
      {/* Header with collapse button */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">{kpi.title}</h2>
        <Button variant="outline" size="sm" onClick={onCollapse}>
          <X className="h-4 w-4 mr-2" />
          Collapse View
        </Button>
      </div>

      {/* A. KPI Summary Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{kpi.dateRange}</p>
              <p className="text-3xl font-bold text-foreground">{kpi.value}</p>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={getConfidenceColor(kpi.confidence)}>
                  {kpi.confidence}% confidence
                </Badge>
                <span className="text-xs text-muted-foreground">{kpi.category}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 justify-end">
                {isPositive ? (
                  <TrendingUp className="h-6 w-6 text-green-600" />
                ) : (
                  <TrendingDown className="h-6 w-6 text-red-600" />
                )}
                <span className={`text-2xl font-bold ${isPositive ? "text-green-600" : "text-red-600"}`}>
                  {isPositive ? "+" : ""}{kpi.change.toFixed(1)}%
                </span>
              </div>
              <p className="text-sm text-muted-foreground">vs last period</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* B. Prediction Graph */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Forecast Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={340}>
            <AreaChart data={kpi.graphData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={currencyFormatter}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
                formatter={(value: number, name: string) => [
                  value ? currencyFormatter(value) : "—",
                  name
                ]}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Legend />
              
              {/* Confidence interval */}
              <Area
                type="monotone"
                dataKey="confidenceHigh"
                stroke="none"
                fill="hsl(var(--primary))"
                fillOpacity={0.1}
                name="Confidence Range"
              />
              <Area
                type="monotone"
                dataKey="confidenceLow"
                stroke="none"
                fill="hsl(var(--background))"
                fillOpacity={1}
              />

              {/* Actual line - solid */}
              <Area
                type="monotone"
                dataKey="actual"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="hsl(var(--primary))"
                fillOpacity={0.2}
                name="Actual"
                connectNulls={false}
              />

              {/* Predicted line - dashed */}
              <Area
                type="monotone"
                dataKey="predicted"
                stroke="hsl(var(--chart-2))"
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="hsl(var(--chart-2))"
                fillOpacity={0.1}
                name="Predicted"
                connectNulls={false}
              />

              {/* Vertical divider at prediction start */}
              {predictionStartIndex > 0 && (
                <ReferenceLine
                  x={kpi.graphData[predictionStartIndex]?.date}
                  stroke="hsl(var(--muted-foreground))"
                  strokeDasharray="3 3"
                  label={{ value: "Prediction Start", position: "top", fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* C. Prediction Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Detailed Forecast</CardTitle>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Actual</TableHead>
                  <TableHead>Predicted</TableHead>
                  <TableHead>Error %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kpi.tableData.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-medium">{row.date}</TableCell>
                    <TableCell>{row.actual || "—"}</TableCell>
                    <TableCell>{row.predicted || "—"}</TableCell>
                    <TableCell>{row.errorPercent || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* D. AI Insights Block */}
      <AIExplanationPanel insights={kpi.insights} />
    </div>
  );
};
