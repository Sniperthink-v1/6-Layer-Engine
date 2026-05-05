import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const productsData = [
  { name: "Premium Widget A", revenue: 450000, cogs: 306000, grossProfit: 144000, margin: 32 },
  { name: "Standard Widget B", revenue: 380000, cogs: 273600, grossProfit: 106400, margin: 28 },
  { name: "Basic Widget C", revenue: 310000, cogs: 235600, grossProfit: 74400, margin: 24 },
  { name: "Economy Widget D", revenue: 220000, cogs: 180400, grossProfit: 39600, margin: 18 },
  { name: "Budget Widget E", revenue: 150000, cogs: 127500, grossProfit: 22500, margin: 15 },
];

const maxProfit = Math.max(...productsData.map(p => p.grossProfit));

export const TopProfitableProducts = () => {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Most Profitable Products</CardTitle>
        <p className="text-xs text-muted-foreground">Top 5 by Gross Profit</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Header */}
          <div className="grid grid-cols-12 gap-2 text-[10px] font-medium text-muted-foreground uppercase tracking-wide pb-2 border-b border-border">
            <div className="col-span-4">Product</div>
            <div className="col-span-2 text-center">Margin</div>
            <div className="col-span-4">Gross Profit</div>
            <div className="col-span-2 text-right">Value</div>
          </div>

          {/* Rows */}
          {productsData.map((product, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-4">
                <p className="text-sm font-medium text-foreground truncate">{product.name}</p>
              </div>
              <div className="col-span-2 text-center">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  product.margin >= 30 
                    ? "bg-emerald-500/10 text-emerald-600"
                    : product.margin >= 20
                    ? "bg-amber-500/10 text-amber-600"
                    : "bg-red-500/10 text-red-500"
                }`}>
                  {product.margin}%
                </span>
              </div>
              <div className="col-span-4">
                <Progress 
                  value={(product.grossProfit / maxProfit) * 100} 
                  className="h-3 bg-muted [&>div]:bg-primary"
                />
              </div>
              <div className="col-span-2 text-right">
                <span className="text-sm font-medium text-foreground">
                  ₹{(product.grossProfit / 1000).toFixed(0)}K
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Total GP (Top 5)</span>
            <span className="font-semibold text-foreground">
              ₹{(productsData.reduce((sum, p) => sum + p.grossProfit, 0) / 100000).toFixed(2)}L
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
