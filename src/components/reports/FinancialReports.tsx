import { ReportCard } from "./ReportCard";
import { toast } from "sonner";

const financialReports = [
  {
    id: "revenue",
    title: "Revenue Report",
    description: "Track revenue streams, growth trends, and revenue breakdown by product, region, and customer segment.",
    lastGenerated: "Dec 2, 2025",
    frequency: "Daily",
  },
  {
    id: "expense",
    title: "Expense Report",
    description: "Monitor all business expenses categorized by type, department, and vendor with trend analysis.",
    lastGenerated: "Dec 1, 2025",
    frequency: "Weekly",
  },
  {
    id: "pnl-insight",
    title: "Profit & Loss Insight Report",
    description: "AI-powered P&L analysis highlighting key drivers, anomalies, and improvement opportunities.",
    lastGenerated: "Nov 30, 2025",
    frequency: "Monthly",
  },
  {
    id: "cashflow-health",
    title: "Cashflow Health Report",
    description: "Comprehensive cashflow analysis including inflows, outflows, runway projections, and health indicators.",
    lastGenerated: "Dec 2, 2025",
    frequency: "Daily",
  },
  {
    id: "receivables-payables",
    title: "Receivables & Payables Aging",
    description: "Aging analysis of outstanding receivables and payables with collection/payment priorities.",
    lastGenerated: "Dec 1, 2025",
    frequency: "Weekly",
  },
];

export const FinancialReports = () => {
  const handleView = (reportId: string) => {
    toast.info(`Opening ${reportId} report...`);
  };

  const handleDownload = (reportId: string) => {
    toast.success(`Downloading ${reportId} report...`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text-primary mb-1">Financial Reports</h2>
        <p className="text-sm text-text-secondary">
          Detailed financial analysis and cashflow insights
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {financialReports.map((report) => (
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
