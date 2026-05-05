import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Sparkles, Save } from "lucide-react";
import { ForecastGraph } from "./ForecastGraph";
import { PredictionTable } from "./PredictionTable";
import { AIExplanationPanel } from "./AIExplanationPanel";
import { KPISummaryCard } from "./KPISummaryCard";
import { useToast } from "@/hooks/use-toast";

const businessFunctions = [
  { id: "revenue-sales", label: "Revenue & Sales" },
  { id: "receivables-payables", label: "Receivables & Payables" },
  { id: "cashflow", label: "Cashflow" },
  { id: "inventory", label: "Inventory" },
  { id: "profitability", label: "Profitability" },
  { id: "customers", label: "Customers" },
  { id: "vendors", label: "Vendors" }
];

const kpiOptions: Record<string, { id: string; label: string }[]> = {
  "revenue-sales": [
    { id: "total-revenue", label: "Total Revenue" },
    { id: "sales-volume", label: "Sales Volume" },
    { id: "avg-order-value", label: "Average Order Value" }
  ],
  "receivables-payables": [
    { id: "receivables", label: "Accounts Receivable" },
    { id: "payables", label: "Accounts Payable" },
    { id: "collection-rate", label: "Collection Rate" }
  ],
  "cashflow": [
    { id: "cash-inflow", label: "Cash Inflow" },
    { id: "cash-outflow", label: "Cash Outflow" },
    { id: "net-cashflow", label: "Net Cash Flow" }
  ],
  "inventory": [
    { id: "stock-levels", label: "Stock Levels" },
    { id: "stock-turnover", label: "Stock Turnover" },
    { id: "reorder-points", label: "Reorder Points" }
  ],
  "profitability": [
    { id: "gross-profit", label: "Gross Profit" },
    { id: "gross-margin", label: "Gross Margin %" },
    { id: "cogs", label: "Cost of Goods Sold" }
  ],
  "customers": [
    { id: "customer-acquisition", label: "Customer Acquisition" },
    { id: "customer-retention", label: "Customer Retention" },
    { id: "customer-ltv", label: "Customer Lifetime Value" }
  ],
  "vendors": [
    { id: "vendor-spend", label: "Vendor Spend" },
    { id: "vendor-lead-time", label: "Vendor Lead Time" },
    { id: "vendor-reliability", label: "Vendor Reliability" }
  ]
};

export const GeneratePredictions = () => {
  const { toast } = useToast();
  const [selectedFunction, setSelectedFunction] = useState<string>("");
  const [selectedKPIs, setSelectedKPIs] = useState<string[]>([]);
  const [forecastPeriod, setForecastPeriod] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPrediction, setGeneratedPrediction] = useState<any>(null);

  const handleKPIToggle = (kpiId: string) => {
    setSelectedKPIs(prev =>
      prev.includes(kpiId)
        ? prev.filter(id => id !== kpiId)
        : [...prev, kpiId]
    );
  };

  const handleGenerate = async () => {
    if (!selectedFunction || selectedKPIs.length === 0 || !forecastPeriod) {
      toast({
        title: "Missing Selection",
        description: "Please select business function, KPI(s), and forecast period.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    
    // Simulate generation
    await new Promise(resolve => setTimeout(resolve, 2000));

    const days = forecastPeriod === "30days" ? 30 : forecastPeriod === "60days" ? 60 : 90;
    
    setGeneratedPrediction({
      function: selectedFunction,
      kpis: selectedKPIs,
      period: forecastPeriod,
      kpiCards: selectedKPIs.map(kpi => ({
        title: kpiOptions[selectedFunction]?.find(k => k.id === kpi)?.label || kpi,
        value: `₹${(Math.random() * 50 + 10).toFixed(1)}L`,
        change: Math.random() * 30 - 10,
        confidence: ["High", "Medium", "Low"][Math.floor(Math.random() * 3)] as "High" | "Medium" | "Low"
      })),
      graphData: Array.from({ length: days }, (_, i) => ({
        date: `Day ${i + 1}`,
        actual: i < days / 2 ? 300000 + Math.random() * 100000 : undefined,
        predicted: 350000 + Math.random() * 150000,
        confidenceLow: 280000 + Math.random() * 80000,
        confidenceHigh: 420000 + Math.random() * 150000
      })),
      tableData: Array.from({ length: 8 }, (_, i) => ({
        Date: `Week ${i + 1}`,
        Predicted: `₹${(Math.random() * 10 + 5).toFixed(1)}L`,
        Confidence: { type: "badge", text: ["High", "Medium", "Low"][Math.floor(Math.random() * 3)] }
      })),
      insights: [
        "Based on historical patterns, we predict steady growth over the forecast period.",
        "Seasonal trends indicate a peak in the second half of the forecast window.",
        "Consider adjusting inventory levels to meet predicted demand increases."
      ]
    });

    setIsGenerating(false);
  };

  const handleSave = () => {
    toast({
      title: "Prediction Saved",
      description: "Your custom prediction has been saved successfully."
    });
  };

  return (
    <div className="space-y-6">
      {/* Selection Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Generate Custom Prediction
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Business Function */}
            <div className="space-y-2">
              <Label>Business Function</Label>
              <Select value={selectedFunction} onValueChange={(val) => {
                setSelectedFunction(val);
                setSelectedKPIs([]);
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select function" />
                </SelectTrigger>
                <SelectContent>
                  {businessFunctions.map(func => (
                    <SelectItem key={func.id} value={func.id}>{func.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Forecast Period */}
            <div className="space-y-2">
              <Label>Forecast Period</Label>
              <Select value={forecastPeriod} onValueChange={setForecastPeriod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30days">Next 30 Days</SelectItem>
                  <SelectItem value="60days">Next 60 Days</SelectItem>
                  <SelectItem value="90days">Next 90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Generate Button */}
            <div className="flex items-end">
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !selectedFunction || selectedKPIs.length === 0 || !forecastPeriod}
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Prediction
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* KPI Selection */}
          {selectedFunction && kpiOptions[selectedFunction] && (
            <div className="space-y-3">
              <Label>Select KPIs</Label>
              <div className="flex flex-wrap gap-4">
                {kpiOptions[selectedFunction].map(kpi => (
                  <div key={kpi.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={kpi.id}
                      checked={selectedKPIs.includes(kpi.id)}
                      onCheckedChange={() => handleKPIToggle(kpi.id)}
                    />
                    <label htmlFor={kpi.id} className="text-sm font-medium cursor-pointer">
                      {kpi.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Generated Results */}
      {generatedPrediction && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={handleSave} variant="outline">
              <Save className="h-4 w-4 mr-2" />
              Save Prediction
            </Button>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {generatedPrediction.kpiCards.map((kpi: any, idx: number) => (
              <KPISummaryCard
                key={idx}
                title={kpi.title}
                value={kpi.value}
                change={kpi.change}
                confidence={kpi.confidence}
              />
            ))}
          </div>

          {/* Graph */}
          <ForecastGraph
            title="Forecast Trend"
            data={generatedPrediction.graphData}
            valueFormatter={(val) => `₹${(val / 100000).toFixed(1)}L`}
          />

          {/* Table */}
          <PredictionTable
            title="Detailed Forecast"
            columns={["Date", "Predicted", "Confidence"]}
            data={generatedPrediction.tableData}
          />

          {/* AI Insights */}
          <AIExplanationPanel insights={generatedPrediction.insights} />
        </div>
      )}
    </div>
  );
};
