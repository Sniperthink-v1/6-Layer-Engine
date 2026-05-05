import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const data = [
  { month: "Sep", salary: 180000, rent: 45000, utilities: 12000, transport: 25000, marketing: 35000, misc: 18000 },
  { month: "Oct", salary: 185000, rent: 45000, utilities: 14000, transport: 28000, marketing: 40000, misc: 15000 },
  { month: "Nov", salary: 185000, rent: 45000, utilities: 13000, transport: 26000, marketing: 45000, misc: 20000 },
  { month: "Dec", salary: 190000, rent: 45000, utilities: 15000, transport: 30000, marketing: 50000, misc: 22000 },
  { month: "Jan", salary: 195000, rent: 48000, utilities: 16000, transport: 28000, marketing: 42000, misc: 18000 },
  { month: "Feb", salary: 195000, rent: 48000, utilities: 14000, transport: 25000, marketing: 38000, misc: 16000 },
];

const formatCurrency = (val: number) => `₹${(val / 1000).toFixed(0)}K`;

const expenseColors = {
  salary: "#1A6262",
  rent: "#E1A940",
  utilities: "#91C499",
  transport: "#FF6700",
  marketing: "#6366f1",
  misc: "#94a3b8",
};

export const OperatingExpensesChart = () => {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const total = payload.reduce((sum: number, p: any) => sum + p.value, 0);
      
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground mb-2">{label}</p>
          <div className="space-y-1 text-xs">
            {payload.map((item: any, idx: number) => (
              <p key={idx} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></span>
                  {item.name}:
                </span>
                <span className="font-medium">{formatCurrency(item.value)}</span>
              </p>
            ))}
            <p className="pt-1 border-t border-border mt-1 flex justify-between font-medium">
              <span>Total:</span>
              <span>{formatCurrency(total)}</span>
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
        <CardTitle className="text-base font-semibold">Operating Expenses Breakdown</CardTitle>
        <p className="text-xs text-muted-foreground">By category (monthly)</p>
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
                tickFormatter={formatCurrency}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: "10px", paddingTop: "8px" }}
                iconType="circle"
                iconSize={6}
              />
              <Bar dataKey="salary" stackId="a" fill={expenseColors.salary} name="Salary" />
              <Bar dataKey="rent" stackId="a" fill={expenseColors.rent} name="Rent" />
              <Bar dataKey="utilities" stackId="a" fill={expenseColors.utilities} name="Utilities" />
              <Bar dataKey="transport" stackId="a" fill={expenseColors.transport} name="Transport" />
              <Bar dataKey="marketing" stackId="a" fill={expenseColors.marketing} name="Marketing" />
              <Bar dataKey="misc" stackId="a" fill={expenseColors.misc} name="Misc" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
