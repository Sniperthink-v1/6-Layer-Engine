import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign, Package, Wallet } from "lucide-react";

interface MetricCardProps {
  label: string;
  current: string;
  forecasted: string;
  change: number;
  icon: React.ReactNode;
}

const MetricCard = ({ label, current, forecasted, change, icon }: MetricCardProps) => {
  const isPositive = change >= 0;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="space-y-1">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-foreground">{current}</span>
          <span className="text-sm text-muted-foreground">current</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-semibold text-primary">{forecasted}</span>
          <span className="text-sm text-muted-foreground">forecasted</span>
        </div>
        <div className="flex items-center gap-1">
          {isPositive ? (
            <TrendingUp className="h-4 w-4 text-green-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-600" />
          )}
          <span className={`text-sm font-medium ${isPositive ? "text-green-600" : "text-red-600"}`}>
            {isPositive ? "+" : ""}{change.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
};

export const ProjectionSummary = () => {
  return (
    <Card className="h-fit sticky top-6">
      <CardHeader>
        <CardTitle>Performance Snapshot</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <MetricCard
          label="Revenue"
          current="₹18.5L"
          forecasted="₹22.8L"
          change={23.2}
          icon={<DollarSign className="h-4 w-4" />}
        />
        
        <MetricCard
          label="Gross Profit"
          current="₹6.2L"
          forecasted="₹7.8L"
          change={25.8}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        
        <MetricCard
          label="Inventory Value"
          current="₹12.3L"
          forecasted="₹13.1L"
          change={6.5}
          icon={<Package className="h-4 w-4" />}
        />
        
        <MetricCard
          label="Net Cashflow"
          current="₹3.2L"
          forecasted="₹4.5L"
          change={40.6}
          icon={<Wallet className="h-4 w-4" />}
        />

        <div className="pt-4 border-t">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">GP Margin</span>
              <span className="font-semibold text-foreground">33.5%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Cashflow Health</span>
              <span className="font-semibold text-green-600">Strong</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Inventory Turnover</span>
              <span className="font-semibold text-foreground">4.2x</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
