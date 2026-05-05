import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Save, FileText, Hash } from "lucide-react";
import { toast as showToast } from "sonner";

export interface DocumentPrefix {
  prefix: string;
  includeYear: boolean;
  includeMonth: boolean;
  serialDigits: number;
  separator: string;
  example: string;
}

export interface DocumentSettings {
  prefixes: Record<string, DocumentPrefix>;
  termsAndConditions: Record<string, string>;
}

const DOCUMENT_TYPES = [
  { key: "invoice", label: "Invoice" },
  { key: "quotation", label: "Quotation" },
  { key: "proforma", label: "Proforma Invoice" },
  { key: "sales_order", label: "Sales Order" },
  { key: "purchase_order", label: "Purchase Order" },
  { key: "vendor_bill", label: "Vendor Bill" },
  { key: "receipt", label: "Receipt" },
  { key: "vendor_payment", label: "Vendor Payment" },
  { key: "expense", label: "Expense" },
  { key: "journal", label: "Journal Entry" },
];

const DEFAULT_PREFIXES: Record<string, DocumentPrefix> = {
  invoice: { prefix: "INV", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
  quotation: { prefix: "QUO", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
  proforma: { prefix: "PI", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
  sales_order: { prefix: "SO", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
  purchase_order: { prefix: "PO", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
  vendor_bill: { prefix: "BILL", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
  receipt: { prefix: "REC", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
  vendor_payment: { prefix: "VP", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
  expense: { prefix: "EXP", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
  journal: { prefix: "JE", includeYear: true, includeMonth: true, serialDigits: 4, separator: "-", example: "" },
};

const generateExample = (config: DocumentPrefix): string => {
  const now = new Date();
  const parts = [config.prefix];
  if (config.includeYear) parts.push(now.getFullYear().toString());
  if (config.includeMonth) parts.push(String(now.getMonth() + 1).padStart(2, "0"));
  parts.push("1".padStart(config.serialDigits, "0"));
  return parts.join(config.separator);
};

interface WorkbookSettingsProps {
  settings: DocumentSettings;
  onSettingsChange: (settings: DocumentSettings) => void;
}

const WorkbookSettings = ({ settings, onSettingsChange }: WorkbookSettingsProps) => {
  const [activeSection, setActiveSection] = useState<"prefixes" | "terms">("prefixes");

  const updatePrefix = (docType: string, field: keyof DocumentPrefix, value: any) => {
    const updated = { ...settings.prefixes };
    updated[docType] = { ...updated[docType], [field]: value };
    updated[docType].example = generateExample(updated[docType]);
    onSettingsChange({ ...settings, prefixes: updated });
  };

  const updateTerms = (docType: string, value: string) => {
    const updated = { ...settings.termsAndConditions, [docType]: value };
    onSettingsChange({ ...settings, termsAndConditions: updated });
  };

  const handleSave = () => {
    // Persist to localStorage for now
    localStorage.setItem("workbook_settings", JSON.stringify(settings));
    showToast.success("Settings saved successfully");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-primary">Settings</h2>
          <p className="text-muted-foreground">Configure document prefixes and terms & conditions</p>
        </div>
        <Button onClick={handleSave} className="gap-2">
          <Save className="h-4 w-4" />
          Save Settings
        </Button>
      </div>

      <Tabs value={activeSection} onValueChange={(v) => setActiveSection(v as any)}>
        <TabsList>
          <TabsTrigger value="prefixes" className="gap-2">
            <Hash className="h-4 w-4" />
            Document Prefixes
          </TabsTrigger>
          <TabsTrigger value="terms" className="gap-2">
            <FileText className="h-4 w-4" />
            Terms & Conditions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="prefixes" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Document Number Prefixes</CardTitle>
              <p className="text-sm text-muted-foreground">
                Configure how document numbers are generated. Example: INV-2026-02-0001
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {DOCUMENT_TYPES.map(({ key, label }) => {
                  const config = settings.prefixes[key] || DEFAULT_PREFIXES[key];
                  const example = generateExample(config);
                  return (
                    <div key={key} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-foreground">{label}</h4>
                        <span className="text-sm font-mono bg-muted px-3 py-1 rounded text-primary">
                          Preview: {example}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div className="space-y-1">
                          <Label className="text-xs">Prefix</Label>
                          <Input
                            value={config.prefix}
                            onChange={(e) => updatePrefix(key, "prefix", e.target.value.toUpperCase())}
                            placeholder="INV"
                            className="font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Separator</Label>
                          <Input
                            value={config.separator}
                            onChange={(e) => updatePrefix(key, "separator", e.target.value)}
                            placeholder="-"
                            className="font-mono"
                            maxLength={2}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Serial Digits</Label>
                          <Input
                            type="number"
                            min={2}
                            max={8}
                            value={config.serialDigits}
                            onChange={(e) => updatePrefix(key, "serialDigits", parseInt(e.target.value) || 4)}
                          />
                        </div>
                        <div className="space-y-1 flex items-end gap-3">
                          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={config.includeYear}
                              onChange={(e) => updatePrefix(key, "includeYear", e.target.checked)}
                              className="rounded"
                            />
                            Year
                          </label>
                          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={config.includeMonth}
                              onChange={(e) => updatePrefix(key, "includeMonth", e.target.checked)}
                              className="rounded"
                            />
                            Month
                          </label>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="terms" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Terms & Conditions</CardTitle>
              <p className="text-sm text-muted-foreground">
                Set default terms & conditions for each document type. These will automatically appear on the respective forms.
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {DOCUMENT_TYPES.map(({ key, label }) => (
                  <div key={key} className="border rounded-lg p-4 space-y-2">
                    <Label className="font-medium">{label}</Label>
                    <Textarea
                      value={settings.termsAndConditions[key] || ""}
                      onChange={(e) => updateTerms(key, e.target.value)}
                      placeholder={`Enter default terms & conditions for ${label}...`}
                      className="min-h-[100px]"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { DEFAULT_PREFIXES, generateExample, DOCUMENT_TYPES };
export default WorkbookSettings;
