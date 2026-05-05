import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { StrategyCard } from "./StrategyCard";

export const StrategyBuilder = () => {
  const strategies = [
    {
      title: "Increase Monthly Sales by 20%",
      period: "Jan 2025 - Jun 2025",
      tactics: [
        "Improve average order value by 10%",
        "Increase sales volume by 12%",
        "Push high-margin SKUs (Electronics)",
        "Launch seasonal campaigns"
      ],
      impact: "₹4.5L additional revenue",
      impactPercent: 20
    },
    {
      title: "Stabilize Cashflow",
      period: "Feb 2025 - Jul 2025",
      tactics: [
        "Reduce payment delays by 5 days",
        "Improve credit collection timeline",
        "Negotiate extended payment terms with suppliers",
        "Reduce non-essential expenses by 8%"
      ],
      impact: "₹2.2L improved cashflow",
      impactPercent: 35
    },
    {
      title: "Optimize Inventory Management",
      period: "Jan 2025 - Dec 2025",
      tactics: [
        "Reduce dead stock by 15%",
        "Increase safety stock for top 10 SKUs",
        "Implement JIT ordering for slow movers",
        "Negotiate bulk discounts with key suppliers"
      ],
      impact: "₹1.8L cost savings",
      impactPercent: 12
    }
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Business Strategies</CardTitle>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add New Strategy
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {strategies.map((strategy, idx) => (
          <StrategyCard
            key={idx}
            title={strategy.title}
            period={strategy.period}
            tactics={strategy.tactics}
            impact={strategy.impact}
            impactPercent={strategy.impactPercent}
          />
        ))}
      </CardContent>
    </Card>
  );
};
