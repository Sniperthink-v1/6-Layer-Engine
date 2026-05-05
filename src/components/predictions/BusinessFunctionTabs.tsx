import { cn } from "@/lib/utils";

const businessFunctions = [
  { id: "all", label: "All" },
  { id: "revenue-sales", label: "Revenue & Sales" },
  { id: "receivables-payables", label: "Receivables & Payables" },
  { id: "cashflow", label: "Cashflow" },
  { id: "inventory", label: "Inventory" },
  { id: "profitability", label: "Profitability" },
  { id: "customers", label: "Customers" },
  { id: "vendors", label: "Vendors" }
];

interface BusinessFunctionTabsProps {
  activeFunction: string;
  onFunctionChange: (functionId: string) => void;
}

export const BusinessFunctionTabs = ({
  activeFunction,
  onFunctionChange
}: BusinessFunctionTabsProps) => {
  return (
    <div className="flex flex-wrap gap-2 p-1 bg-muted/50 rounded-xl">
      {businessFunctions.map((func) => (
        <button
          key={func.id}
          onClick={() => onFunctionChange(func.id)}
          className={cn(
            "px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200",
            activeFunction === func.id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-background/50"
          )}
        >
          {func.label}
        </button>
      ))}
    </div>
  );
};

export { businessFunctions };
