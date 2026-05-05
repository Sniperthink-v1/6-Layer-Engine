import { Save, Download, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DataGridHeaderProps {
  selectedDataset: string;
  onDatasetChange: (value: string) => void;
  onSaveView: () => void;
  onExport: () => void;
}

const datasets = [
  { value: "sales", label: "Sales" },
  { value: "purchases", label: "Purchases" },
  { value: "inventory", label: "Inventory Movements" },
  { value: "customers", label: "Customers" },
  { value: "vendors", label: "Vendors" },
  { value: "products", label: "Products" },
];

export const DataGridHeader = ({
  selectedDataset,
  onDatasetChange,
  onSaveView,
  onExport,
}: DataGridHeaderProps) => {
  return (
    <div className="flex items-center justify-between py-6">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-semibold text-foreground">Data Grid</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Table:</span>
          <Select value={selectedDataset} onValueChange={onDatasetChange}>
            <SelectTrigger className="w-[200px] h-9 rounded-full border-border bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border z-50">
              {datasets.map((dataset) => (
                <SelectItem key={dataset.value} value={dataset.value}>
                  {dataset.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={onSaveView} className="gap-2">
          <Save size={16} />
          Save view
        </Button>
        <Button onClick={onExport} variant="outline" className="gap-2">
          <Download size={16} />
          Export
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <MoreVertical size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-popover border-border z-50">
            <DropdownMenuItem>Rename view</DropdownMenuItem>
            <DropdownMenuItem>Delete view</DropdownMenuItem>
            <DropdownMenuItem>Duplicate view</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};
