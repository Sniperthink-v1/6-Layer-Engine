import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const data = [
  { month: "Sep", revenue: 1050000, cogs: 630000 },
  { month: "Oct", revenue: 1100000, cogs: 660000 },
  { month: "Nov", revenue: 1080000, cogs: 640000 },
  { month: "Dec", revenue: 1150000, cogs: 670000 },
  { month: "Jan", revenue: 1200000, cogs: 700000 },
  { month: "Feb", revenue: 1250000, cogs: 730000 },
];

const formatCurrency = (val: number) => `₹${(val / 100000).toFixed(0)}L`;

export const RevenueCOGSChart = () => {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const revenue = payload.find((p: any) => p.dataKey === "revenue")?.value || 0;
      const cogs = payload.find((p: any) => p.dataKey === "cogs")?.value || 0;
      const grossProfit = revenue - cogs;
      const margin = ((grossProfit / revenue) * 100).toFixed(1);
      
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground mb-2">{label}</p>
          <div className="space-y-1 text-sm">
            <p className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              Revenue: <span className="font-medium">{formatCurrency(revenue)}</span>
            </p>
            <p className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-muted-foreground"></span>
              COGS: <span className="font-medium">{formatCurrency(cogs)}</span>
            </p>
            <p className="pt-1 border-t border-border mt-1 text-muted-foreground">
              Gross Profit: <span className="font-medium text-emerald-600">{formatCurrency(grossProfit)}</span>
              <span className="ml-1 text-xs">({margin}%)</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Revenue vs COGS</CardTitle>
        <p className="text-xs text-muted-foreground">Monthly comparison</p>
      </CardHeader>
      <CardContent>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={4}>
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
                tickFormatter={formatCurrency}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                iconType="circle"
                iconSize={8}
              />
              <Bar
                dataKey="revenue"
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
                name="Revenue"
              />
              <Bar
                dataKey="cogs"
                fill="hsl(var(--muted-foreground))"
                radius={[4, 4, 0, 0]}
                name="COGS"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
