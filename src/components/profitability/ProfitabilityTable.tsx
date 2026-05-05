import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, TrendingDown } from "lucide-react";

const tableData = [
  { month: "Sep '24", revenue: 1050000, cogs: 630000, grossProfit: 420000, opex: 272000, netProfit: 148000, margin: 14.1 },
  { month: "Oct '24", revenue: 1100000, cogs: 660000, grossProfit: 440000, opex: 282000, netProfit: 158000, margin: 14.4 },
  { month: "Nov '24", revenue: 1080000, cogs: 640000, grossProfit: 440000, opex: 288000, netProfit: 152000, margin: 14.1 },
  { month: "Dec '24", revenue: 1150000, cogs: 670000, grossProfit: 480000, opex: 312000, netProfit: 168000, margin: 14.6 },
  { month: "Jan '25", revenue: 1200000, cogs: 700000, grossProfit: 500000, opex: 325000, netProfit: 175000, margin: 14.6 },
  { month: "Feb '25", revenue: 1250000, cogs: 730000, grossProfit: 520000, opex: 335000, netProfit: 185000, margin: 14.8 },
];

const formatCurrency = (val: number) => `₹${(val / 100000).toFixed(2)}L`;

export const ProfitabilityTable = () => {
  const totals = tableData.reduce(
    (acc, row) => ({
      revenue: acc.revenue + row.revenue,
      cogs: acc.cogs + row.cogs,
      grossProfit: acc.grossProfit + row.grossProfit,
      opex: acc.opex + row.opex,
      netProfit: acc.netProfit + row.netProfit,
    }),
    { revenue: 0, cogs: 0, grossProfit: 0, opex: 0, netProfit: 0 }
  );

  const avgMargin = (totals.netProfit / totals.revenue) * 100;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Detailed Profitability</CardTitle>
        <p className="text-xs text-muted-foreground">Month-by-month breakdown</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-xs font-semibold">Month</TableHead>
                <TableHead className="text-xs font-semibold text-right">Revenue</TableHead>
                <TableHead className="text-xs font-semibold text-right">COGS</TableHead>
                <TableHead className="text-xs font-semibold text-right">Gross Profit</TableHead>
                <TableHead className="text-xs font-semibold text-right">OpEx</TableHead>
                <TableHead className="text-xs font-semibold text-right">Net Profit</TableHead>
                <TableHead className="text-xs font-semibold text-right">Margin %</TableHead>
                <TableHead className="text-xs font-semibold text-center">Trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableData.map((row, idx) => {
                const prevRow = tableData[idx - 1];
                const trend = prevRow ? row.netProfit - prevRow.netProfit : 0;
                const isPositive = trend >= 0;

                return (
                  <TableRow key={row.month} className="hover:bg-muted/50">
                    <TableCell className="font-medium text-sm">{row.month}</TableCell>
                    <TableCell className="text-sm text-right">{formatCurrency(row.revenue)}</TableCell>
                    <TableCell className="text-sm text-right text-muted-foreground">{formatCurrency(row.cogs)}</TableCell>
                    <TableCell className="text-sm text-right text-emerald-600">{formatCurrency(row.grossProfit)}</TableCell>
                    <TableCell className="text-sm text-right text-muted-foreground">{formatCurrency(row.opex)}</TableCell>
                    <TableCell className="text-sm text-right font-semibold text-primary">{formatCurrency(row.netProfit)}</TableCell>
                    <TableCell className="text-right">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        row.margin >= 20
                          ? "bg-emerald-500/10 text-emerald-600"
                          : row.margin >= 10
                          ? "bg-amber-500/10 text-amber-600"
                          : "bg-red-500/10 text-red-500"
                      }`}>
                        {row.margin}%
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      {idx > 0 && (
                        <div className={`inline-flex items-center gap-1 text-xs ${isPositive ? "text-emerald-600" : "text-red-500"}`}>
                          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {isPositive ? "+" : ""}{formatCurrency(trend)}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}

              {/* Totals Row */}
              <TableRow className="bg-muted/50 font-semibold border-t-2 border-border">
                <TableCell className="text-sm">Total / Avg</TableCell>
                <TableCell className="text-sm text-right">{formatCurrency(totals.revenue)}</TableCell>
                <TableCell className="text-sm text-right">{formatCurrency(totals.cogs)}</TableCell>
                <TableCell className="text-sm text-right text-emerald-600">{formatCurrency(totals.grossProfit)}</TableCell>
                <TableCell className="text-sm text-right">{formatCurrency(totals.opex)}</TableCell>
                <TableCell className="text-sm text-right text-primary">{formatCurrency(totals.netProfit)}</TableCell>
                <TableCell className="text-right">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {avgMargin.toFixed(1)}%
                  </span>
                </TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};
