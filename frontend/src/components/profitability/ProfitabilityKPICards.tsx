import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Wallet, PiggyBank, Percent, Calculator } from "lucide-react";

const kpiData = [
  {
    title: "Gross Profit",
    value: "₹4,80,000",
    change: "+12.5%",
    isPositive: true,
    formula: "Revenue – COGS",
    icon: Wallet,
    description: "From Sales Vouchers minus Cost of Goods Sold",
  },
  {
    title: "Net Profit",
    value: "₹1,56,000",
    change: "+8.2%",
    isPositive: true,
    formula: "Gross Profit – Operating Expenses – Taxes",
    icon: PiggyBank,
    description: "After all operating expenses and taxes",
  },
  {
    title: "Profit Margin %",
    value: "15.2%",
    change: "+2.1%",
    isPositive: true,
    formula: "(Net Profit / Revenue) × 100",
    icon: Percent,
    description: "Net profit as percentage of revenue",
  },
  {
    title: "Operating Expense Ratio",
    value: "22%",
    change: "-1.5%",
    isPositive: true,
    formula: "(Operating Expenses / Revenue) × 100",
    icon: Calculator,
    description: "Operating costs relative to revenue",
  },
];

export const ProfitabilityKPICards = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {kpiData.map((kpi, index) => (
        <Card key={index} className="bg-card border-border hover:shadow-lg transition-shadow duration-200">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2.5 rounded-xl bg-primary/10">
                <kpi.icon className="w-5 h-5 text-primary" />
              </div>
              <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                kpi.isPositive 
                  ? "bg-emerald-500/10 text-emerald-600" 
                  : "bg-red-500/10 text-red-500"
              }`}>
                {kpi.isPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {kpi.change}
              </div>
            </div>
            
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                {kpi.title}
              </p>
              <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
            </div>

            <div className="mt-3 pt-3 border-t border-border/50">
              <p className="text-[10px] text-muted-foreground">
                <span className="font-medium text-foreground/70">Formula:</span> {kpi.formula}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
