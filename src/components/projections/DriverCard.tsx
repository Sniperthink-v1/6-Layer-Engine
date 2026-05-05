import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RotateCcw } from "lucide-react";

interface DriverCardProps {
  name: string;
  baseline: number;
  value: number;
  onChange: (value: number) => void;
  unit: string;
  source: "Tally" | "Predicted" | "Manual";
  description?: string;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (val: number) => string;
}

export const DriverCard = ({
  name,
  baseline,
  value,
  onChange,
  unit,
  source,
  description,
  min = 0,
  max = baseline * 2,
  step = 1,
  formatValue,
}: DriverCardProps) => {
  const percentChange = baseline > 0 ? ((value - baseline) / baseline) * 100 : 0;
  const absoluteChange = value - baseline;
  const isChanged = value !== baseline;

  const getSourceColor = () => {
    switch (source) {
      case "Tally": return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case "Predicted": return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      default: return "bg-blue-500/10 text-blue-600 border-blue-500/20";
    }
  };

  const displayValue = formatValue ? formatValue(value) : value.toLocaleString("en-IN");
  const displayBaseline = formatValue ? formatValue(baseline) : baseline.toLocaleString("en-IN");

  return (
    <div className={`p-4 rounded-lg border transition-all duration-200 ${isChanged ? "border-primary/50 bg-primary/5" : "border-border bg-card"}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm text-foreground">{name}</span>
          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${getSourceColor()}`}>
            {source}
          </Badge>
        </div>
        {isChanged && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => onChange(baseline)}
          >
            <RotateCcw className="w-3 h-3" />
          </Button>
        )}
      </div>

      {/* Baseline Info */}
      <div className="text-xs text-muted-foreground mb-3">
        Baseline: <span className="font-medium text-foreground">{displayBaseline}</span> {unit}
        {description && <span className="ml-1">({description})</span>}
      </div>

      {/* Slider */}
      <div className="mb-3">
        <Slider
          value={[value]}
          onValueChange={([val]) => onChange(val)}
          min={min}
          max={max}
          step={step}
          className="w-full"
        />
      </div>

      {/* Value Input & Change */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Input
            type="number"
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-24 h-8 text-sm"
          />
          <span className="text-xs text-muted-foreground">{unit}</span>
        </div>
        
        {isChanged && (
          <div className={`text-xs font-medium ${percentChange >= 0 ? "text-emerald-600" : "text-red-500"}`}>
            {percentChange >= 0 ? "+" : ""}{percentChange.toFixed(1)}%
            <span className="text-muted-foreground ml-1">
              ({absoluteChange >= 0 ? "+" : ""}{formatValue ? formatValue(absoluteChange) : absoluteChange.toLocaleString("en-IN")})
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
