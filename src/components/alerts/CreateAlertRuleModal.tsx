import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertRule } from "./AlertRulesTable";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";

interface CreateAlertRuleModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (rule: Partial<AlertRule>) => void;
  editingRule?: AlertRule | null;
}

export const CreateAlertRuleModal = ({
  open,
  onClose,
  onSave,
  editingRule,
}: CreateAlertRuleModalProps) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: editingRule?.name || "",
    businessFunction: editingRule?.businessFunction || "",
    alertType: "Threshold",
    description: "",
    metric: editingRule?.metric || "",
    scope: [] as string[],
    operator: "<",
    threshold: "",
    timeWindow: "Last 7 days",
    minOccurrences: "1",
    frequency: "Daily",
    startDate: "",
    endDate: "",
    channels: ["in-app"],
    messageTemplate: "Alert: {{metric}} has {{operator}} {{threshold}}",
  });

  const businessFunctions = [
    "Cashflow",
    "Revenue & Sales",
    "Receivables",
    "Inventory",
    "Profitability",
    "Vendors",
    "Customers",
  ];

  const alertTypes = [
    "Threshold",
    "Trend change",
    "Anomaly",
    "Prediction-based",
    "Data quality",
  ];

  const metrics = [
    "Total Revenue",
    "Bank Balance",
    "Net Cashflow",
    "Overdue Amount",
    "Stock Level",
    "Gross Margin %",
    "Daily Sales",
    "Purchase Cost",
  ];

  const scopes = ["All", "Product", "Branch", "Region", "Customer", "Vendor"];
  const operators = [">", "<", ">=", "<=", "=", "≠", "% increase", "% decrease"];
  const timeWindows = ["Today", "Last 7 days", "Last 30 days", "vs Previous Period"];
  const frequencies = ["Once", "Daily", "Weekly", "Custom"];

  const getPreviewSentence = () => {
    return `Trigger when ${formData.metric || "[Metric]"} in ${formData.timeWindow} ${formData.operator} ${formData.threshold || "[Value]"} for ${formData.minOccurrences} day(s).`;
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSave = () => {
    onSave({
      name: formData.name,
      businessFunction: formData.businessFunction,
      metric: formData.metric,
      condition: `${formData.operator} ${formData.threshold}`,
      frequency: formData.frequency,
      type: "Custom",
      isActive: true,
    });
    onClose();
    setStep(1);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {editingRule ? "Edit Alert Rule" : "Create Alert Rule"}
          </DialogTitle>
          <div className="flex items-center gap-2 mt-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full ${
                  s <= step ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Step {step} of 3: {step === 1 ? "Basics" : step === 2 ? "Metric & Condition" : "Frequency & Message"}
          </p>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {/* Step 1: Basics */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Alert Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Low Bank Balance Alert"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Business Function</Label>
                <Select
                  value={formData.businessFunction}
                  onValueChange={(value) => setFormData({ ...formData, businessFunction: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select function" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessFunctions.map((func) => (
                      <SelectItem key={func} value={func}>
                        {func}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Alert Type</Label>
                <Select
                  value={formData.alertType}
                  onValueChange={(value) => setFormData({ ...formData, alertType: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {alertTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Describe what this alert monitors..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="resize-none"
                />
              </div>

              <Card className="bg-muted/30">
                <CardContent className="p-3 flex items-start gap-2">
                  <Info className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    This alert will notify you when a condition is met for a selected KPI.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 2: Metric & Condition */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Select Metric</Label>
                <Select
                  value={formData.metric}
                  onValueChange={(value) => setFormData({ ...formData, metric: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Search and select metric" />
                  </SelectTrigger>
                  <SelectContent>
                    {metrics.map((metric) => (
                      <SelectItem key={metric} value={metric}>
                        {metric}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Scope / Segment</Label>
                <div className="flex flex-wrap gap-2">
                  {scopes.map((scope) => (
                    <Badge
                      key={scope}
                      variant={formData.scope.includes(scope) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => {
                        const newScope = formData.scope.includes(scope)
                          ? formData.scope.filter((s) => s !== scope)
                          : [...formData.scope, scope];
                        setFormData({ ...formData, scope: newScope });
                      }}
                    >
                      {scope}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Operator</Label>
                  <Select
                    value={formData.operator}
                    onValueChange={(value) => setFormData({ ...formData, operator: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {operators.map((op) => (
                        <SelectItem key={op} value={op}>
                          {op}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="threshold">Threshold</Label>
                  <Input
                    id="threshold"
                    type="number"
                    placeholder="e.g., 50000"
                    value={formData.threshold}
                    onChange={(e) => setFormData({ ...formData, threshold: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Time Window</Label>
                  <Select
                    value={formData.timeWindow}
                    onValueChange={(value) => setFormData({ ...formData, timeWindow: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeWindows.map((window) => (
                        <SelectItem key={window} value={window}>
                          {window}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Min Occurrences</Label>
                  <Select
                    value={formData.minOccurrences}
                    onValueChange={(value) => setFormData({ ...formData, minOccurrences: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} day{num > 1 ? "s" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-3">
                  <p className="text-sm text-foreground font-medium">
                    {getPreviewSentence()}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 3: Frequency & Message */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Notification Frequency</Label>
                <RadioGroup
                  value={formData.frequency}
                  onValueChange={(value) => setFormData({ ...formData, frequency: value })}
                  className="flex gap-4"
                >
                  {frequencies.map((freq) => (
                    <div key={freq} className="flex items-center space-x-2">
                      <RadioGroupItem value={freq} id={freq} />
                      <Label htmlFor={freq} className="font-normal">
                        {freq}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date (optional)</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Notification Channels</Label>
                <div className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="in-app"
                      checked={formData.channels.includes("in-app")}
                      onCheckedChange={(checked) => {
                        const newChannels = checked
                          ? [...formData.channels, "in-app"]
                          : formData.channels.filter((c) => c !== "in-app");
                        setFormData({ ...formData, channels: newChannels });
                      }}
                    />
                    <Label htmlFor="in-app" className="font-normal">
                      In-app
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="email"
                      checked={formData.channels.includes("email")}
                      onCheckedChange={(checked) => {
                        const newChannels = checked
                          ? [...formData.channels, "email"]
                          : formData.channels.filter((c) => c !== "email");
                        setFormData({ ...formData, channels: newChannels });
                      }}
                    />
                    <Label htmlFor="email" className="font-normal">
                      Email
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 opacity-50">
                    <Checkbox id="sms" disabled />
                    <Label htmlFor="sms" className="font-normal">
                      SMS (coming soon)
                    </Label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="messageTemplate">Alert Message Template</Label>
                <Textarea
                  id="messageTemplate"
                  value={formData.messageTemplate}
                  onChange={(e) => setFormData({ ...formData, messageTemplate: e.target.value })}
                  className="resize-none font-mono text-sm"
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Available variables: {"{{metric}}"}, {"{{value}}"}, {"{{threshold}}"}, {"{{change}}"}
                </p>
              </div>

              <Card className="bg-muted/30">
                <CardContent className="p-3">
                  <p className="text-xs text-muted-foreground mb-1">Preview:</p>
                  <p className="text-sm text-foreground">
                    Alert: {formData.metric || "Total Revenue"} has {formData.operator} {formData.threshold || "50,000"}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back
          </Button>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            {step < 3 ? (
              <Button onClick={handleNext}>
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={handleSave}>
                Save Rule
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
