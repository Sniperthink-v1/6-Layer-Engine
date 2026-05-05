import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AlertFilters {
  businessFunction: string[];
  severity: string[];
  status: string;
  timeRange: string;
}

interface AlertsInboxFiltersProps {
  filters: AlertFilters;
  onFilterChange: (filters: AlertFilters) => void;
}

export const AlertsInboxFilters = ({
  filters,
  onFilterChange,
}: AlertsInboxFiltersProps) => {
  const businessFunctions = [
    "Cashflow",
    "Revenue",
    "Inventory",
    "Receivables",
    "Profitability",
    "Vendors",
    "Customers",
  ];

  const severityLevels = [
    { value: "High", color: "bg-red-100 text-red-800 border-red-200" },
    { value: "Medium", color: "bg-amber-100 text-amber-800 border-amber-200" },
    { value: "Low", color: "bg-cyan-100 text-cyan-800 border-cyan-200" },
  ];

  const statusOptions = ["All", "Open", "Snoozed", "Resolved", "Dismissed"];
  const timeRanges = [
    { value: "today", label: "Today" },
    { value: "7days", label: "Last 7 days" },
    { value: "month", label: "This month" },
    { value: "custom", label: "Custom" },
  ];

  const toggleBusinessFunction = (func: string) => {
    const newFunctions = filters.businessFunction.includes(func)
      ? filters.businessFunction.filter((f) => f !== func)
      : [...filters.businessFunction, func];
    onFilterChange({ ...filters, businessFunction: newFunctions });
  };

  const toggleSeverity = (severity: string) => {
    const newSeverity = filters.severity.includes(severity)
      ? filters.severity.filter((s) => s !== severity)
      : [...filters.severity, severity];
    onFilterChange({ ...filters, severity: newSeverity });
  };

  const clearAllFilters = () => {
    onFilterChange({
      businessFunction: [],
      severity: [],
      status: "All",
      timeRange: "7days",
    });
  };

  const activeFilterCount =
    filters.businessFunction.length +
    filters.severity.length +
    (filters.status !== "All" ? 1 : 0) +
    (filters.timeRange !== "7days" ? 1 : 0);

  return (
    <div className="p-4 border-b border-border space-y-4">
      {/* Business Function Chips */}
      <div className="flex flex-wrap gap-2">
        {businessFunctions.map((func) => (
          <Badge
            key={func}
            variant={filters.businessFunction.includes(func) ? "default" : "outline"}
            className={cn(
              "cursor-pointer transition-colors",
              filters.businessFunction.includes(func)
                ? "bg-primary text-primary-foreground"
                : "bg-background hover:bg-muted"
            )}
            onClick={() => toggleBusinessFunction(func)}
          >
            {func}
          </Badge>
        ))}
      </div>

      {/* Second Row: Severity + Status + Time */}
      <div className="flex items-center gap-4 flex-wrap">
        {/* Severity Toggles */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Severity:</span>
          <div className="flex gap-1">
            {severityLevels.map((level) => (
              <Badge
                key={level.value}
                variant="outline"
                className={cn(
                  "cursor-pointer transition-colors",
                  filters.severity.includes(level.value)
                    ? level.color
                    : "bg-background text-muted-foreground"
                )}
                onClick={() => toggleSeverity(level.value)}
              >
                {level.value}
              </Badge>
            ))}
          </div>
        </div>

        {/* Status Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Status:</span>
          <Select
            value={filters.status}
            onValueChange={(value) => onFilterChange({ ...filters, status: value })}
          >
            <SelectTrigger className="h-8 w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Time Range Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Time:</span>
          <Select
            value={filters.timeRange}
            onValueChange={(value) => onFilterChange({ ...filters, timeRange: value })}
          >
            <SelectTrigger className="h-8 w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeRanges.map((range) => (
                <SelectItem key={range.value} value={range.value}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Clear All */}
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs text-muted-foreground hover:text-foreground ml-auto"
            onClick={clearAllFilters}
          >
            <X className="h-3 w-3 mr-1" />
            Clear ({activeFilterCount})
          </Button>
        )}
      </div>
    </div>
  );
};
