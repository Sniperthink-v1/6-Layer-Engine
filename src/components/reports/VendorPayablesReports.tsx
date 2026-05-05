import { ReportCard } from "./ReportCard";
import { toast } from "sonner";

const vendorReports = [
  {
    id: "vendor-performance",
    title: "Vendor Performance Report",
    description: "Evaluate vendor reliability, delivery times, quality metrics, and overall performance scores.",
    lastGenerated: "Dec 1, 2025",
    frequency: "Weekly",
  },
  {
    id: "purchase-summary",
    title: "Purchase Summary Report",
    description: "Comprehensive overview of all purchases by vendor, category, and time period.",
    lastGenerated: "Dec 2, 2025",
    frequency: "Daily",
  },
  {
    id: "payment-velocity",
    title: "Payment Velocity Report",
    description: "Track payment timelines, early payment discounts captured, and vendor payment priorities.",
    lastGenerated: "Nov 30, 2025",
    frequency: "Weekly",
  },
];

export const VendorPayablesReports = () => {
  const handleView = (reportId: string) => {
    toast.info(`Opening ${reportId} report...`);
  };

  const handleDownload = (reportId: string) => {
    toast.success(`Downloading ${reportId} report...`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text-primary mb-1">Vendor & Payables Reports</h2>
        <p className="text-sm text-text-secondary">
          Vendor management, purchase analysis, and payment tracking
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {vendorReports.map((report) => (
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
