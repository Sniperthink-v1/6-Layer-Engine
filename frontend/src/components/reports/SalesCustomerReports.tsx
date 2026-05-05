import { ReportCard } from "./ReportCard";
import { toast } from "sonner";

const salesReports = [
  {
    id: "sales-by-item",
    title: "Sales by Item/Category",
    description: "Detailed sales breakdown by individual items, product categories, and sub-categories.",
    lastGenerated: "Dec 2, 2025",
    frequency: "Daily",
  },
  {
    id: "sales-by-region",
    title: "Sales by Customer Type / Region",
    description: "Geographic and customer segment analysis showing sales distribution and trends.",
    lastGenerated: "Dec 1, 2025",
    frequency: "Weekly",
  },
  {
    id: "customer-growth",
    title: "Customer Growth & Churn Report",
    description: "Track new customer acquisition, retention rates, and churn analysis with cohort breakdowns.",
    lastGenerated: "Nov 30, 2025",
    frequency: "Monthly",
  },
  {
    id: "funnel-conversion",
    title: "Funnel Conversion Report",
    description: "Sales funnel analysis showing conversion rates at each stage from lead to customer.",
    lastGenerated: "Nov 28, 2025",
    frequency: "Weekly",
  },
];

export const SalesCustomerReports = () => {
  const handleView = (reportId: string) => {
    toast.info(`Opening ${reportId} report...`);
  };

  const handleDownload = (reportId: string) => {
    toast.success(`Downloading ${reportId} report...`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text-primary mb-1">Sales & Customer Reports</h2>
        <p className="text-sm text-text-secondary">
          Sales performance, customer analytics, and growth insights
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {salesReports.map((report) => (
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
