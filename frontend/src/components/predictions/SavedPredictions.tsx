import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Eye, RefreshCw, Trash2, Search, MoreHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

interface SavedPrediction {
  id: string;
  name: string;
  kpi: string;
  businessFunction: string;
  dateCreated: string;
  predictionPeriod: string;
  lastUpdated: string;
  confidence: "High" | "Medium" | "Low";
}

const mockSavedPredictions: SavedPrediction[] = [
  {
    id: "1",
    name: "Q1 Revenue Forecast",
    kpi: "Total Revenue",
    businessFunction: "Revenue & Sales",
    dateCreated: "2024-01-15",
    predictionPeriod: "Jan - Mar 2024",
    lastUpdated: "2024-02-01",
    confidence: "High"
  },
  {
    id: "2",
    name: "Inventory Stock Levels",
    kpi: "Stock Levels",
    businessFunction: "Inventory",
    dateCreated: "2024-01-20",
    predictionPeriod: "Feb - Apr 2024",
    lastUpdated: "2024-01-28",
    confidence: "Medium"
  },
  {
    id: "3",
    name: "Cash Flow Analysis",
    kpi: "Net Cash Flow",
    businessFunction: "Cashflow",
    dateCreated: "2024-01-25",
    predictionPeriod: "Feb - Mar 2024",
    lastUpdated: "2024-02-03",
    confidence: "High"
  },
  {
    id: "4",
    name: "Vendor Spend Forecast",
    kpi: "Vendor Spend",
    businessFunction: "Vendors",
    dateCreated: "2024-02-01",
    predictionPeriod: "Feb - May 2024",
    lastUpdated: "2024-02-05",
    confidence: "Low"
  },
  {
    id: "5",
    name: "Gross Margin Projection",
    kpi: "Gross Margin %",
    businessFunction: "Profitability",
    dateCreated: "2024-02-05",
    predictionPeriod: "Mar - Jun 2024",
    lastUpdated: "2024-02-10",
    confidence: "Medium"
  }
];

export const SavedPredictions = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [predictions, setPredictions] = useState(mockSavedPredictions);

  const filteredPredictions = predictions.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.kpi.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.businessFunction.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case "High":
        return "bg-green-100 text-green-800 border-green-200";
      case "Medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Low":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const handleView = (prediction: SavedPrediction) => {
    toast({
      title: "Opening Prediction",
      description: `Viewing "${prediction.name}"`
    });
  };

  const handleRegenerate = (prediction: SavedPrediction) => {
    toast({
      title: "Regenerating Prediction",
      description: `Updating "${prediction.name}" with latest data...`
    });
  };

  const handleDelete = (predictionId: string) => {
    setPredictions(prev => prev.filter(p => p.id !== predictionId));
    toast({
      title: "Prediction Deleted",
      description: "The prediction has been removed."
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Saved Predictions</CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search predictions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredPredictions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No saved predictions found.</p>
              <p className="text-sm text-muted-foreground mt-1">
                Generate predictions from the "Generate Predictions" tab to save them here.
              </p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>KPI</TableHead>
                    <TableHead>Business Function</TableHead>
                    <TableHead>Date Created</TableHead>
                    <TableHead>Prediction Period</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPredictions.map((prediction) => (
                    <TableRow key={prediction.id}>
                      <TableCell className="font-medium">{prediction.name}</TableCell>
                      <TableCell>{prediction.kpi}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{prediction.businessFunction}</Badge>
                      </TableCell>
                      <TableCell>{prediction.dateCreated}</TableCell>
                      <TableCell>{prediction.predictionPeriod}</TableCell>
                      <TableCell>{prediction.lastUpdated}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getConfidenceColor(prediction.confidence)}>
                          {prediction.confidence}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleView(prediction)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRegenerate(prediction)}>
                              <RefreshCw className="h-4 w-4 mr-2" />
                              Regenerate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(prediction.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
