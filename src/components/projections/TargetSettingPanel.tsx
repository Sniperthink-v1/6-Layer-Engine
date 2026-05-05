import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface TargetInputProps {
  label: string;
  currentValue: string;
  targetValue: string;
  difference: string;
  diffPercent: number;
  onTargetChange: (value: string) => void;
}

const TargetInput = ({ label, currentValue, targetValue, difference, diffPercent, onTargetChange }: TargetInputProps) => {
  const isPositive = diffPercent >= 0;
  
  return (
    <div className="space-y-3 p-4 border rounded-lg bg-muted/20">
      <Label className="text-base font-semibold">{label}</Label>
      
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Label htmlFor={`target-${label}`} className="text-sm text-muted-foreground w-24">
            Target
          </Label>
          <Input
            id={`target-${label}`}
            value={targetValue}
            onChange={(e) => onTargetChange(e.target.value)}
            className="flex-1"
            placeholder="Enter target"
          />
        </div>
        
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground w-24">Current</span>
          <span className="font-medium">{currentValue}</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm pt-1 border-t">
          <span className="text-muted-foreground w-24">Difference</span>
          <span className={`font-semibold ${isPositive ? "text-green-600" : "text-red-600"}`}>
            {difference} ({isPositive ? "+" : ""}{diffPercent.toFixed(1)}%)
          </span>
        </div>
      </div>
    </div>
  );
};

export const TargetSettingPanel = () => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Set Your Targets</CardTitle>
          <Select defaultValue="6months">
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3months">Next 3 Months</SelectItem>
              <SelectItem value="6months">Next 6 Months</SelectItem>
              <SelectItem value="12months">Next 12 Months</SelectItem>
              <SelectItem value="custom">Custom Period</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <TargetInput
          label="Revenue Target"
          currentValue="₹18,50,000"
          targetValue="₹25,00,000"
          difference="₹6,50,000"
          diffPercent={35.1}
          onTargetChange={() => {}}
        />
        
        <TargetInput
          label="Gross Profit Target"
          currentValue="₹6,20,000"
          targetValue="₹8,50,000"
          difference="₹2,30,000"
          diffPercent={37.1}
          onTargetChange={() => {}}
        />
        
        <TargetInput
          label="Purchase Optimization"
          currentValue="₹12,30,000"
          targetValue="₹11,00,000"
          difference="₹1,30,000"
          diffPercent={-10.6}
          onTargetChange={() => {}}
        />
        
        <TargetInput
          label="Net Cashflow Target"
          currentValue="₹3,20,000"
          targetValue="₹5,00,000"
          difference="₹1,80,000"
          diffPercent={56.3}
          onTargetChange={() => {}}
        />

        <Button className="w-full mt-4" variant="outline">
          <Plus className="mr-2 h-4 w-4" />
          Add Custom Target
        </Button>
      </CardContent>
    </Card>
  );
};
