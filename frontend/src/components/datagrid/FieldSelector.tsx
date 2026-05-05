import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface FieldCategory {
  id: string;
  label: string;
  fields: { id: string; label: string }[];
}

const fieldCategories: FieldCategory[] = [
  {
    id: "timeline",
    label: "Timeline",
    fields: [
      { id: "month", label: "Month" },
      { id: "quarter", label: "Quarter" },
      { id: "year", label: "Year" },
      { id: "week", label: "Week Number" },
      { id: "date", label: "Date" },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    fields: [
      { id: "sales_amount", label: "Sales Amount" },
      { id: "order_count", label: "No. of Orders" },
      { id: "avg_order_value", label: "Avg Order Value" },
      { id: "discount", label: "Discount" },
      { id: "tax_amount", label: "Tax Amount" },
    ],
  },
  {
    id: "products",
    label: "Products",
    fields: [
      { id: "product_name", label: "Product Name" },
      { id: "best_selling_product", label: "Best Selling Product" },
      { id: "product_category", label: "Product Category" },
      { id: "units_sold", label: "Units Sold" },
    ],
  },
  {
    id: "customers",
    label: "Customers",
    fields: [
      { id: "customer_name", label: "Customer Name" },
      { id: "customer_type", label: "Customer Type" },
      { id: "region", label: "Region" },
      { id: "customer_count", label: "Customer Count" },
    ],
  },
  {
    id: "vendors",
    label: "Vendors",
    fields: [
      { id: "vendor_name", label: "Vendor Name" },
      { id: "vendor_category", label: "Vendor Category" },
      { id: "payment_terms", label: "Payment Terms" },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    fields: [
      { id: "stock_level", label: "Stock Level" },
      { id: "reorder_point", label: "Reorder Point" },
      { id: "warehouse", label: "Warehouse" },
    ],
  },
  {
    id: "payments",
    label: "Payments",
    fields: [
      { id: "payment_method", label: "Payment Method" },
      { id: "payment_status", label: "Payment Status" },
      { id: "payment_date", label: "Payment Date" },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    fields: [
      { id: "revenue", label: "Revenue" },
      { id: "profit", label: "Profit" },
      { id: "margin", label: "Margin %" },
      { id: "expenses", label: "Expenses" },
    ],
  },
];

interface FieldSelectorProps {
  selectedFields: string[];
  onFieldToggle: (fieldId: string) => void;
}

export const FieldSelector = ({
  selectedFields,
  onFieldToggle,
}: FieldSelectorProps) => {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([
    "timeline",
    "sales",
  ]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  return (
    <div className="border border-border rounded-lg bg-background h-full flex flex-col">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground">Available Fields</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Select fields to add to your table
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {fieldCategories.map((category) => {
            const isExpanded = expandedCategories.includes(category.id);
            return (
              <div key={category.id} className="mb-2">
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted/50 transition-colors"
                >
                  {isExpanded ? (
                    <ChevronDown size={16} className="text-muted-foreground" />
                  ) : (
                    <ChevronRight size={16} className="text-muted-foreground" />
                  )}
                  <span className="font-medium text-sm text-foreground">
                    {category.label}
                  </span>
                </button>

                {isExpanded && (
                  <div className="ml-6 mt-1 space-y-1">
                    {category.fields.map((field) => (
                      <label
                        key={field.id}
                        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted/30 cursor-pointer transition-colors"
                      >
                        <Checkbox
                          checked={selectedFields.includes(field.id)}
                          onCheckedChange={() => onFieldToggle(field.id)}
                        />
                        <span className="text-sm text-foreground">
                          {field.label}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
