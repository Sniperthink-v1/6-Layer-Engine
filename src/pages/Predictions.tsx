import { useState, useRef } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BusinessFunctionTabs } from "@/components/predictions/BusinessFunctionTabs";
import { KPICard } from "@/components/predictions/KPICard";
import { ExpandedKPIView } from "@/components/predictions/ExpandedKPIView";
import { GeneratePredictions } from "@/components/predictions/GeneratePredictions";
import { SavedPredictions } from "@/components/predictions/SavedPredictions";

// Mock KPI data
const allKPIs = [
  {
    id: "total-revenue",
    category: "Revenue & Sales",
    functionId: "revenue-sales",
    title: "Total Revenue 30 Days",
    value: "₹8,47,230",
    change: 12.5,
    confidence: 87,
    sparklineData: [30, 35, 28, 42, 38, 45, 50, 48, 55, 60],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60),
    tableData: generateTableData(12),
    insights: [
      "Revenue shows strong upward trend with 12.5% growth expected.",
      "Peak revenue predicted in the second half of the forecast period due to seasonal demand.",
      "Top 3 products contribute 45% of projected revenue."
    ]
  },
  {
    id: "sales-volume",
    category: "Revenue & Sales",
    functionId: "revenue-sales",
    title: "Sales Volume",
    value: "2,340 units",
    change: 8.3,
    confidence: 82,
    sparklineData: [20, 25, 22, 30, 28, 35, 32, 38, 40, 42],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60, 1000, 3000),
    tableData: generateTableData(12),
    insights: [
      "Sales volume expected to increase steadily over the forecast period.",
      "Electronics category shows highest growth potential.",
      "Consider increasing inventory for high-demand items."
    ]
  },
  {
    id: "accounts-receivable",
    category: "Receivables & Payables",
    functionId: "receivables-payables",
    title: "Accounts Receivable",
    value: "₹12,45,000",
    change: -5.2,
    confidence: 78,
    sparklineData: [50, 48, 45, 42, 40, 38, 35, 33, 30, 28],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60),
    tableData: generateTableData(12),
    insights: [
      "Receivables expected to decrease as collection efforts improve.",
      "3 major customers account for 60% of outstanding receivables.",
      "Average collection period predicted to reduce from 45 to 38 days."
    ]
  },
  {
    id: "cash-inflow",
    category: "Cashflow",
    functionId: "cashflow",
    title: "Cash Inflow Forecast",
    value: "₹5,20,000",
    change: 6.8,
    confidence: 75,
    sparklineData: [40, 42, 45, 48, 50, 52, 55, 58, 60, 62],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60),
    tableData: generateTableData(12),
    insights: [
      "Cash inflows expected to grow moderately over the period.",
      "Seasonal sales boost predicted in mid-February.",
      "Ensure sufficient buffer for potential payment delays."
    ]
  },
  {
    id: "net-cashflow",
    category: "Cashflow",
    functionId: "cashflow",
    title: "Net Cash Flow",
    value: "-₹90,000",
    change: -15.4,
    confidence: 65,
    sparklineData: [10, 8, 5, 2, -2, -5, -8, -10, -8, -5],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60, -200000, 100000),
    tableData: generateTableData(12),
    insights: [
      "Net cash flow shows temporary deficit in early forecast period.",
      "Recovery expected by mid-March as receivables improve.",
      "Consider short-term credit facility to bridge the gap."
    ]
  },
  {
    id: "stock-levels",
    category: "Inventory",
    functionId: "inventory",
    title: "Stock Level Forecast",
    value: "1,245 units",
    change: -8.5,
    confidence: 85,
    sparklineData: [60, 58, 55, 52, 50, 48, 45, 42, 40, 38],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60, 500, 2000),
    tableData: generateTableData(12),
    insights: [
      "Stock levels predicted to decrease due to rising demand.",
      "4 SKUs at risk of stock-out within 2 weeks.",
      "Recommend placing reorders for fast-moving items immediately."
    ]
  },
  {
    id: "stock-turnover",
    category: "Inventory",
    functionId: "inventory",
    title: "Stock Turnover Rate",
    value: "4.2x",
    change: 12.1,
    confidence: 80,
    sparklineData: [3.5, 3.6, 3.8, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4, 4.5],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60, 3, 6),
    tableData: generateTableData(12),
    insights: [
      "Inventory turnover improving due to better demand forecasting.",
      "Slow-moving items identified for potential clearance sale.",
      "Target turnover rate of 5x achievable by Q2."
    ]
  },
  {
    id: "gross-profit",
    category: "Profitability",
    functionId: "profitability",
    title: "Gross Profit Forecast",
    value: "₹14,10,000",
    change: 10.5,
    confidence: 79,
    sparklineData: [35, 38, 40, 42, 45, 48, 50, 52, 55, 58],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60),
    tableData: generateTableData(12),
    insights: [
      "Gross profit expected to grow by 10.5% in the forecast period.",
      "Margin improvement driven by better supplier negotiations.",
      "Focus on high-margin products to maximize profitability."
    ]
  },
  {
    id: "gross-margin",
    category: "Profitability",
    functionId: "profitability",
    title: "Gross Margin %",
    value: "33.2%",
    change: 2.1,
    confidence: 76,
    sparklineData: [31, 31.5, 32, 32.2, 32.5, 32.8, 33, 33.2, 33.5, 33.8],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60, 28, 38),
    tableData: generateTableData(12),
    insights: [
      "Gross margin projected to improve slightly over the period.",
      "Cost optimization initiatives showing positive results.",
      "Target margin of 35% achievable with current strategies."
    ]
  },
  {
    id: "customer-acquisition",
    category: "Customers",
    functionId: "customers",
    title: "New Customers",
    value: "156",
    change: 18.2,
    confidence: 72,
    sparklineData: [10, 12, 14, 16, 18, 20, 22, 24, 26, 28],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60, 50, 200),
    tableData: generateTableData(12),
    insights: [
      "Customer acquisition rate showing strong growth momentum.",
      "Marketing campaigns contributing to 40% of new acquisitions.",
      "Referral program driving 25% of new customer sign-ups."
    ]
  },
  {
    id: "vendor-spend",
    category: "Vendors",
    functionId: "vendors",
    title: "Vendor Spend",
    value: "₹28,40,000",
    change: 8.7,
    confidence: 81,
    sparklineData: [25, 26, 27, 28, 29, 30, 31, 32, 33, 34],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60),
    tableData: generateTableData(12),
    insights: [
      "Vendor spend expected to increase in line with sales growth.",
      "Top 3 suppliers account for 65% of total purchases.",
      "Opportunity to negotiate better terms with high-volume vendors."
    ]
  },
  {
    id: "vendor-lead-time",
    category: "Vendors",
    functionId: "vendors",
    title: "Avg Lead Time",
    value: "12 days",
    change: -8.3,
    confidence: 74,
    sparklineData: [15, 14.5, 14, 13.5, 13, 12.5, 12, 11.5, 11, 10.5],
    dateRange: "Dec 1, 2024 – Mar 1, 2025",
    graphData: generateGraphData(60, 8, 18),
    tableData: generateTableData(12),
    insights: [
      "Lead times improving due to better supplier relationships.",
      "Local suppliers showing 20% faster delivery times.",
      "Consider consolidating orders to optimize logistics."
    ]
  }
];

function generateGraphData(days: number, min = 200000, max = 600000) {
  const midPoint = Math.floor(days / 2);
  return Array.from({ length: days }, (_, i) => ({
    date: `Day ${i + 1}`,
    actual: i < midPoint ? min + Math.random() * (max - min) * 0.8 : undefined,
    predicted: i >= midPoint - 5 ? min + Math.random() * (max - min) : undefined,
    confidenceLow: min * 0.9 + Math.random() * (max - min) * 0.6,
    confidenceHigh: max * 0.7 + Math.random() * (max - min) * 0.4
  }));
}

function generateTableData(rows: number) {
  return Array.from({ length: rows }, (_, i) => ({
    date: `Week ${i + 1}`,
    actual: i < rows / 2 ? `₹${(Math.random() * 10 + 5).toFixed(1)}L` : "",
    predicted: i >= rows / 2 - 2 ? `₹${(Math.random() * 10 + 5).toFixed(1)}L` : "",
    errorPercent: i < rows / 2 - 2 ? `${(Math.random() * 5).toFixed(1)}%` : ""
  }));
}

const Predictions = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [activeFunction, setActiveFunction] = useState("all");
  const [expandedKPI, setExpandedKPI] = useState<string | null>(null);
  const expandedRef = useRef<HTMLDivElement>(null);

  const filteredKPIs = activeFunction === "all"
    ? allKPIs
    : allKPIs.filter(kpi => kpi.functionId === activeFunction);

  const handleKPIClick = (kpiId: string) => {
    setExpandedKPI(kpiId);
    setTimeout(() => {
      expandedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleCollapse = () => {
    setExpandedKPI(null);
  };

  const selectedKPI = allKPIs.find(kpi => kpi.id === expandedKPI);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Predictions</h1>
          <p className="text-muted-foreground">AI-powered forecasts and insights for your business</p>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="generate">Generate Predictions</TabsTrigger>
            <TabsTrigger value="saved">Saved Predictions</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-6">
            {/* Business Function Sub-tabs */}
            <BusinessFunctionTabs
              activeFunction={activeFunction}
              onFunctionChange={setActiveFunction}
            />

            {/* Expanded KPI View or KPI Grid */}
            {expandedKPI && selectedKPI ? (
              <div ref={expandedRef}>
                <ExpandedKPIView kpi={selectedKPI} onCollapse={handleCollapse} />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredKPIs.map(kpi => (
                  <KPICard
                    key={kpi.id}
                    id={kpi.id}
                    category={kpi.category}
                    title={kpi.title}
                    value={kpi.value}
                    change={kpi.change}
                    confidence={kpi.confidence}
                    sparklineData={kpi.sparklineData}
                    onClick={handleKPIClick}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Generate Predictions Tab */}
          <TabsContent value="generate" className="mt-6">
            <GeneratePredictions />
          </TabsContent>

          {/* Saved Predictions Tab */}
          <TabsContent value="saved" className="mt-6">
            <SavedPredictions />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Predictions;
