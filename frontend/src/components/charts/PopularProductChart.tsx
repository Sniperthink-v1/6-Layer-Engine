import { Card } from "@/components/ui/card";
import { Award, Info, Maximize2, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

const products = [
  { name: "Macbook Air M2 2022 13 Inch", sales: 8172, color: "bg-primary", progress: 100 },
  { name: "Macbook Pro 14 Inch 512GB M1 Pro", sales: 6345, color: "bg-secondary", progress: 78 },
  { name: "Macbook iMac Mini Pro M2 2023", sales: 3287, color: "bg-accent", progress: 40 },
  { name: "APPLE 32\" R6KD Pro Display XDR", sales: 2456, color: "bg-success", progress: 30 },
];

export const PopularProductChart = () => {
  return (
    <Card className="p-5 border border-border hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-background border border-border flex items-center justify-center transition-all duration-200">
            <Award size={18} strokeWidth={2} className="text-secondary" />
          </div>
          <h3 className="text-[15px] font-semibold text-text-primary">Popular Product</h3>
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

      <div className="space-y-5">
        {products.map((product, index) => (
          <div key={index} className="space-y-2 group/item cursor-pointer">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-text-primary font-medium group-hover/item:text-primary transition-colors">{product.name}</span>
              <span className="text-text-tertiary font-medium">{product.sales.toLocaleString()} Sales</span>
            </div>
            <div className="relative h-1.5 bg-assistive rounded-full overflow-hidden">
              <div 
                className={`absolute inset-y-0 left-0 ${product.color} rounded-full transition-all duration-300 group-hover/item:shadow-[0_2px_6px_rgba(0,0,0,0.15)]`}
                style={{ width: `${product.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-[11px] text-text-tertiary">
        <span>0</span>
        <span>2K</span>
        <span>4K</span>
        <span>6K</span>
        <span>8K</span>
      </div>
    </Card>
  );
};
