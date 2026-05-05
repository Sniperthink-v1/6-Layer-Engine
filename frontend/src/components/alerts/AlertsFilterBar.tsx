import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

interface AlertsFilterBarProps {
  onFilterChange: (filters: AlertFilters) => void;
}

export interface AlertFilters {
  type: string[];
  severity: string[];
  status: string[];
  dateRange: string;
  category: string[];
}

export const AlertsFilterBar = ({ onFilterChange }: AlertsFilterBarProps) => {
  const [filters, setFilters] = useState<AlertFilters>({
    type: [],
    severity: [],
    status: [],
    dateRange: "all",
    category: [],
  });

  const alertTypes = [
    "Performance",
    "Operational",
    "Inventory",
    "Cashflow",
    "Risk/Compliance",
    "AI Anomalies",
  ];

  const severityLevels = ["Critical", "Warning", "Info"];
  const statusOptions = ["Open", "Snoozed", "Resolved"];
  const dateRanges = [
    { value: "all", label: "All Time" },
    { value: "today", label: "Today" },
    { value: "7days", label: "Last 7 Days" },
    { value: "30days", label: "Last 30 Days" },
    { value: "custom", label: "Custom" },
  ];
  const categories = ["Sales", "Purchases", "Inventory", "Cashflow", "Profitability"];

  const toggleFilter = (filterType: keyof AlertFilters, value: string) => {
    const currentValues = filters[filterType];
    let newValues;

    if (Array.isArray(currentValues)) {
      newValues = currentValues.includes(value)
        ? currentValues.filter((v) => v !== value)
        : [...currentValues, value];
    } else {
      newValues = value;
    }

    const newFilters = { ...filters, [filterType]: newValues };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearAllFilters = () => {
    const clearedFilters = {
      type: [],
      severity: [],
      status: [],
      dateRange: "all",
      category: [],
    };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const activeFilterCount = 
    filters.type.length + 
    filters.severity.length + 
    filters.status.length + 
    filters.category.length + 
    (filters.dateRange !== "all" ? 1 : 0);

  return (
    <div className="sticky top-0 z-40 bg-muted/30 border-b border-border py-4 px-6">
      <div className="flex flex-wrap items-center gap-3">
        {/* Alert Type Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Type:</span>
          <div className="flex gap-2">
            {alertTypes.map((type) => (
              <Button
                key={type}
                variant={filters.type.includes(type) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleFilter("type", type)}
                className="h-8"
              >
                {type}
              </Button>
            ))}
          </div>
        </div>

        {/* Severity Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Severity:</span>
          <div className="flex gap-2">
            {severityLevels.map((severity) => (
              <Button
                key={severity}
                variant={filters.severity.includes(severity) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleFilter("severity", severity)}
                className="h-8"
              >
                {severity}
              </Button>
            ))}
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Status:</span>
          <div className="flex gap-2">
            {statusOptions.map((status) => (
              <Button
                key={status}
                variant={filters.status.includes(status) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleFilter("status", status)}
                className="h-8"
              >
                {status}
              </Button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Category:</span>
          <div className="flex gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={filters.category.includes(category) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleFilter("category", category)}
                className="h-8"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {/* Date Range */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Date:</span>
          <Select value={filters.dateRange} onValueChange={(value) => toggleFilter("dateRange", value)}>
            <SelectTrigger className="w-[140px] h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {dateRanges.map((range) => (
                <SelectItem key={range.value} value={range.value}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Clear All */}
        {activeFilterCount > 0 && (
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="secondary" className="h-8 px-3">
              {activeFilterCount} active
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="h-8 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4 mr-1" />
              Clear All
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
