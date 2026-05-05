import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from "recharts";

const fullData = [
  { month: "Mar '24", revenue: 850000, grossProfit: 320000, netProfit: 95000 },
  { month: "Apr '24", revenue: 920000, grossProfit: 350000, netProfit: 110000 },
  { month: "May '24", revenue: 880000, grossProfit: 330000, netProfit: 102000 },
  { month: "Jun '24", revenue: 950000, grossProfit: 370000, netProfit: 125000 },
  { month: "Jul '24", revenue: 1020000, grossProfit: 400000, netProfit: 140000 },
  { month: "Aug '24", revenue: 980000, grossProfit: 380000, netProfit: 130000 },
  { month: "Sep '24", revenue: 1050000, grossProfit: 420000, netProfit: 148000 },
  { month: "Oct '24", revenue: 1100000, grossProfit: 450000, netProfit: 158000 },
  { month: "Nov '24", revenue: 1080000, grossProfit: 440000, netProfit: 152000 },
  { month: "Dec '24", revenue: 1150000, grossProfit: 480000, netProfit: 168000 },
  { month: "Jan '25", revenue: 1200000, grossProfit: 500000, netProfit: 175000 },
  { month: "Feb '25", revenue: 1250000, grossProfit: 520000, netProfit: 185000 },
];

const formatCurrency = (val: number) => `₹${(val / 100000).toFixed(1)}L`;

export const NetProfitTrendChart = () => {
  const [timeRange, setTimeRange] = useState("12m");

  const getFilteredData = () => {
    switch (timeRange) {
      case "3m": return fullData.slice(-3);
      case "6m": return fullData.slice(-6);
      default: return fullData;
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground mb-2">{label}</p>
          <div className="space-y-1 text-sm">
            <p className="text-muted-foreground">
              Revenue: <span className="font-medium text-foreground">{formatCurrency(payload[0]?.payload.revenue)}</span>
            </p>
            <p className="text-muted-foreground">
              Gross Profit: <span className="font-medium text-emerald-600">{formatCurrency(payload[0]?.payload.grossProfit)}</span>
            </p>
            <p className="text-muted-foreground">
              Net Profit: <span className="font-medium text-primary">{formatCurrency(payload[0]?.payload.netProfit)}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="col-span-2">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-semibold">Net Profit Trend</CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">Revenue & Profit over time</p>
        </div>
        <ToggleGroup
          type="single"
          value={timeRange}
          onValueChange={(val) => val && setTimeRange(val)}
          className="bg-muted/50 rounded-lg p-0.5"
        >
          <ToggleGroupItem value="3m" className="text-xs px-3 h-7 data-[state=on]:bg-background">
            3M
          </ToggleGroupItem>
          <ToggleGroupItem value="6m" className="text-xs px-3 h-7 data-[state=on]:bg-background">
            6M
          </ToggleGroupItem>
          <ToggleGroupItem value="12m" className="text-xs px-3 h-7 data-[state=on]:bg-background">
            12M
          </ToggleGroupItem>
        </ToggleGroup>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={getFilteredData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatCurrency}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }}
                iconType="circle"
                iconSize={8}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="hsl(var(--muted-foreground))"
                strokeWidth={2}
                dot={false}
                name="Revenue"
              />
              <Line
                type="monotone"
                dataKey="netProfit"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={{ fill: "hsl(var(--primary))", strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6 }}
                name="Net Profit"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
