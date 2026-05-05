import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Database } from "lucide-react";

interface CreateTableCanvasProps {
  selectedFields: string[];
}

// Field metadata for display
const fieldMetadata: Record<string, { label: string; category: string }> = {
  month: { label: "Month", category: "Timeline" },
  quarter: { label: "Quarter", category: "Timeline" },
  year: { label: "Year", category: "Timeline" },
  week: { label: "Week Number", category: "Timeline" },
  date: { label: "Date", category: "Timeline" },
  sales_amount: { label: "Sales Amount", category: "Sales" },
  order_count: { label: "No. of Orders", category: "Sales" },
  avg_order_value: { label: "Avg Order Value", category: "Sales" },
  discount: { label: "Discount", category: "Sales" },
  tax_amount: { label: "Tax Amount", category: "Sales" },
  product_name: { label: "Product Name", category: "Products" },
  best_selling_product: { label: "Best Selling Product", category: "Products" },
  product_category: { label: "Product Category", category: "Products" },
  units_sold: { label: "Units Sold", category: "Products" },
  customer_name: { label: "Customer Name", category: "Customers" },
  customer_type: { label: "Customer Type", category: "Customers" },
  region: { label: "Region", category: "Customers" },
  customer_count: { label: "Customer Count", category: "Customers" },
  vendor_name: { label: "Vendor Name", category: "Vendors" },
  vendor_category: { label: "Vendor Category", category: "Vendors" },
  payment_terms: { label: "Payment Terms", category: "Vendors" },
  stock_level: { label: "Stock Level", category: "Inventory" },
  reorder_point: { label: "Reorder Point", category: "Inventory" },
  warehouse: { label: "Warehouse", category: "Inventory" },
  payment_method: { label: "Payment Method", category: "Payments" },
  payment_status: { label: "Payment Status", category: "Payments" },
  payment_date: { label: "Payment Date", category: "Payments" },
  revenue: { label: "Revenue", category: "Finance" },
  profit: { label: "Profit", category: "Finance" },
  margin: { label: "Margin %", category: "Finance" },
  expenses: { label: "Expenses", category: "Finance" },
};

// Generate dummy data based on selected fields
const generateDummyData = (fields: string[], count: number = 10) => {
  const data: any[] = [];
  
  for (let i = 0; i < count; i++) {
    const row: any = {};
    fields.forEach((field) => {
      switch (field) {
        case "month":
          row[field] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"][i % 6];
          break;
        case "quarter":
          row[field] = `Q${(i % 4) + 1}`;
          break;
        case "year":
          row[field] = 2025;
          break;
        case "week":
          row[field] = (i % 52) + 1;
          break;
        case "date":
          row[field] = `2025-11-${String((i % 28) + 1).padStart(2, "0")}`;
          break;
        case "sales_amount":
        case "revenue":
          row[field] = `₹${(Math.random() * 50000 + 10000).toFixed(2)}`;
          break;
        case "order_count":
        case "customer_count":
        case "units_sold":
          row[field] = Math.floor(Math.random() * 100) + 1;
          break;
        case "avg_order_value":
        case "discount":
        case "tax_amount":
        case "profit":
        case "expenses":
          row[field] = `₹${(Math.random() * 5000 + 500).toFixed(2)}`;
          break;
        case "margin":
          row[field] = `${(Math.random() * 30 + 10).toFixed(1)}%`;
          break;
        case "product_name":
          row[field] = `Product ${String.fromCharCode(65 + (i % 10))}`;
          break;
        case "best_selling_product":
          row[field] = `Product ${String.fromCharCode(65 + (i % 5))}`;
          break;
        case "product_category":
          row[field] = ["Electronics", "Clothing", "Food", "Furniture"][i % 4];
          break;
        case "customer_name":
          row[field] = `Customer ${String.fromCharCode(65 + (i % 26))}`;
          break;
        case "customer_type":
          row[field] = ["Retail", "Wholesale", "Enterprise"][i % 3];
          break;
        case "region":
          row[field] = ["North", "South", "East", "West"][i % 4];
          break;
        case "vendor_name":
          row[field] = `Vendor ${String.fromCharCode(65 + (i % 15))}`;
          break;
        case "vendor_category":
          row[field] = ["Manufacturer", "Distributor", "Wholesaler"][i % 3];
          break;
        case "payment_terms":
          row[field] = ["Net 30", "Net 60", "COD"][i % 3];
          break;
        case "stock_level":
        case "reorder_point":
          row[field] = Math.floor(Math.random() * 500) + 50;
          break;
        case "warehouse":
          row[field] = `Warehouse ${String.fromCharCode(65 + (i % 5))}`;
          break;
        case "payment_method":
          row[field] = ["Credit Card", "Bank Transfer", "Cash"][i % 3];
          break;
        case "payment_status":
          row[field] = ["Paid", "Pending", "Overdue"][i % 3];
          break;
        case "payment_date":
          row[field] = `2025-11-${String((i % 28) + 1).padStart(2, "0")}`;
          break;
        default:
          row[field] = `Value ${i + 1}`;
      }
    });
    data.push(row);
  }
  
  return data;
};

export const CreateTableCanvas = ({ selectedFields }: CreateTableCanvasProps) => {
  if (selectedFields.length === 0) {
    return (
      <div className="border border-border rounded-lg bg-background h-full flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <Database className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No fields selected
          </h3>
          <p className="text-sm text-muted-foreground">
            Pick some fields from the left panel to generate your custom table.
          </p>
        </div>
      </div>
    );
  }

  const data = generateDummyData(selectedFields);

  return (
    <div className="border border-border rounded-lg bg-background h-full flex flex-col">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground">
          Preview ({selectedFields.length} columns, {data.length} rows)
        </h3>
      </div>

      <ScrollArea className="flex-1">
        <Table>
          <TableHeader className="sticky top-0 bg-muted z-10">
            <TableRow className="hover:bg-muted">
              {selectedFields.map((fieldId) => (
                <TableHead
                  key={fieldId}
                  className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {fieldMetadata[fieldId]?.label || fieldId}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow
                key={index}
                className={`${
                  index % 2 === 0 ? "" : "bg-muted/30"
                } hover:bg-primary/5`}
              >
                {selectedFields.map((fieldId) => (
                  <TableCell key={fieldId} className="text-sm">
                    {row[fieldId]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
};
