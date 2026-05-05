import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { BarChart3, Info, Maximize2, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

const data = Array.from({ length: 30 }, (_, i) => ({
  date: `Feb ${String(i + 1).padStart(2, '0')}`,
  thisMonth: Math.floor(Math.random() * 400) + 600,
  lastMonth: Math.floor(Math.random() * 400) + 500,
}));

export const AverageSalesChart = () => {
  return (
    <Card className="p-5 border border-border hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-background border border-border flex items-center justify-center transition-all duration-200">
            <BarChart3 size={18} strokeWidth={2} className="text-accent" />
          </div>
          <h3 className="text-[15px] font-semibold text-text-primary">Average Sales</h3>
          <Button variant="ghost" size="icon" className="w-5 h-5 p-0 hover:bg-transparent">
            <Info size={13} strokeWidth={2} className="text-text-tertiary" />
          </Button>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
          <h2 className="text-[28px] font-semibold text-text-primary leading-none tracking-tight">840</h2>
          <span className="text-[13px] font-medium text-success flex items-center gap-1">
            ↑ 1.34% <span className="text-text-tertiary font-normal">vs last month</span>
          </span>
        </div>
        <div className="flex items-center gap-4 text-[13px]">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
            <span className="text-text-secondary">This month</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-text-secondary/30"></div>
            <span className="text-text-secondary">Last month</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="2 2" stroke="hsl(var(--border))" vertical={false} opacity={0.5} />
          <XAxis 
            dataKey="date" 
            stroke="hsl(var(--text-tertiary))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            ticks={["Feb 01", "Feb 28"]}
            tick={{ fill: "hsl(var(--text-tertiary))" }}
          />
          <YAxis 
            stroke="hsl(var(--text-tertiary))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            ticks={[0, 400, 800, 1200]}
            tick={{ fill: "hsl(var(--text-tertiary))" }}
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
            stroke="hsl(var(--primary))"
            strokeWidth={2.5}
            dot={false}
            strokeLinecap="round"
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};
