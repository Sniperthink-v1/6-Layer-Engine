import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";

const data = [
  { month: "Sep", margin: 14.1 },
  { month: "Oct", margin: 14.4 },
  { month: "Nov", margin: 14.1 },
  { month: "Dec", margin: 14.6 },
  { month: "Jan", margin: 14.6 },
  { month: "Feb", margin: 14.8 },
];

const getBarColor = (margin: number) => {
  if (margin >= 20) return "#22c55e"; // Green
  if (margin >= 10) return "#eab308"; // Yellow
  return "#ef4444"; // Red
};

export const ProfitMarginChart = () => {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const margin = payload[0].value;
      const status = margin >= 20 ? "Excellent" : margin >= 10 ? "Good" : "Needs Attention";
      
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground mb-1">{label}</p>
          <p className="text-sm">
            Profit Margin: <span className="font-bold" style={{ color: getBarColor(margin) }}>{margin}%</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">{status}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Profit Margin %</CardTitle>
        <p className="text-xs text-muted-foreground">Monthly net profit margin</p>
      </CardHeader>
      <CardContent>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
                domain={[0, 25]}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine 
                y={20} 
                stroke="#22c55e" 
                strokeDasharray="3 3" 
                label={{ value: "20%", position: "right", fontSize: 10, fill: "#22c55e" }}
              />
              <ReferenceLine 
                y={10} 
                stroke="#ef4444" 
                strokeDasharray="3 3" 
                label={{ value: "10%", position: "right", fontSize: 10, fill: "#ef4444" }}
              />
              <Bar dataKey="margin" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.margin)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-muted-foreground">≥20% Excellent</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            <span className="text-muted-foreground">10-20% Good</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            <span className="text-muted-foreground">&lt;10% Low</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
