import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Target, Calendar, Database } from "lucide-react";

interface ProjectionStepperBarProps {
  targetMetric: string;
  setTargetMetric: (value: string) => void;
  period: string;
  setPeriod: (value: string) => void;
  baselineMode: string;
  setBaselineMode: (value: string) => void;
}

const targetMetrics = [
  { value: "total-revenue", label: "Total Revenue" },
  { value: "net-profit", label: "Net Profit" },
  { value: "cash-balance", label: "Cash Balance" },
  { value: "customers", label: "Number of Customers" },
  { value: "product-revenue", label: "Product Revenue" },
];

const periods = [
  { value: "1m", label: "Next 1M" },
  { value: "3m", label: "Next 3M" },
  { value: "6m", label: "Next 6M" },
  { value: "12m", label: "Next 12M" },
];

export const ProjectionStepperBar = ({
  targetMetric,
  setTargetMetric,
  period,
  setPeriod,
  baselineMode,
  setBaselineMode,
}: ProjectionStepperBarProps) => {
  const getTargetLabel = () => targetMetrics.find(m => m.value === targetMetric)?.label || "Total Revenue";
  const getPeriodLabel = () => {
    const p = periods.find(p => p.value === period);
    if (period === "12m") return "Next 12 Months (Apr 2025 – Mar 2026)";
    return p?.label || "Next 12M";
  };

  return (
    <div className="space-y-4">
      {/* Stepper Bar */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Step 1: Target Metric */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                1
              </div>
              <span className="text-sm font-medium text-foreground">Target Metric</span>
              <Target className="w-4 h-4 text-muted-foreground" />
            </div>
            <Select value={targetMetric} onValueChange={setTargetMetric}>
              <SelectTrigger className="w-full bg-background">
                <SelectValue placeholder="Select target" />
              </SelectTrigger>
              <SelectContent>
                {targetMetrics.map((metric) => (
                  <SelectItem key={metric.value} value={metric.value}>
                    {metric.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Step 2: Period */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                2
              </div>
              <span className="text-sm font-medium text-foreground">Period</span>
              <Calendar className="w-4 h-4 text-muted-foreground" />
            </div>
            <ToggleGroup
              type="single"
              value={period}
              onValueChange={(val) => val && setPeriod(val)}
              className="justify-start flex-wrap"
            >
              {periods.map((p) => (
                <ToggleGroupItem
                  key={p.value}
                  value={p.value}
                  className="px-3 py-1.5 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  {p.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          {/* Step 3: Baseline */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                3
              </div>
              <span className="text-sm font-medium text-foreground">Baseline</span>
              <Database className="w-4 h-4 text-muted-foreground" />
            </div>
            <ToggleGroup
              type="single"
              value={baselineMode}
              onValueChange={(val) => val && setBaselineMode(val)}
              className="justify-start"
            >
              <ToggleGroupItem
                value="actuals"
                className="px-4 py-1.5 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
              >
                Actuals (Today)
              </ToggleGroupItem>
              <ToggleGroupItem
                value="predicted"
                className="px-4 py-1.5 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
              >
                Predicted
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </div>

      {/* Info Line */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-4 py-2">
        <span className="font-medium text-foreground">Target:</span> {getTargetLabel()}
        <span className="mx-2">·</span>
        <span className="font-medium text-foreground">Period:</span> {getPeriodLabel()}
        <span className="mx-2">·</span>
        <span className="font-medium text-foreground">Baseline:</span> {baselineMode === "actuals" ? "Actuals" : "Predicted"}
      </div>
    </div>
  );
};
