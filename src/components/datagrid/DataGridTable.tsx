import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Column {
  id: string;
  label: string;
  sortable?: boolean;
  visible?: boolean;
}

interface DataGridTableProps {
  dataset: string;
  searchQuery: string;
}

// Dummy data generator
const generateDummyData = (dataset: string, count: number = 50) => {
  const data: any[] = [];
  
  for (let i = 1; i <= count; i++) {
    if (dataset === "sales") {
      data.push({
        id: `INV-${1000 + i}`,
        date: `2025-11-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
        customer: `Customer ${String.fromCharCode(65 + (i % 26))}`,
        product: `Product ${i % 10}`,
        quantity: Math.floor(Math.random() * 100) + 1,
        amount: `₹${(Math.random() * 50000 + 5000).toFixed(2)}`,
        status: ["Completed", "Pending", "Cancelled"][i % 3],
      });
    } else if (dataset === "purchases") {
      data.push({
        id: `PO-${2000 + i}`,
        date: `2025-11-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
        supplier: `Supplier ${String.fromCharCode(65 + (i % 15))}`,
        item: `Item ${i % 12}`,
        quantity: Math.floor(Math.random() * 200) + 10,
        cost: `₹${(Math.random() * 30000 + 2000).toFixed(2)}`,
        status: ["Received", "Ordered", "In Transit"][i % 3],
      });
    } else {
      data.push({
        id: `REC-${3000 + i}`,
        date: `2025-11-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
        name: `Record ${i}`,
        category: `Category ${i % 8}`,
        value: `₹${(Math.random() * 15000 + 1000).toFixed(2)}`,
        status: ["Active", "Inactive", "Pending"][i % 3],
      });
    }
  }
  
  return data;
};

const getColumns = (dataset: string): Column[] => {
  if (dataset === "sales") {
    return [
      { id: "id", label: "Invoice ID", sortable: true, visible: true },
      { id: "date", label: "Date", sortable: true, visible: true },
      { id: "customer", label: "Customer", sortable: true, visible: true },
      { id: "product", label: "Product", sortable: true, visible: true },
      { id: "quantity", label: "Quantity", sortable: true, visible: true },
      { id: "amount", label: "Amount", sortable: true, visible: true },
      { id: "status", label: "Status", sortable: true, visible: true },
    ];
  } else if (dataset === "purchases") {
    return [
      { id: "id", label: "PO Number", sortable: true, visible: true },
      { id: "date", label: "Date", sortable: true, visible: true },
      { id: "supplier", label: "Supplier", sortable: true, visible: true },
      { id: "item", label: "Item", sortable: true, visible: true },
      { id: "quantity", label: "Quantity", sortable: true, visible: true },
      { id: "cost", label: "Cost", sortable: true, visible: true },
      { id: "status", label: "Status", sortable: true, visible: true },
    ];
  } else {
    return [
      { id: "id", label: "Record ID", sortable: true, visible: true },
      { id: "date", label: "Date", sortable: true, visible: true },
      { id: "name", label: "Name", sortable: true, visible: true },
      { id: "category", label: "Category", sortable: true, visible: true },
      { id: "value", label: "Value", sortable: true, visible: true },
      { id: "status", label: "Status", sortable: true, visible: true },
    ];
  }
};

export const DataGridTable = ({ dataset, searchQuery }: DataGridTableProps) => {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  const columns = getColumns(dataset);
  const data = generateDummyData(dataset);

  const filteredData = searchQuery
    ? data.filter((row) =>
        Object.values(row).some((value) =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    : data;

  const handleSort = (columnId: string) => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  const toggleRowSelection = (id: string) => {
    const newSelection = new Set(selectedRows);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedRows(newSelection);
  };

  const toggleAllRows = () => {
    if (selectedRows.size === filteredData.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredData.map((row) => row.id)));
    }
  };

  const getSortIcon = (columnId: string) => {
    if (sortColumn !== columnId) {
      return <ChevronsUpDown size={14} className="opacity-50" />;
    }
    return sortDirection === "asc" ? (
      <ChevronUp size={14} />
    ) : (
      <ChevronDown size={14} />
    );
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <ScrollArea className="flex-1">
        <Table>
          <TableHeader className="sticky top-0 bg-muted z-10">
            <TableRow className="hover:bg-muted">
              <TableHead className="w-12">
                <Checkbox
                  checked={selectedRows.size === filteredData.length}
                  onCheckedChange={toggleAllRows}
                />
              </TableHead>
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {column.sortable ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSort(column.id)}
                      className="h-8 px-2 gap-1 hover:bg-background/50 -ml-2"
                    >
                      {column.label}
                      {getSortIcon(column.id)}
                    </Button>
                  ) : (
                    column.label
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.map((row, index) => (
              <TableRow
                key={row.id}
                className={`cursor-pointer ${
                  index % 2 === 0 ? "" : "bg-muted/30"
                } hover:bg-primary/5`}
              >
                <TableCell>
                  <Checkbox
                    checked={selectedRows.has(row.id)}
                    onCheckedChange={() => toggleRowSelection(row.id)}
                  />
                </TableCell>
                {columns.map((column) => (
                  <TableCell key={column.id} className="text-sm">
                    {column.id === "status" ? (
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          row[column.id] === "Completed" ||
                          row[column.id] === "Received" ||
                          row[column.id] === "Active"
                            ? "bg-success/20 text-success-foreground"
                            : row[column.id] === "Pending" ||
                              row[column.id] === "Ordered"
                            ? "bg-secondary/20 text-secondary-foreground"
                            : "bg-destructive/20 text-destructive-foreground"
                        }`}
                      >
                        {row[column.id]}
                      </span>
                    ) : (
                      row[column.id]
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>

      <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-background">
        <div className="text-sm text-muted-foreground">
          Showing 1–{Math.min(50, filteredData.length)} of {filteredData.length} records
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Rows per page:</span>
            <select className="h-8 px-2 rounded border border-border bg-background text-sm">
              <option>25</option>
              <option>50</option>
              <option>100</option>
            </select>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled>
              «
            </Button>
            <Button variant="default" size="sm">
              1
            </Button>
            <Button variant="outline" size="sm">
              2
            </Button>
            <Button variant="outline" size="sm">
              3
            </Button>
            <Button variant="outline" size="sm">
              »
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
