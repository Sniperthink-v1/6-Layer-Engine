import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Download,
  Share2,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Users,
  Wallet,
  PiggyBank,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Target,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface BusinessSnapshotReportProps {
  onBack: () => void;
}

// 12-month data for charts and tables
const monthlyData = [
  { month: "Jan", revenue: 7800000, cogs: 5460000, profit: 980000, customers: 98, cashflow: 420000 },
  { month: "Feb", revenue: 8200000, cogs: 5740000, profit: 1050000, customers: 105, cashflow: 380000 },
  { month: "Mar", revenue: 8500000, cogs: 5950000, profit: 1120000, customers: 108, cashflow: 520000 },
  { month: "Apr", revenue: 8100000, cogs: 5670000, profit: 1020000, customers: 102, cashflow: 290000 },
  { month: "May", revenue: 8800000, cogs: 6160000, profit: 1180000, customers: 112, cashflow: 610000 },
  { month: "Jun", revenue: 9200000, cogs: 6440000, profit: 1280000, customers: 118, cashflow: 480000 },
  { month: "Jul", revenue: 9500000, cogs: 6650000, profit: 1350000, customers: 122, cashflow: 550000 },
  { month: "Aug", revenue: 9100000, cogs: 6370000, profit: 1260000, customers: 119, cashflow: 390000 },
  { month: "Sep", revenue: 9800000, cogs: 6860000, profit: 1420000, customers: 128, cashflow: 680000 },
  { month: "Oct", revenue: 10100000, cogs: 7070000, profit: 1490000, customers: 132, cashflow: 720000 },
  { month: "Nov", revenue: 9900000, cogs: 6930000, profit: 1450000, customers: 130, cashflow: 580000 },
  { month: "Dec", revenue: 10200000, cogs: 7140000, profit: 1560000, customers: 135, cashflow: 850000 },
];

const formatCurrency = (value: number) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L`;
  return `₹${value.toLocaleString("en-IN")}`;
};

const formatCurrencyFull = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export const BusinessSnapshotReport = ({ onBack }: BusinessSnapshotReportProps) => {
  const [dateRange, setDateRange] = useState("12-months");

  // Current metrics (latest month)
  const currentMetrics = {
    revenue: 10200000,
    revenueChange: 3.03,
    netProfit: 1560000,
    profitChange: 7.59,
    cashBalance: 1250000,
    cashChange: 46.55,
    customers: 135,
    customerChange: 3.85,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold text-text-primary">Business Snapshot Report</h1>
              <Badge className="bg-primary/10 text-primary border-primary/20">Live</Badge>
            </div>
            <p className="text-text-secondary text-sm mt-1">
              Executive overview of key business metrics and performance indicators
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3-months">Last 3 Months</SelectItem>
              <SelectItem value="6-months">Last 6 Months</SelectItem>
              <SelectItem value="12-months">Last 12 Months</SelectItem>
              <SelectItem value="ytd">Year to Date</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="outline">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* AI Introduction */}
      <Card className="bg-gradient-to-r from-primary/5 via-primary/3 to-transparent border-primary/20">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-primary/10">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-text-primary mb-2">AI Executive Summary</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                Your business shows <span className="text-green-600 font-medium">strong upward momentum</span> this quarter. 
                Revenue has grown <span className="font-medium">30.8% YoY</span> while maintaining healthy profit margins at 15.3%. 
                The customer base expanded by <span className="font-medium">37 new accounts</span> over the past 12 months, 
                with December marking your highest revenue month at ₹1.02 Cr. Cash position remains robust with 
                improved collection cycles. Key focus areas include optimizing COGS (currently at 70% of revenue) 
                and sustaining customer acquisition momentum into Q1.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-green-500/10 to-transparent rounded-bl-full" />
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-green-100">
                <IndianRupee className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                <TrendingUp className="h-4 w-4" />
                +{currentMetrics.revenueChange}%
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
            <p className="text-2xl font-bold text-text-primary">{formatCurrency(currentMetrics.revenue)}</p>
            <p className="text-xs text-muted-foreground mt-1">vs ₹99L last month</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-500/10 to-transparent rounded-bl-full" />
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <PiggyBank className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                <TrendingUp className="h-4 w-4" />
                +{currentMetrics.profitChange}%
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Net Profit</p>
            <p className="text-2xl font-bold text-text-primary">{formatCurrency(currentMetrics.netProfit)}</p>
            <p className="text-xs text-muted-foreground mt-1">15.3% margin</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-bl-full" />
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-amber-100">
                <Wallet className="h-5 w-5 text-amber-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                <TrendingUp className="h-4 w-4" />
                +{currentMetrics.cashChange}%
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Cash Balance</p>
            <p className="text-2xl font-bold text-text-primary">{formatCurrency(currentMetrics.cashBalance)}</p>
            <p className="text-xs text-muted-foreground mt-1">+₹3.98L net inflow</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-bl-full" />
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                <TrendingUp className="h-4 w-4" />
                +{currentMetrics.customerChange}%
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Active Customers</p>
            <p className="text-2xl font-bold text-text-primary">{currentMetrics.customers}</p>
            <p className="text-xs text-muted-foreground mt-1">+5 new this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue vs Profit Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Revenue vs Profit Trend</CardTitle>
            <p className="text-xs text-muted-foreground">12-month performance comparison</p>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    axisLine={{ stroke: "hsl(var(--border))" }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    axisLine={{ stroke: "hsl(var(--border))" }}
                    tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                    formatter={(value: number, name: string) => [
                      formatCurrencyFull(value),
                      name === "revenue" ? "Revenue" : "Net Profit",
                    ]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    name="Net Profit"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Cashflow Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Cashflow Over Time</CardTitle>
            <p className="text-xs text-muted-foreground">Monthly net cash movement</p>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="cashflowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    axisLine={{ stroke: "hsl(var(--border))" }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    axisLine={{ stroke: "hsl(var(--border))" }}
                    tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                    formatter={(value: number) => [formatCurrencyFull(value), "Net Cashflow"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="cashflow"
                    name="Net Cashflow"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    fill="url(#cashflowGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Performance Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">Monthly Performance Breakdown</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">Detailed month-by-month analysis</p>
            </div>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Month</TableHead>
                  <TableHead className="font-semibold text-right">Revenue</TableHead>
                  <TableHead className="font-semibold text-right">COGS</TableHead>
                  <TableHead className="font-semibold text-right">Gross Profit</TableHead>
                  <TableHead className="font-semibold text-right">Net Profit</TableHead>
                  <TableHead className="font-semibold text-right">Margin %</TableHead>
                  <TableHead className="font-semibold text-right">Customers</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlyData.map((row, idx) => {
                  const grossProfit = row.revenue - row.cogs;
                  const margin = ((row.profit / row.revenue) * 100).toFixed(1);
                  const isLatest = idx === monthlyData.length - 1;
                  return (
                    <TableRow 
                      key={row.month} 
                      className={isLatest ? "bg-primary/5 font-medium" : ""}
                    >
                      <TableCell className="font-medium">
                        {row.month} 2025
                        {isLatest && (
                          <Badge variant="outline" className="ml-2 text-xs bg-primary/10 text-primary border-primary/20">
                            Current
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(row.revenue)}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{formatCurrency(row.cogs)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(grossProfit)}</TableCell>
                      <TableCell className="text-right text-green-600 font-medium">{formatCurrency(row.profit)}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className={
                          parseFloat(margin) >= 15 
                            ? "bg-green-50 text-green-700 border-green-200" 
                            : parseFloat(margin) >= 12 
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-red-50 text-red-700 border-red-200"
                        }>
                          {margin}%
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{row.customers}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Key Insights */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI-Powered Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50 border border-green-100">
              <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-green-800 text-sm">Profit Margin Improving</p>
                <p className="text-sm text-green-700 mt-1">
                  Net profit margin increased from 12.6% in January to 15.3% in December. 
                  This improvement is driven by a 4.2% reduction in COGS as a percentage of revenue.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
              <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-blue-800 text-sm">Customer Growth Correlation</p>
                <p className="text-sm text-blue-700 mt-1">
                  Strong 0.94 correlation between customer count and revenue. Each new customer 
                  contributes approximately ₹75,500 in monthly revenue on average.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 border border-amber-100">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-amber-800 text-sm">Seasonal Dip Pattern</p>
                <p className="text-sm text-amber-700 mt-1">
                  Revenue typically dips 4-6% in April and August. Consider promotional 
                  campaigns or inventory adjustments during these months.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Strategic Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-muted/30 transition-colors">
              <div className="p-1.5 rounded-lg bg-primary/10">
                <Lightbulb className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-medium text-text-primary text-sm">Optimize COGS Further</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Negotiate bulk pricing with top 3 suppliers. A 2% reduction could add ₹14.4L to annual profit.
                </p>
                <Button variant="link" className="p-0 h-auto text-xs text-primary mt-2">
                  View Vendor Analysis →
                </Button>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-muted/30 transition-colors">
              <div className="p-1.5 rounded-lg bg-primary/10">
                <Lightbulb className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-medium text-text-primary text-sm">Accelerate Customer Acquisition</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Current CAC is ₹12,400. Targeting 20 new customers next quarter could yield ₹15.1L additional revenue.
                </p>
                <Button variant="link" className="p-0 h-auto text-xs text-primary mt-2">
                  View Customer Report →
                </Button>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-muted/30 transition-colors">
              <div className="p-1.5 rounded-lg bg-primary/10">
                <Lightbulb className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-medium text-text-primary text-sm">Improve Cash Cycle</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Average receivable days is 42. Reducing to 30 days could improve working capital by ₹8.5L.
                </p>
                <Button variant="link" className="p-0 h-auto text-xs text-primary mt-2">
                  View Receivables Report →
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Footer */}
      <Card className="bg-muted/30">
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-4">
              <span>Generated: Dec 3, 2025, 10:45 AM</span>
              <span>•</span>
              <span>Data Source: Tally Integration</span>
              <span>•</span>
              <span>Period: Jan 2025 - Dec 2025</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm">
                <RefreshCw className="h-4 w-4 mr-1" />
                Refresh Data
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
