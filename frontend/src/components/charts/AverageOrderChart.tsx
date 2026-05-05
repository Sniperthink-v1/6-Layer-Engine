import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell } from "recharts";
import { ShoppingCart, Info, Maximize2, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

const data = Array.from({ length: 28 }, (_, i) => ({
  date: `Feb ${String(i + 1).padStart(2, '0')}`,
  value: Math.floor(Math.random() * 800) + 400,
}));

export const AverageOrderChart = () => {
  return (
    <Card className="p-5 border border-border hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-background border border-border flex items-center justify-center transition-all duration-200">
            <ShoppingCart size={18} strokeWidth={2} className="text-primary" />
          </div>
          <h3 className="text-[15px] font-semibold text-text-primary">Average Order Value</h3>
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
        <div className="flex items-baseline gap-2">
          <h2 className="text-[28px] font-semibold text-text-primary leading-none tracking-tight">₹992</h2>
          <span className="text-[13px] font-medium text-success flex items-center gap-1">
            ↑ 2.4% <span className="text-text-tertiary font-normal">vs last month</span>
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data}>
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
            tickFormatter={(value) => `₹${value > 1000 ? value / 1000 + 'K' : value}`}
            ticks={[0, 500, 1000, 1500]}
            tick={{ fill: "hsl(var(--text-tertiary))" }}
          />
          <Bar dataKey="value" radius={[3, 3, 0, 0]} maxBarSize={8}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={index === 10 ? "hsl(var(--text-primary))" : "hsl(var(--primary))"}
                opacity={index === 10 ? 1 : 0.75}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};
