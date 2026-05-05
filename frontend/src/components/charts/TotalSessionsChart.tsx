import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { Activity, Info, Maximize2, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

const data = Array.from({ length: 28 }, (_, i) => ({
  date: `Feb ${String(i + 1).padStart(2, '0')}`,
  thisMonth: Math.floor(Math.random() * 600) + 400,
  lastMonth: Math.floor(Math.random() * 600) + 300,
}));

export const TotalSessionsChart = () => {
  return (
    <Card className="p-5 border border-border hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-background border border-border flex items-center justify-center transition-all duration-200">
            <Activity size={18} strokeWidth={2} className="text-primary" />
          </div>
          <h3 className="text-[15px] font-semibold text-text-primary">Total Sessions</h3>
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
          <h2 className="text-[28px] font-semibold text-text-primary leading-none tracking-tight">11,240</h2>
          <span className="text-[13px] font-medium text-success flex items-center gap-1">
            ↑ 4% <span className="text-text-tertiary font-normal">vs last month</span>
          </span>
        </div>
        <div className="flex items-center gap-4 text-[13px] flex-wrap">
          <span className="text-text-secondary">User per 2 days</span>
          <div className="flex items-center gap-4">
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
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barGap={1}>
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
          <Bar dataKey="lastMonth" fill="hsl(var(--text-secondary))" opacity={0.25} radius={[3, 3, 0, 0]} maxBarSize={8} />
          <Bar dataKey="thisMonth" fill="hsl(var(--text-primary))" radius={[3, 3, 0, 0]} maxBarSize={8} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};
