import { ReportCard } from "./ReportCard";

interface SummaryReportsProps {
  onViewReport: (reportId: string) => void;
  onDownload: (reportId: string) => void;
}

const summaryReports = [
  {
    id: "business-snapshot",
    title: "Business Snapshot Report",
    description: "Quick overview of key business metrics including revenue, expenses, profit margins, and cash position.",
    lastGenerated: "Dec 3, 2025",
    frequency: "Daily",
    isNew: true,
  },
  {
    id: "monthly-performance",
    title: "Monthly Performance Report",
    description: "Comprehensive monthly analysis comparing current performance against previous periods and targets.",
    lastGenerated: "Nov 30, 2025",
    frequency: "Monthly",
    isNew: false,
  },
  {
    id: "profitability",
    title: "Profitability Report",
    description: "Detailed breakdown of profit margins by product, category, and business segment.",
    lastGenerated: "Dec 1, 2025",
    frequency: "Weekly",
    isNew: false,
  },
  {
    id: "custom-summary",
    title: "Custom Summary Report",
    description: "Build your own summary report by selecting specific KPIs and metrics that matter to your business.",
    lastGenerated: "Nov 28, 2025",
    frequency: "Custom",
    isNew: false,
  },
];

export const SummaryReports = ({ onViewReport, onDownload }: SummaryReportsProps) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-text-primary mb-1">Summary Reports</h2>
        <p className="text-sm text-text-secondary">
          High-level business overviews and performance summaries
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {summaryReports.map((report) => (
          <ReportCard
            key={report.id}
            title={report.title}
            description={report.description}
            lastGenerated={report.lastGenerated}
            frequency={report.frequency}
            isNew={report.isNew}
            onView={() => onViewReport(report.id)}
            onDownload={() => onDownload(report.id)}
          />
        ))}
      </div>
    </div>
  );
};
