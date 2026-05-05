import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Users, IndianRupee, TrendingDown } from "lucide-react";
import { DriverCard } from "./DriverCard";

export interface DriverValues {
  customers: number;
  newCustomersPerMonth: number;
  churnRate: number;
  avgRevenuePerCustomer: number;
  avgOrdersPerCustomer: number;
  avgDiscount: number;
  cogsPercent: number;
  operatingExpenses: number;
  otherFixedCosts: number;
}

interface DriversPanelProps {
  drivers: DriverValues;
  baselines: DriverValues;
  onChange: (key: keyof DriverValues, value: number) => void;
  targetMetric: string;
}

const formatCurrency = (val: number) => `₹${(val / 100000).toFixed(2)}L`;
const formatPercent = (val: number) => `${val}%`;

export const DriversPanel = ({ drivers, baselines, onChange, targetMetric }: DriversPanelProps) => {
  const [openSections, setOpenSections] = useState({
    customer: true,
    revenue: true,
    cost: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const getTargetLabel = () => {
    switch (targetMetric) {
      case "total-revenue": return "Total Revenue";
      case "net-profit": return "Net Profit";
      case "cash-balance": return "Cash Balance";
      case "customers": return "Number of Customers";
      default: return "Total Revenue";
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Key Drivers for {getTargetLabel()}</CardTitle>
        <p className="text-sm text-muted-foreground">
          Adjust any driver to see its impact on {getTargetLabel()} in real time.
        </p>
      </CardHeader>
      <CardContent className="space-y-4 max-h-[calc(100vh-380px)] overflow-y-auto pr-2">
        {/* Customer Drivers */}
        <Collapsible open={openSections.customer} onOpenChange={() => toggleSection("customer")}>
          <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <span className="font-medium text-sm">Customer Drivers</span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${openSections.customer ? "rotate-180" : ""}`} />
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 pt-3">
            <DriverCard
              name="Number of Customers"
              baseline={baselines.customers}
              value={drivers.customers}
              onChange={(val) => onChange("customers", val)}
              unit="customers"
              source="Tally"
              description="Unique customers (last 12M)"
              min={0}
              max={500}
            />
            <DriverCard
              name="New Customers per Month"
              baseline={baselines.newCustomersPerMonth}
              value={drivers.newCustomersPerMonth}
              onChange={(val) => onChange("newCustomersPerMonth", val)}
              unit="customers/month"
              source="Predicted"
              min={0}
              max={50}
            />
            <DriverCard
              name="Churn Rate"
              baseline={baselines.churnRate}
              value={drivers.churnRate}
              onChange={(val) => onChange("churnRate", val)}
              unit="%"
              source="Predicted"
              min={0}
              max={30}
              step={0.5}
              formatValue={formatPercent}
            />
          </CollapsibleContent>
        </Collapsible>

        {/* Revenue per Customer Drivers */}
        <Collapsible open={openSections.revenue} onOpenChange={() => toggleSection("revenue")}>
          <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
            <div className="flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-primary" />
              <span className="font-medium text-sm">Revenue per Customer Drivers</span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${openSections.revenue ? "rotate-180" : ""}`} />
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 pt-3">
            <DriverCard
              name="Avg Revenue per Customer (Yearly)"
              baseline={baselines.avgRevenuePerCustomer}
              value={drivers.avgRevenuePerCustomer}
              onChange={(val) => onChange("avgRevenuePerCustomer", val)}
              unit=""
              source="Tally"
              min={0}
              max={200000}
              step={1000}
              formatValue={formatCurrency}
            />
            <DriverCard
              name="Avg Orders per Customer"
              baseline={baselines.avgOrdersPerCustomer}
              value={drivers.avgOrdersPerCustomer}
              onChange={(val) => onChange("avgOrdersPerCustomer", val)}
              unit="orders"
              source="Tally"
              min={0}
              max={10}
              step={0.1}
            />
            <DriverCard
              name="Avg Discount"
              baseline={baselines.avgDiscount}
              value={drivers.avgDiscount}
              onChange={(val) => onChange("avgDiscount", val)}
              unit="%"
              source="Manual"
              min={0}
              max={30}
              step={0.5}
              formatValue={formatPercent}
            />
          </CollapsibleContent>
        </Collapsible>

        {/* Cost / Margin Drivers */}
        <Collapsible open={openSections.cost} onOpenChange={() => toggleSection("cost")}>
          <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-primary" />
              <span className="font-medium text-sm">Cost / Margin Drivers</span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${openSections.cost ? "rotate-180" : ""}`} />
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 pt-3">
            <DriverCard
              name="COGS as % of Revenue"
              baseline={baselines.cogsPercent}
              value={drivers.cogsPercent}
              onChange={(val) => onChange("cogsPercent", val)}
              unit="%"
              source="Tally"
              min={0}
              max={80}
              step={0.5}
              formatValue={formatPercent}
            />
            <DriverCard
              name="Operating Expenses (Yearly)"
              baseline={baselines.operatingExpenses}
              value={drivers.operatingExpenses}
              onChange={(val) => onChange("operatingExpenses", val)}
              unit=""
              source="Tally"
              min={0}
              max={5000000}
              step={10000}
              formatValue={formatCurrency}
            />
            <DriverCard
              name="Other Fixed Costs"
              baseline={baselines.otherFixedCosts}
              value={drivers.otherFixedCosts}
              onChange={(val) => onChange("otherFixedCosts", val)}
              unit=""
              source="Manual"
              min={0}
              max={2000000}
              step={10000}
              formatValue={formatCurrency}
            />
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
};
