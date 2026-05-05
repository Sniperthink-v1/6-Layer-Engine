import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Download, FileText, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export interface SavedScenario {
  id: string;
  name: string;
  targetMetric: string;
  period: string;
  lastModified: string;
  baselineValue: number;
  scenarioValue: number;
  changePct: number;
  drivers: {
    customers: number;
    avgRevenuePerCustomer: number;
    avgDiscount: number;
  };
}

interface CompareScenariosProps {
  open: boolean;
  onClose: () => void;
  scenarios: SavedScenario[];
  baselineValue: number;
}

const formatCurrency = (val: number) => {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return `₹${val.toLocaleString("en-IN")}`;
};

export const CompareScenarios = ({
  open,
  onClose,
  scenarios,
  baselineValue,
}: CompareScenariosProps) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const { toast } = useToast();

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(x => x !== id);
      }
      if (prev.length >= 3) {
        toast({
          title: "Maximum Selection",
          description: "You can compare up to 3 scenarios at a time.",
          variant: "destructive",
        });
        return prev;
      }
      return [...prev, id];
    });
  };

  const selectedScenarios = scenarios.filter(s => selectedIds.includes(s.id));

  const chartData = [
    { name: "Baseline", value: baselineValue },
    ...selectedScenarios.map(s => ({ name: s.name, value: s.scenarioValue })),
  ];

  const handleCompare = () => {
    if (selectedIds.length === 0) {
      toast({
        title: "No Selection",
        description: "Please select at least one scenario to compare.",
        variant: "destructive",
      });
      return;
    }
    setShowComparison(true);
  };

  const handleClose = () => {
    setShowComparison(false);
    setSelectedIds([]);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Compare Scenarios</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Select scenarios to compare against baseline.
          </p>
        </DialogHeader>

        {!showComparison ? (
          /* Scenario Selection */
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>Scenario Name</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Last Modified</TableHead>
                  <TableHead className="text-right">Change</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scenarios.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No saved scenarios yet. Save a scenario first to compare.
                    </TableCell>
                  </TableRow>
                ) : (
                  scenarios.map((scenario) => (
                    <TableRow key={scenario.id} className="cursor-pointer" onClick={() => toggleSelection(scenario.id)}>
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.includes(scenario.id)}
                          onCheckedChange={() => toggleSelection(scenario.id)}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{scenario.name}</TableCell>
                      <TableCell className="capitalize">{scenario.targetMetric.replace("-", " ")}</TableCell>
                      <TableCell>{scenario.period}</TableCell>
                      <TableCell>{scenario.lastModified}</TableCell>
                      <TableCell className={`text-right font-medium ${scenario.changePct >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                        {scenario.changePct >= 0 ? "+" : ""}{scenario.changePct.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button onClick={handleCompare} disabled={selectedIds.length === 0}>
                Compare Selected ({selectedIds.length})
              </Button>
            </div>
          </div>
        ) : (
          /* Comparison View */
          <div className="space-y-6">
            {/* Summary Comparison Table */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Summary Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Metric</TableHead>
                      <TableHead className="text-right">Baseline</TableHead>
                      {selectedScenarios.map(s => (
                        <TableHead key={s.id} className="text-right">{s.name}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Total Revenue</TableCell>
                      <TableCell className="text-right">{formatCurrency(baselineValue)}</TableCell>
                      {selectedScenarios.map(s => (
                        <TableCell key={s.id} className="text-right">
                          {formatCurrency(s.scenarioValue)}
                          <span className={`ml-2 text-xs ${s.changePct >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                            ({s.changePct >= 0 ? "+" : ""}{s.changePct.toFixed(1)}%)
                          </span>
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Customers</TableCell>
                      <TableCell className="text-right">135</TableCell>
                      {selectedScenarios.map(s => (
                        <TableCell key={s.id} className="text-right">
                          {s.drivers.customers}
                          <span className={`ml-2 text-xs ${s.drivers.customers >= 135 ? "text-emerald-600" : "text-red-500"}`}>
                            ({s.drivers.customers >= 135 ? "+" : ""}{(((s.drivers.customers - 135) / 135) * 100).toFixed(0)}%)
                          </span>
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Avg Revenue/Customer</TableCell>
                      <TableCell className="text-right">₹77,778</TableCell>
                      {selectedScenarios.map(s => (
                        <TableCell key={s.id} className="text-right">
                          ₹{s.drivers.avgRevenuePerCustomer.toLocaleString("en-IN")}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Discount %</TableCell>
                      <TableCell className="text-right">5%</TableCell>
                      {selectedScenarios.map(s => (
                        <TableCell key={s.id} className="text-right">{s.drivers.avgDiscount}%</TableCell>
                      ))}
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Visual Comparison Chart */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Revenue Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis
                        tick={{ fontSize: 11 }}
                        tickFormatter={(val) => `₹${(val / 10000000).toFixed(1)}Cr`}
                      />
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setShowComparison(false)}>
                Back to Selection
              </Button>
              <div className="flex gap-3">
                <Button variant="outline" className="gap-2">
                  <FileText className="w-4 h-4" />
                  Export PDF
                </Button>
                <Button variant="outline" className="gap-2">
                  <Download className="w-4 h-4" />
                  Download CSV
                </Button>
                <Button onClick={handleClose}>Close</Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
