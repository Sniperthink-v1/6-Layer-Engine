import { ReportCard } from "./ReportCard";
import { toast } from "sonner";

const inventoryReports = [
  {
    id: "stock-movement",
    title: "Stock Movement Report",
    description: "Track inventory movements including receipts, issues, transfers, and adjustments over time.",
    lastGenerated: "Dec 2, 2025",
    frequency: "Daily",
  },
  {
    id: "reorder-stockout",
    title: "Reorder & Stock-out Risk Report",
    description: "Identify items at risk of stock-out and generate smart reorder recommendations.",
    lastGenerated: "Dec 2, 2025",
    frequency: "Daily",
  },
  {
    id: "product-profitability",
    title: "Product Profitability Report",
    description: "Analyse profit margins and contribution by product, category, and SKU.",
    lastGenerated: "Nov 30, 2025",
    frequency: "Weekly",
  },
  {
    id: "inventory-valuation",
    title: "Inventory Valuation Report",
    description: "Current inventory value breakdown using FIFO, LIFO, or weighted average methods.",
    lastGenerated: "Dec 1, 2025",
    frequency: "Weekly",
  },
];

export const InventoryReports = () => {
  const handleView = (reportId: string) => {
    toast.info(`Opening ${reportId} report...`);
  };

  const handleDownload = (reportId: string) => {
    toast.success(`Downloading ${reportId} report...`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text-primary mb-1">Inventory Reports</h2>
        <p className="text-sm text-text-secondary">
          Stock management, movement tracking, and valuation reports
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {inventoryReports.map((report) => (
          <ReportCard
            key={report.id}
            title={report.title}
            description={report.description}
            lastGenerated={report.lastGenerated}
            frequency={report.frequency}
            onView={() => handleView(report.id)}
            onDownload={() => handleDownload(report.id)}
          />
        ))}
      </div>
    </div>
  );
};
