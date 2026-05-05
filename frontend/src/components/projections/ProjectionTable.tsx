import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Edit } from "lucide-react";
import { useState } from "react";

interface ProjectionTableRow {
  month: string;
  predictedSales: number;
  target: number;
  gap: number;
  purchaseCost: number;
  grossProfit: number;
  netCashflow: number;
}

export const ProjectionTable = () => {
  const [editMode, setEditMode] = useState(false);
  
  const data: ProjectionTableRow[] = [
    {
      month: "Jan 2025",
      predictedSales: 1850000,
      target: 2500000,
      gap: -650000,
      purchaseCost: 1230000,
      grossProfit: 620000,
      netCashflow: 320000
    },
    {
      month: "Feb 2025",
      predictedSales: 1920000,
      target: 2500000,
      gap: -580000,
      purchaseCost: 1280000,
      grossProfit: 640000,
      netCashflow: 340000
    },
    {
      month: "Mar 2025",
      predictedSales: 2100000,
      target: 2500000,
      gap: -400000,
      purchaseCost: 1400000,
      grossProfit: 700000,
      netCashflow: 380000
    },
    {
      month: "Apr 2025",
      predictedSales: 2280000,
      target: 2500000,
      gap: -220000,
      purchaseCost: 1520000,
      grossProfit: 760000,
      netCashflow: 420000
    },
    {
      month: "May 2025",
      predictedSales: 2450000,
      target: 2500000,
      gap: -50000,
      purchaseCost: 1630000,
      grossProfit: 820000,
      netCashflow: 460000
    },
    {
      month: "Jun 2025",
      predictedSales: 2580000,
      target: 2500000,
      gap: 80000,
      purchaseCost: 1720000,
      grossProfit: 860000,
      netCashflow: 500000
    }
  ];

  const formatCurrency = (value: number) => {
    return `₹${(value / 100000).toFixed(2)}L`;
  };

  const handleExport = () => {
    console.log("Exporting projection data...");
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Projection Details</CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditMode(!editMode)}
            >
              <Edit className="mr-2 h-4 w-4" />
              {editMode ? "Done" : "Edit"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[100px]">Month</TableHead>
                <TableHead className="text-right">Predicted Sales</TableHead>
                <TableHead className="text-right">Target</TableHead>
                <TableHead className="text-right">Gap</TableHead>
                <TableHead className="text-right">Purchase Cost</TableHead>
                <TableHead className="text-right">Gross Profit</TableHead>
                <TableHead className="text-right">Net Cashflow</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-medium">{row.month}</TableCell>
                  <TableCell className="text-right">
                    {editMode ? (
                      <Input
                        type="text"
                        defaultValue={formatCurrency(row.predictedSales)}
                        className="w-32 ml-auto text-right"
                      />
                    ) : (
                      formatCurrency(row.predictedSales)
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {editMode ? (
                      <Input
                        type="text"
                        defaultValue={formatCurrency(row.target)}
                        className="w-32 ml-auto text-right"
                      />
                    ) : (
                      formatCurrency(row.target)
                    )}
                  </TableCell>
                  <TableCell
                    className={`text-right font-medium ${
                      row.gap >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {formatCurrency(row.gap)}
                  </TableCell>
                  <TableCell className="text-right">
                    {editMode ? (
                      <Input
                        type="text"
                        defaultValue={formatCurrency(row.purchaseCost)}
                        className="w-32 ml-auto text-right"
                      />
                    ) : (
                      formatCurrency(row.purchaseCost)
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(row.grossProfit)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(row.netCashflow)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};
