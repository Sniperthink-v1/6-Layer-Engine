import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, Info, Maximize2, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

const data = [
  { date: "Feb 01", thisMonth: 600, lastMonth: 400 },
  { date: "03", thisMonth: 550, lastMonth: 450 },
  { date: "05", thisMonth: 800, lastMonth: 350 },
  { date: "07", thisMonth: 650, lastMonth: 500 },
  { date: "09", thisMonth: 500, lastMonth: 550 },
  { date: "11", thisMonth: 700, lastMonth: 600 },
  { date: "13", thisMonth: 450, lastMonth: 400 },
  { date: "15", thisMonth: 550, lastMonth: 500 },
  { date: "17", thisMonth: 850, lastMonth: 650 },
  { date: "19", thisMonth: 750, lastMonth: 700 },
  { date: "21", thisMonth: 650, lastMonth: 750 },
  { date: "23", thisMonth: 700, lastMonth: 650 },
  { date: "25", thisMonth: 850, lastMonth: 800 },
  { date: "27", thisMonth: 800, lastMonth: 850 },
  { date: "28", thisMonth: 900, lastMonth: 800 },
];

export const TotalRevenueChart = () => {
  return (
    <Card className="p-5 border border-border hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-background border border-border flex items-center justify-center transition-all duration-200">
            <TrendingUp size={18} strokeWidth={2} className="text-primary" />
          </div>
          <h3 className="text-[15px] font-semibold text-text-primary">Total Revenue</h3>
          <Button variant="ghost" size="icon" className="w-5 h-5 p-0 hover:bg-transparent">
            <Info size={13} strokeWidth={2} className="text-text-tertiary" />
          </Button>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="sm" className="text-[13px] font-medium hover:bg-assistive transition-all h-7 px-3 rounded-lg">
            View More
          </Button>
          <Button variant="ghost" size="icon" className="w-7 h-7 hover:bg-assistive transition-all rounded-lg">
            <Maximize2 size={14} strokeWidth={2} />
          </Button>
          <Button variant="ghost" size="icon" className="w-7 h-7 hover:bg-assistive transition-all rounded-lg">
            <MoreHorizontal size={14} strokeWidth={2} />
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-baseline gap-2 mb-3">
          <h2 className="text-[28px] font-semibold text-text-primary leading-none tracking-tight">₹94,127</h2>
          <span className="text-[13px] font-medium text-success flex items-center gap-1">
            ↑ 9% <span className="text-text-tertiary font-normal">vs last month</span>
          </span>
        </div>
        <div className="flex items-center gap-4 text-[13px] mb-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-text-primary"></div>
            <span className="text-text-secondary">This month</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-text-secondary/30"></div>
            <span className="text-text-secondary">Last month</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="2 2" stroke="hsl(var(--border))" vertical={false} opacity={0.5} />
          <XAxis 
            dataKey="date" 
            stroke="hsl(var(--text-tertiary))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "hsl(var(--text-tertiary))" }}
          />
          <YAxis 
            stroke="hsl(var(--text-tertiary))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `₹${value}`}
            ticks={[0, 250, 500, 750, 1000]}
            tick={{ fill: "hsl(var(--text-tertiary))" }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: "hsl(var(--text-primary))",
              border: "none",
              borderRadius: "8px",
              padding: "8px 12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              color: "white",
              fontSize: "12px",
            }}
            labelStyle={{ color: "white", marginBottom: "4px", fontWeight: 500 }}
            itemStyle={{ color: "white", padding: "2px 0" }}
          />
          <Line 
            type="monotone" 
            dataKey="lastMonth" 
            stroke="hsl(var(--text-secondary))"
            strokeWidth={2}
            dot={false}
            opacity={0.3}
          />
          <Line 
            type="monotone" 
            dataKey="thisMonth" 
            stroke="hsl(var(--text-primary))"
            strokeWidth={2.5}
            dot={false}
            strokeLinecap="round"
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};
