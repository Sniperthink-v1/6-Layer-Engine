import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Percent,
  Target,
  Calendar
} from 'lucide-react';

interface FinancialReportProps {
  onBack: () => void;
}

const FinancialReport: React.FC<FinancialReportProps> = ({ onBack }) => {
  const revenueData = [
    { month: 'Jan', revenue: 425000, expenses: 285000, profit: 140000 },
    { month: 'Feb', revenue: 387000, expenses: 295000, profit: 92000 },
    { month: 'Mar', revenue: 452000, expenses: 310000, profit: 142000 },
    { month: 'Apr', revenue: 478000, expenses: 325000, profit: 153000 },
    { month: 'May', revenue: 521000, expenses: 340000, profit: 181000 },
    { month: 'Jun', revenue: 595000, expenses: 355000, profit: 240000 },
  ];

  const expenseBreakdown = [
    { category: 'Personnel', amount: 1680000, percentage: 42, color: 'hsl(var(--primary))' },
    { category: 'Operations', amount: 800000, percentage: 20, color: 'hsl(var(--warning))' },
    { category: 'Marketing', amount: 600000, percentage: 15, color: 'hsl(var(--success))' },
    { category: 'Technology', amount: 480000, percentage: 12, color: 'hsl(var(--orange))' },
    { category: 'Other', amount: 440000, percentage: 11, color: 'hsl(var(--muted))' },
  ];

  const kpiData = [
    {
      title: 'Total Revenue',
      value: '₹2.86Cr',
      change: '+18.5%',
      trend: 'up' as const,
      target: '₹2.5Cr',
      icon: DollarSign,
      color: 'from-primary/15 to-primary/5 text-primary'
    },
    {
      title: 'Gross Profit Margin',
      value: '68.2%',
      change: '+2.8%',
      trend: 'up' as const,
      target: '65%',
      icon: Percent,
      color: 'from-success/15 to-success/5 text-success'
    },
    {
      title: 'Operating Expenses',
      value: '₹1.91Cr',
      change: '+12.4%',
      trend: 'up' as const,
      target: '₹2.0Cr',
      icon: TrendingUp,
      color: 'from-warning/15 to-warning/5 text-warning'
    },
    {
      title: 'Net Profit',
      value: '₹94.8L',
      change: '+24.7%',
      trend: 'up' as const,
      target: '₹80L',
      icon: Target,
      color: 'from-orange/15 to-orange/5 text-orange'
    }
  ];

  const formatCurrency = (value: number): string => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
    return `₹${value}`;
  };

  const KPICard = ({ 
    title, 
    value, 
    change, 
    trend, 
    target, 
    icon: Icon, 
    color 
  }: {
    title: string;
    value: string;
    change: string;
    trend: 'up' | 'down';
    target: string;
    icon: any;
    color: string;
  }) => (
    <Card className="border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${color} border border-current/10 shadow-sm`}>
            <Icon className="h-5 w-5 text-current" />
          </div>
          <Badge 
            variant="outline" 
            className={`${trend === 'up' ? 'text-success border-success/30' : 'text-destructive border-destructive/30'} bg-background/50`}
          >
            {change}
          </Badge>
        </div>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">{title}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-muted-foreground">Target: {target}</span>
            {trend === 'up' ? (
              <TrendingUp className="h-4 w-4 text-success" />
            ) : (
              <TrendingDown className="h-4 w-4 text-destructive" />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <DollarSign className="h-8 w-8 text-primary" />
              Q2 2025 Financial Performance
            </h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>April - June 2025</span>
              </div>
              <Badge className="bg-primary text-primary-foreground">Final</Badge>
              <span>Generated: 15/07/2025</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-border hover:bg-muted">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Executive Summary */}
      <Card className="border-0 bg-gradient-to-br from-primary/5 via-card to-warning/5 backdrop-blur-sm shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Executive Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-foreground leading-relaxed">
            Q2 2025 delivered exceptional financial performance with revenue growing 18.5% year-over-year to ₹2.86 Crores. 
            Our gross profit margin improved to 68.2%, exceeding our target of 65%, driven by operational efficiencies and 
            strategic pricing initiatives.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="text-center p-4 bg-background/50 rounded-lg">
              <p className="text-2xl font-bold text-primary">₹2.86Cr</p>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
            </div>
            <div className="text-center p-4 bg-background/50 rounded-lg">
              <p className="text-2xl font-bold text-success">68.2%</p>
              <p className="text-sm text-muted-foreground">Gross Margin</p>
            </div>
            <div className="text-center p-4 bg-background/50 rounded-lg">
              <p className="text-2xl font-bold text-warning">₹94.8L</p>
              <p className="text-sm text-muted-foreground">Net Profit</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {kpiData.map((kpi, index) => (
          <KPICard key={index} {...kpi} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <Card className="border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Revenue & Profit Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                revenue: { label: "Revenue", color: "hsl(var(--primary))" },
                profit: { label: "Profit", color: "hsl(var(--success))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="profit" 
                    stroke="hsl(var(--success))" 
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--success))", strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Expense Breakdown */}
        <Card className="border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                amount: { label: "Amount", color: "hsl(var(--primary))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseBreakdown}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="amount"
                  >
                    {expenseBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
            <div className="grid grid-cols-1 gap-2 mt-4">
              {expenseBreakdown.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-foreground">{item.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{formatCurrency(item.amount)}</span>
                    <span className="text-muted-foreground">({item.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Performance Table */}
      <Card className="border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Monthly Performance Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-6 text-sm font-medium text-muted-foreground">Month</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-muted-foreground">Revenue</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-muted-foreground">Expenses</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-muted-foreground">Profit</th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-muted-foreground">Margin %</th>
                </tr>
              </thead>
              <tbody>
                {revenueData.map((month, index) => {
                  const margin = ((month.profit / month.revenue) * 100).toFixed(1);
                  return (
                    <tr 
                      key={month.month} 
                      className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${
                        index % 2 === 0 ? 'bg-muted/5' : ''
                      }`}
                    >
                      <td className="py-4 px-6 font-medium text-foreground">{month.month} 2025</td>
                      <td className="py-4 px-6 text-right font-medium">{formatCurrency(month.revenue)}</td>
                      <td className="py-4 px-6 text-right">{formatCurrency(month.expenses)}</td>
                      <td className="py-4 px-6 text-right font-medium text-success">{formatCurrency(month.profit)}</td>
                      <td className="py-4 px-6 text-right">
                        <Badge variant="outline" className="text-primary border-primary/30 bg-primary/10">
                          {margin}%
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-primary/5 font-semibold">
                  <td className="py-4 px-6 text-foreground">Q2 Total</td>
                  <td className="py-4 px-6 text-right text-foreground">
                    {formatCurrency(revenueData.reduce((sum, m) => sum + m.revenue, 0))}
                  </td>
                  <td className="py-4 px-6 text-right text-foreground">
                    {formatCurrency(revenueData.reduce((sum, m) => sum + m.expenses, 0))}
                  </td>
                  <td className="py-4 px-6 text-right text-success">
                    {formatCurrency(revenueData.reduce((sum, m) => sum + m.profit, 0))}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Badge className="bg-primary text-primary-foreground">
                      {((revenueData.reduce((sum, m) => sum + m.profit, 0) / revenueData.reduce((sum, m) => sum + m.revenue, 0)) * 100).toFixed(1)}%
                    </Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card className="border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Key Insights & Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-success/10 rounded-lg">
              <TrendingUp className="h-5 w-5 text-success mt-0.5" />
              <div>
                <p className="font-medium text-success">Strong Revenue Growth</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Q2 revenue increased by 18.5% compared to Q2 2024, with June showing the strongest performance at ₹59.5L.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-warning/10 rounded-lg">
              <Target className="h-5 w-5 text-warning mt-0.5" />
              <div>
                <p className="font-medium text-warning">Margin Improvement</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Gross margin improved to 68.2%, exceeding our 65% target through operational efficiencies and strategic pricing.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-orange/10 rounded-lg">
              <DollarSign className="h-5 w-5 text-orange mt-0.5" />
              <div>
                <p className="font-medium text-orange">Expense Management</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Continue monitoring personnel costs (42% of expenses) and explore opportunities for operational cost reduction.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FinancialReport;