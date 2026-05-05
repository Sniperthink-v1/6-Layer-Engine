import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";

interface PredictionHeaderProps {
  timeRange: string;
  onTimeRangeChange: (value: string) => void;
  selectedCategories: string[];
  onCategoriesChange: (categories: string[]) => void;
  onSaveView: () => void;
}

const categories = ["Sales", "Purchases", "Inventory", "Cashflow", "Profitability"];

const contextualFilters = {
  Sales: ["Product", "SKU", "Category"],
  Purchases: ["Supplier", "Category"],
  Inventory: ["SKU", "Warehouse"],
  Cashflow: ["Customer/Vendor"],
  Profitability: ["Category/Product"]
};

export const PredictionHeader = ({
  timeRange,
  onTimeRangeChange,
  selectedCategories,
  onCategoriesChange,
  onSaveView
}: PredictionHeaderProps) => {
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      onCategoriesChange(selectedCategories.filter(c => c !== category));
    } else {
      onCategoriesChange([...selectedCategories, category]);
    }
  };

  const getContextualFiltersForSelected = () => {
    const filters = new Set<string>();
    selectedCategories.forEach(cat => {
      const catFilters = contextualFilters[cat as keyof typeof contextualFilters];
      if (catFilters) {
        catFilters.forEach(f => filters.add(f));
      }
    });
    return Array.from(filters);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-semibold text-foreground">Predictions</h1>
          
          <Select value={timeRange} onValueChange={onTimeRangeChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Next 7 Days</SelectItem>
              <SelectItem value="30days">Next 30 Days</SelectItem>
              <SelectItem value="3months">Next 3 Months</SelectItem>
              <SelectItem value="6months">Next 6 Months</SelectItem>
              <SelectItem value="12months">Next 12 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={onSaveView}>
          <Save className="mr-2 h-4 w-4" />
          Save Prediction View
        </Button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-muted-foreground">Categories:</span>
          {categories.map(cat => (
            <Badge
              key={cat}
              variant={selectedCategories.includes(cat) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleCategory(cat)}
            >
              {cat}
            </Badge>
          ))}
        </div>

        {selectedCategories.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground">Filters:</span>
            {getContextualFiltersForSelected().map(filter => (
              <Select
                key={filter}
                value={activeFilters[filter] || "all"}
                onValueChange={(value) => setActiveFilters({...activeFilters, [filter]: value})}
              >
                <SelectTrigger className="w-[160px] h-8">
                  <SelectValue placeholder={filter} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All {filter}</SelectItem>
                  <SelectItem value="option1">Option 1</SelectItem>
                  <SelectItem value="option2">Option 2</SelectItem>
                </SelectContent>
              </Select>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
