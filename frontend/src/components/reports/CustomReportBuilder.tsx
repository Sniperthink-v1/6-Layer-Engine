import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, FileText, Download, Eye, Trash2, Copy, Wand2 } from "lucide-react";
import { toast } from "sonner";

const reportTemplates = [
  {
    id: "weekly-sales",
    name: "Weekly Sales Summary",
    description: "Pre-built template for weekly sales performance",
    metrics: ["Total Revenue", "Units Sold", "Avg Order Value"],
  },
  {
    id: "monthly-cashflow",
    name: "Monthly Cashflow Overview",
    description: "Track monthly cash inflows and outflows",
    metrics: ["Cash Inflow", "Cash Outflow", "Net Cashflow"],
  },
  {
    id: "inventory-health",
    name: "Inventory Health Check",
    description: "Quick stock health assessment template",
    metrics: ["Stock Value", "Low Stock Items", "Turnover Rate"],
  },
  {
    id: "customer-insights",
    name: "Customer Insights Report",
    description: "Customer behavior and value analysis",
    metrics: ["New Customers", "Repeat Rate", "Avg Customer Value"],
  },
];

const availableMetrics = [
  { id: "revenue", name: "Total Revenue", category: "Financial" },
  { id: "expenses", name: "Total Expenses", category: "Financial" },
  { id: "profit", name: "Net Profit", category: "Financial" },
  { id: "cashflow", name: "Net Cashflow", category: "Cashflow" },
  { id: "receivables", name: "Outstanding Receivables", category: "Cashflow" },
  { id: "payables", name: "Outstanding Payables", category: "Cashflow" },
  { id: "units-sold", name: "Units Sold", category: "Sales" },
  { id: "avg-order", name: "Average Order Value", category: "Sales" },
  { id: "stock-value", name: "Total Stock Value", category: "Inventory" },
  { id: "low-stock", name: "Low Stock Items Count", category: "Inventory" },
  { id: "new-customers", name: "New Customers", category: "Customers" },
  { id: "churn-rate", name: "Churn Rate", category: "Customers" },
];

const savedReports = [
  {
    id: "1",
    name: "Q4 Performance Dashboard",
    createdAt: "Nov 15, 2025",
    lastRun: "Dec 2, 2025",
    metrics: 8,
  },
  {
    id: "2",
    name: "Weekly Executive Summary",
    createdAt: "Oct 20, 2025",
    lastRun: "Dec 1, 2025",
    metrics: 5,
  },
  {
    id: "3",
    name: "Regional Sales Comparison",
    createdAt: "Nov 28, 2025",
    lastRun: "Nov 30, 2025",
    metrics: 6,
  },
];

export const CustomReportBuilder = () => {
  const [showBuilder, setShowBuilder] = useState(false);
  const [reportName, setReportName] = useState("");
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState("last-30-days");

  const handleMetricToggle = (metricId: string) => {
    setSelectedMetrics((prev) =>
      prev.includes(metricId)
        ? prev.filter((id) => id !== metricId)
        : [...prev, metricId]
    );
  };

  const handleUseTemplate = (templateId: string) => {
    const template = reportTemplates.find((t) => t.id === templateId);
    if (template) {
      setReportName(template.name);
      setShowBuilder(true);
      toast.info(`Template "${template.name}" loaded`);
    }
  };

  const handleSaveReport = () => {
    if (!reportName.trim()) {
      toast.error("Please enter a report name");
      return;
    }
    if (selectedMetrics.length === 0) {
      toast.error("Please select at least one metric");
      return;
    }
    toast.success("Custom report saved successfully");
    setShowBuilder(false);
    setReportName("");
    setSelectedMetrics([]);
  };

  const handleDeleteReport = (reportId: string) => {
    toast.success("Report deleted");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text-primary mb-1">Custom Reports</h2>
          <p className="text-sm text-text-secondary">
            Build your own reports or use templates to get started
          </p>
        </div>
        <Button onClick={() => setShowBuilder(!showBuilder)}>
          <Plus className="h-4 w-4 mr-2" />
          Create New Report
        </Button>
      </div>

      {/* Report Builder */}
      {showBuilder && (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-primary" />
              Report Builder
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Report Name</Label>
                <Input
                  placeholder="Enter report name..."
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Date Range</Label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="last-7-days">Last 7 Days</SelectItem>
                    <SelectItem value="last-30-days">Last 30 Days</SelectItem>
                    <SelectItem value="last-90-days">Last 90 Days</SelectItem>
                    <SelectItem value="this-month">This Month</SelectItem>
                    <SelectItem value="last-month">Last Month</SelectItem>
                    <SelectItem value="this-quarter">This Quarter</SelectItem>
                    <SelectItem value="custom">Custom Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Select Metrics</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {availableMetrics.map((metric) => (
                  <div
                    key={metric.id}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedMetrics.includes(metric.id)
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => handleMetricToggle(metric.id)}
                  >
                    <Checkbox
                      checked={selectedMetrics.includes(metric.id)}
                      onCheckedChange={() => handleMetricToggle(metric.id)}
                    />
                    <div>
                      <p className="text-sm font-medium">{metric.name}</p>
                      <p className="text-xs text-muted-foreground">{metric.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              <Button onClick={handleSaveReport}>Save Report</Button>
              <Button variant="outline" onClick={() => setShowBuilder(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Templates */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-text-primary">Quick Start Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {reportTemplates.map((template) => (
            <Card
              key={template.id}
              className="cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => handleUseTemplate(template.id)}
            >
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <p className="font-medium text-sm">{template.name}</p>
                </div>
                <p className="text-xs text-muted-foreground">{template.description}</p>
                <div className="flex flex-wrap gap-1">
                  {template.metrics.map((metric) => (
                    <Badge key={metric} variant="secondary" className="text-xs">
                      {metric}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Saved Custom Reports */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-text-primary">Saved Custom Reports</h3>
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report Name</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Last Run</TableHead>
                <TableHead>Metrics</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {savedReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">{report.name}</TableCell>
                  <TableCell className="text-muted-foreground">{report.createdAt}</TableCell>
                  <TableCell className="text-muted-foreground">{report.lastRun}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{report.metrics} metrics</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toast.info("Opening report...")}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toast.success("Report exported")}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toast.info("Report duplicated")}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteReport(report.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};
