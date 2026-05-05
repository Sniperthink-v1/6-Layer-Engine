import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Package2, Info, Maximize2, MoreHorizontal } from "lucide-react";

const data = [
  { month: "Jan", units: 3200 },
  { month: "Feb", units: 3800 },
  { month: "Mar", units: 4200 },
  { month: "Apr", units: 3900 },
  { month: "May", units: 4500 },
  { month: "Jun", units: 4800 },
];

export const UnitsPurchasedChart = () => {
  return (
    <Card className="p-5 border border-border hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 group">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-assistive flex items-center justify-center">
            <Package2 size={16} strokeWidth={1.5} className="text-text-secondary" />
          </div>
          <h3 className="text-[15px] font-medium text-text-primary">Units Purchased</h3>
          <Button variant="ghost" size="icon" className="w-5 h-5 rounded hover:bg-assistive">
            <Info size={12} className="text-text-tertiary" />
          </Button>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Button variant="ghost" size="sm" className="h-7 px-3 text-xs rounded-lg hover:bg-assistive">
            View More
          </Button>
          <Button variant="ghost" size="icon" className="w-7 h-7 rounded-lg hover:bg-assistive">
            <Maximize2 size={14} className="text-text-secondary" />
          </Button>
          <Button variant="ghost" size="icon" className="w-7 h-7 rounded-lg hover:bg-assistive">
            <MoreHorizontal size={14} className="text-text-secondary" />
          </Button>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="unitsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} vertical={false} />
          <XAxis 
            dataKey="month" 
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'hsl(var(--text-tertiary))' }}
          />
          <YAxis 
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'hsl(var(--text-tertiary))' }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              fontSize: '12px',
              color: 'hsl(var(--text-primary))'
            }}
            formatter={(value: number) => value.toLocaleString()}
          />
          <Area 
            type="monotone" 
            dataKey="units" 
            stroke="hsl(var(--secondary))" 
            strokeWidth={2}
            fill="url(#unitsGradient)"
            strokeLinecap="round"
          />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
};
