import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  ComposedChart
} from "recharts";

interface ProjectionGraphProps {
  title: string;
  data: Array<{
    month: string;
    actual?: number;
    target: number;
    projected: number;
  }>;
  valueFormatter?: (value: number) => string;
}

export const ProjectionGraph = ({
  title,
  data,
  valueFormatter = (val) => `₹${(val / 100000).toFixed(1)}L`
}: ProjectionGraphProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="month"
              className="text-xs"
              tick={{ fill: "hsl(var(--muted-foreground))" }}
            />
            <YAxis
              className="text-xs"
              tick={{ fill: "hsl(var(--muted-foreground))" }}
              tickFormatter={valueFormatter}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px"
              }}
              formatter={valueFormatter}
            />
            <Legend />
            
            {/* Actual line - solid */}
            <Line
              type="monotone"
              dataKey="actual"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--primary))", r: 4 }}
              name="Actual"
              connectNulls
            />
            
            {/* Target line - dashed */}
            <Line
              type="monotone"
              dataKey="target"
              stroke="hsl(var(--chart-2))"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: "hsl(var(--chart-2))", r: 4 }}
              name="Target"
            />
            
            {/* Projected line - with shaded area */}
            <Area
              type="monotone"
              dataKey="projected"
              fill="hsl(var(--chart-3))"
              fillOpacity={0.2}
              stroke="hsl(var(--chart-3))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--chart-3))", r: 4 }}
              name="Projected"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
