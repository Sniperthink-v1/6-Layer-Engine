import { Search, Grid3x3, Filter, Users, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface DataGridToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filterCount: number;
  onColumnsClick: () => void;
  onFiltersClick: () => void;
  selectedView: string;
  onViewChange: (value: string) => void;
  onResetView: () => void;
}

export const DataGridToolbar = ({
  searchQuery,
  onSearchChange,
  filterCount,
  onColumnsClick,
  onFiltersClick,
  selectedView,
  onViewChange,
  onResetView,
}: DataGridToolbarProps) => {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b border-border">
      <div className="flex items-center gap-3 flex-1">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <Input
            placeholder="Search in this table"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 h-9 bg-background"
          />
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onColumnsClick}
          className="gap-2 h-9"
        >
          <Grid3x3 size={16} />
          Columns
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onFiltersClick}
          className="gap-2 h-9"
        >
          <Filter size={16} />
          Filters
          {filterCount > 0 && (
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 h-5 text-xs">
              {filterCount}
            </Badge>
          )}
        </Button>

        <Select defaultValue="none">
          <SelectTrigger className="w-[140px] h-9">
            <SelectValue placeholder="Group by" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border z-50">
            <SelectItem value="none">No grouping</SelectItem>
            <SelectItem value="category">By Category</SelectItem>
            <SelectItem value="supplier">By Supplier</SelectItem>
            <SelectItem value="status">By Status</SelectItem>
          </SelectContent>
        </Select>

        <Select defaultValue="this-month">
          <SelectTrigger className="w-[140px] h-9 gap-2">
            <Calendar size={16} />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border z-50">
            <SelectItem value="this-month">This month</SelectItem>
            <SelectItem value="last-month">Last month</SelectItem>
            <SelectItem value="custom">Custom range</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-3">
        <Select value={selectedView} onValueChange={onViewChange}>
          <SelectTrigger className="w-[160px] h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border z-50">
            <SelectItem value="default">View: Default</SelectItem>
            <SelectItem value="sales-overview">Sales Overview</SelectItem>
            <SelectItem value="monthly-report">Monthly Report</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="ghost" size="sm" onClick={onResetView}>
          Reset
        </Button>
      </div>
    </div>
  );
};
