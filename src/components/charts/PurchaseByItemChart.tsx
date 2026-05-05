import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Package, Info, Maximize2, MoreHorizontal } from "lucide-react";

const data = [
  { item: "Raw Material A", cost: 45000, quantity: 850 },
  { item: "Raw Material B", cost: 38000, quantity: 720 },
  { item: "Component X", cost: 52000, quantity: 620 },
  { item: "Component Y", cost: 41000, quantity: 540 },
  { item: "Packaging", cost: 28000, quantity: 1200 },
  { item: "Chemical Z", cost: 35000, quantity: 480 },
];

export const PurchaseByItemChart = () => {
  return (
    <Card className="p-5 border border-border hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 group">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-assistive flex items-center justify-center">
            <Package size={16} strokeWidth={1.5} className="text-text-secondary" />
          </div>
          <h3 className="text-[15px] font-medium text-text-primary">Purchase by Item</h3>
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
      
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} vertical={false} />
          <XAxis 
            dataKey="item" 
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'hsl(var(--text-tertiary))' }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'hsl(var(--text-tertiary))' }}
            tickFormatter={(value) => `₹${value / 1000}k`}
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
            formatter={(value: number) => `₹${value.toLocaleString()}`}
          />
          <Legend 
            wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }}
            iconType="circle"
            iconSize={8}
          />
          <Bar dataKey="cost" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Cost (₹)" />
          <Bar dataKey="quantity" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name="Quantity" />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};
