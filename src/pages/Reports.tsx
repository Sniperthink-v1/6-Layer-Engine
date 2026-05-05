import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SummaryReports } from "@/components/reports/SummaryReports";
import { FinancialReports } from "@/components/reports/FinancialReports";
import { InventoryReports } from "@/components/reports/InventoryReports";
import { SalesCustomerReports } from "@/components/reports/SalesCustomerReports";
import { VendorPayablesReports } from "@/components/reports/VendorPayablesReports";
import { CustomReportBuilder } from "@/components/reports/CustomReportBuilder";
import { ReportsDateFilter } from "@/components/reports/ReportsDateFilter";
import { BusinessSnapshotReport } from "@/components/reports/BusinessSnapshotReport";
import { toast } from "sonner";

const Reports = () => {
  const [activeTab, setActiveTab] = useState("summary");
  const [dateRange, setDateRange] = useState("last-30-days");
  const [viewingReport, setViewingReport] = useState<string | null>(null);

  const handleViewReport = (reportId: string) => {
    if (reportId === "business-snapshot") {
      setViewingReport("business-snapshot");
    } else {
      toast.info(`Opening ${reportId} report...`);
    }
  };

  const handleDownload = (reportId: string) => {
    toast.success(`Downloading ${reportId} report...`);
  };

  // If viewing a specific report, show full report view
  if (viewingReport === "business-snapshot") {
    return (
      <DashboardLayout>
        <BusinessSnapshotReport onBack={() => setViewingReport(null)} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Reports</h1>
          <p className="text-text-secondary mt-1">
            Generate, view, and export comprehensive business reports
          </p>
        </div>

        {/* Date Filter */}
        <ReportsDateFilter dateRange={dateRange} onDateRangeChange={setDateRange} />

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full justify-start bg-muted/50 p-1 h-auto flex-wrap gap-1">
            <TabsTrigger
              value="summary"
              className="data-[state=active]:bg-background data-[state=active]:shadow-sm px-4 py-2"
            >
              Summary Reports
            </TabsTrigger>
            <TabsTrigger
              value="financial"
              className="data-[state=active]:bg-background data-[state=active]:shadow-sm px-4 py-2"
            >
              Financial Reports
            </TabsTrigger>
            <TabsTrigger
              value="inventory"
              className="data-[state=active]:bg-background data-[state=active]:shadow-sm px-4 py-2"
            >
              Inventory Reports
            </TabsTrigger>
            <TabsTrigger
              value="sales"
              className="data-[state=active]:bg-background data-[state=active]:shadow-sm px-4 py-2"
            >
              Sales & Customer
            </TabsTrigger>
            <TabsTrigger
              value="vendor"
              className="data-[state=active]:bg-background data-[state=active]:shadow-sm px-4 py-2"
            >
              Vendor & Payables
            </TabsTrigger>
            <TabsTrigger
              value="custom"
              className="data-[state=active]:bg-background data-[state=active]:shadow-sm px-4 py-2"
            >
              Custom Reports
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="summary" className="m-0">
              <SummaryReports onViewReport={handleViewReport} onDownload={handleDownload} />
            </TabsContent>

            <TabsContent value="financial" className="m-0">
              <FinancialReports />
            </TabsContent>

            <TabsContent value="inventory" className="m-0">
              <InventoryReports />
            </TabsContent>

            <TabsContent value="sales" className="m-0">
              <SalesCustomerReports />
            </TabsContent>

            <TabsContent value="vendor" className="m-0">
              <VendorPayablesReports />
            </TabsContent>

            <TabsContent value="custom" className="m-0">
              <CustomReportBuilder />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
