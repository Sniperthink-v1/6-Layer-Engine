import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Plus, X, Trash2, Pencil } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export interface RawMaterialLine {
  id: string;
  rawMaterialName: string;
  qty: number;
  rate: number;
  gstEnabled: boolean;
  gst: number;
}

export interface CostComponent {
  id: string;
  name: string;
  value: number;
  type: '₹' | '%';
  gstEnabled?: boolean;
  gst?: number;
}

export interface SellingComponent {
  id: string;
  name: string;
  value: number;
  type: '₹' | '%';
  fixedValue: number;
  percentValue: number;
}

export interface SellingPriceCard {
  markup: number;
  components: SellingComponent[];
  bulkDiscount?: { value: number; type: '₹' | '%'; minQty?: number; fixedValue?: number; percentValue?: number };
}

interface BOMDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rawMaterials: RawMaterialLine[];
  costComponents: CostComponent[];
  showWholesale?: boolean;
  onSave: (data: {
    rawMaterials: RawMaterialLine[];
    costComponents: CostComponent[];
    retailPrice: SellingPriceCard;
    wholesalePrice?: SellingPriceCard;
    totalCost: number;
    calculatedRetailPrice: number;
    calculatedWholesalePrice?: number;
  }) => void;
}

export function BOMDialog({ open, onOpenChange, rawMaterials: initialRM, costComponents: initialCC, showWholesale = false, onSave }: BOMDialogProps) {
  const [rawMaterials, setRawMaterials] = useState<RawMaterialLine[]>(initialRM);
  const [costComponents, setCostComponents] = useState<CostComponent[]>(initialCC);
  const [showRMForm, setShowRMForm] = useState(false);
  const [showCCForm, setShowCCForm] = useState(false);
  const [editingRMId, setEditingRMId] = useState<string | null>(null);
  const [editingCCId, setEditingCCId] = useState<string | null>(null);

  // Raw Material Form State
  const [rmName, setRmName] = useState("");
  const [rmQty, setRmQty] = useState("");
  const [rmRate, setRmRate] = useState("");
  const [rmGstEnabled, setRmGstEnabled] = useState(false);
  const [rmGst, setRmGst] = useState("18");

  // Cost Component Form State
  const [ccName, setCcName] = useState("");
  const [ccValue, setCcValue] = useState("");
  const [ccType, setCcType] = useState<'₹' | '%'>('₹');
  const [ccGstEnabled, setCcGstEnabled] = useState(false);
  const [ccGst, setCcGst] = useState("18");

  // Retail Selling Price State
  const [retailMarkup, setRetailMarkup] = useState("0");
  const [retailMarkupAmount, setRetailMarkupAmount] = useState("0");
  const [retailComponents, setRetailComponents] = useState<SellingComponent[]>([]);
  const [retailBulkDiscount, setRetailBulkDiscount] = useState<{ value: number; type: '₹' | '%'; minQty: number; fixedValue: number; percentValue: number }>({ value: 0, type: '₹', minQty: 0, fixedValue: 0, percentValue: 0 });
  const [showRetailCompForm, setShowRetailCompForm] = useState(false);
  const [retailCompName, setRetailCompName] = useState("");
  const [retailCompFixed, setRetailCompFixed] = useState("");
  const [retailCompPercent, setRetailCompPercent] = useState("");

  // Wholesale Selling Price State
  const [wholesaleMarkup, setWholesaleMarkup] = useState("0");
  const [wholesaleMarkupAmount, setWholesaleMarkupAmount] = useState("0");
  const [wholesaleComponents, setWholesaleComponents] = useState<SellingComponent[]>([]);
  const [wholesaleBulkDiscount, setWholesaleBulkDiscount] = useState<{ value: number; type: '₹' | '%'; minQty: number; fixedValue: number; percentValue: number }>({ value: 0, type: '₹', minQty: 0, fixedValue: 0, percentValue: 0 });
  const [showWholesaleCompForm, setShowWholesaleCompForm] = useState(false);
  const [wholesaleCompName, setWholesaleCompName] = useState("");
  const [wholesaleCompFixed, setWholesaleCompFixed] = useState("");
  const [wholesaleCompPercent, setWholesaleCompPercent] = useState("");

  const resetRMForm = () => {
    setRmName("");
    setRmQty("");
    setRmRate("");
    setRmGstEnabled(false);
    setRmGst("18");
    setEditingRMId(null);
    setShowRMForm(false);
  };

  const resetCCForm = () => {
    setCcName("");
    setCcValue("");
    setCcType('₹');
    setCcGstEnabled(false);
    setCcGst("18");
    setEditingCCId(null);
    setShowCCForm(false);
  };

  const handleEditRM = (rm: RawMaterialLine) => {
    setRmName(rm.rawMaterialName);
    setRmQty(String(rm.qty));
    setRmRate(String(rm.rate));
    setRmGstEnabled(rm.gstEnabled);
    setRmGst(String(rm.gst || 18));
    setEditingRMId(rm.id);
    setShowRMForm(true);
  };

  const handleEditCC = (cc: CostComponent) => {
    setCcName(cc.name);
    setCcValue(String(cc.value));
    setCcType(cc.type);
    setCcGstEnabled(cc.gstEnabled || false);
    setCcGst(String(cc.gst || 18));
    setEditingCCId(cc.id);
    setShowCCForm(true);
  };

  const handleAddRawMaterial = () => {
    if (!rmName || !rmQty || !rmRate) {
      toast({ title: "Missing Information", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const rmData: RawMaterialLine = {
      id: editingRMId || `rm-${Date.now()}`,
      rawMaterialName: rmName,
      qty: parseFloat(rmQty),
      rate: parseFloat(rmRate),
      gstEnabled: rmGstEnabled,
      gst: rmGstEnabled ? parseFloat(rmGst) : 0,
    };

    if (editingRMId) {
      setRawMaterials(rawMaterials.map(rm => rm.id === editingRMId ? rmData : rm));
      toast({ title: "Raw Material Updated" });
    } else {
      setRawMaterials([...rawMaterials, rmData]);
      toast({ title: "Raw Material Added" });
    }
    resetRMForm();
  };

  const handleAddCostComponent = () => {
    if (!ccName || !ccValue) {
      toast({ title: "Missing Information", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const ccData: CostComponent = {
      id: editingCCId || `cc-${Date.now()}`,
      name: ccName,
      value: parseFloat(ccValue),
      type: ccType,
      gstEnabled: ccGstEnabled,
      gst: ccGstEnabled ? parseFloat(ccGst) : 0,
    };

    if (editingCCId) {
      setCostComponents(costComponents.map(cc => cc.id === editingCCId ? ccData : cc));
      toast({ title: "Cost Component Updated" });
    } else {
      setCostComponents([...costComponents, ccData]);
      toast({ title: "Cost Component Added" });
    }
    resetCCForm();
  };

  const handleRemoveRM = (id: string) => {
    setRawMaterials(rawMaterials.filter(rm => rm.id !== id));
  };

  const handleRemoveCC = (id: string) => {
    setCostComponents(costComponents.filter(cc => cc.id !== id));
  };

  const calculateTotalCost = () => {
    const rmTotal = rawMaterials.reduce((sum, rm) => {
      const amount = rm.qty * rm.rate;
      const tax = rm.gstEnabled ? (amount * rm.gst / 100) : 0;
      return sum + amount + tax;
    }, 0);

    const ccTotal = costComponents.reduce((sum, cc) => {
      const baseValue = cc.type === '₹' ? cc.value : (rmTotal * cc.value / 100);
      const tax = cc.gstEnabled ? (baseValue * (cc.gst || 0) / 100) : 0;
      return sum + baseValue + tax;
    }, 0);

    return rmTotal + ccTotal;
  };

  // Markup bidirectional sync
  const handleRetailMarkupChange = (value: string) => {
    setRetailMarkup(value);
    const totalCost = calculateTotalCost();
    setRetailMarkupAmount((totalCost * (parseFloat(value) || 0) / 100).toFixed(2));
  };

  const handleRetailMarkupAmountChange = (value: string) => {
    setRetailMarkupAmount(value);
    const totalCost = calculateTotalCost();
    if (totalCost > 0) {
      setRetailMarkup(((parseFloat(value) || 0) / totalCost * 100).toFixed(2));
    }
  };

  const handleWholesaleMarkupChange = (value: string) => {
    setWholesaleMarkup(value);
    const totalCost = calculateTotalCost();
    setWholesaleMarkupAmount((totalCost * (parseFloat(value) || 0) / 100).toFixed(2));
  };

  const handleWholesaleMarkupAmountChange = (value: string) => {
    setWholesaleMarkupAmount(value);
    const totalCost = calculateTotalCost();
    if (totalCost > 0) {
      setWholesaleMarkup(((parseFloat(value) || 0) / totalCost * 100).toFixed(2));
    }
  };

  // Get price after markup for selling component bidirectional calc
  const getPriceAfterMarkup = (markup: string) => {
    const totalCost = calculateTotalCost();
    return totalCost * (1 + (parseFloat(markup) || 0) / 100);
  };

  // Selling component bidirectional sync helpers
  const handleRetailCompFixedChange = (value: string) => {
    setRetailCompFixed(value);
    const base = getPriceAfterMarkup(retailMarkup);
    if (base > 0) {
      setRetailCompPercent(((parseFloat(value) || 0) / base * 100).toFixed(2));
    }
  };

  const handleRetailCompPercentChange = (value: string) => {
    setRetailCompPercent(value);
    const base = getPriceAfterMarkup(retailMarkup);
    setRetailCompFixed((base * (parseFloat(value) || 0) / 100).toFixed(2));
  };

  const handleWholesaleCompFixedChange = (value: string) => {
    setWholesaleCompFixed(value);
    const base = getPriceAfterMarkup(wholesaleMarkup);
    if (base > 0) {
      setWholesaleCompPercent(((parseFloat(value) || 0) / base * 100).toFixed(2));
    }
  };

  const handleWholesaleCompPercentChange = (value: string) => {
    setWholesaleCompPercent(value);
    const base = getPriceAfterMarkup(wholesaleMarkup);
    setWholesaleCompFixed((base * (parseFloat(value) || 0) / 100).toFixed(2));
  };

  const handleAddRetailComp = () => {
    if (!retailCompName || (!retailCompFixed && !retailCompPercent)) {
      toast({ title: "Missing Information", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    const fixedVal = parseFloat(retailCompFixed) || 0;
    const percentVal = parseFloat(retailCompPercent) || 0;
    const newComp: SellingComponent = {
      id: `retail-comp-${Date.now()}`,
      name: retailCompName,
      value: fixedVal,
      type: '₹',
      fixedValue: fixedVal,
      percentValue: percentVal,
    };
    setRetailComponents([...retailComponents, newComp]);
    setRetailCompName("");
    setRetailCompFixed("");
    setRetailCompPercent("");
    setShowRetailCompForm(false);
  };

  const handleAddWholesaleComp = () => {
    if (!wholesaleCompName || (!wholesaleCompFixed && !wholesaleCompPercent)) {
      toast({ title: "Missing Information", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    const fixedVal = parseFloat(wholesaleCompFixed) || 0;
    const percentVal = parseFloat(wholesaleCompPercent) || 0;
    const newComp: SellingComponent = {
      id: `wholesale-comp-${Date.now()}`,
      name: wholesaleCompName,
      value: fixedVal,
      type: '₹',
      fixedValue: fixedVal,
      percentValue: percentVal,
    };
    setWholesaleComponents([...wholesaleComponents, newComp]);
    setWholesaleCompName("");
    setWholesaleCompFixed("");
    setWholesaleCompPercent("");
    setShowWholesaleCompForm(false);
  };

  // Bulk discount bidirectional sync
  const handleRetailDiscountFixedChange = (value: string) => {
    const fixedVal = parseFloat(value) || 0;
    const totalCost = calculateTotalCost();
    const retailPrice = calculateSellingPrice(totalCost, parseFloat(retailMarkup) || 0, retailComponents, { value: 0, type: '₹' });
    const percentVal = retailPrice > 0 ? (fixedVal / retailPrice * 100) : 0;
    setRetailBulkDiscount({ ...retailBulkDiscount, value: fixedVal, fixedValue: fixedVal, percentValue: parseFloat(percentVal.toFixed(2)) });
  };

  const handleRetailDiscountPercentChange = (value: string) => {
    const percentVal = parseFloat(value) || 0;
    const totalCost = calculateTotalCost();
    const retailPrice = calculateSellingPrice(totalCost, parseFloat(retailMarkup) || 0, retailComponents, { value: 0, type: '₹' });
    const fixedVal = retailPrice * percentVal / 100;
    setRetailBulkDiscount({ ...retailBulkDiscount, value: fixedVal, fixedValue: parseFloat(fixedVal.toFixed(2)), percentValue: percentVal });
  };

  const handleWholesaleDiscountFixedChange = (value: string) => {
    const fixedVal = parseFloat(value) || 0;
    const totalCost = calculateTotalCost();
    const wsPrice = calculateSellingPrice(totalCost, parseFloat(wholesaleMarkup) || 0, wholesaleComponents, { value: 0, type: '₹' });
    const percentVal = wsPrice > 0 ? (fixedVal / wsPrice * 100) : 0;
    setWholesaleBulkDiscount({ ...wholesaleBulkDiscount, value: fixedVal, fixedValue: fixedVal, percentValue: parseFloat(percentVal.toFixed(2)) });
  };

  const handleWholesaleDiscountPercentChange = (value: string) => {
    const percentVal = parseFloat(value) || 0;
    const totalCost = calculateTotalCost();
    const wsPrice = calculateSellingPrice(totalCost, parseFloat(wholesaleMarkup) || 0, wholesaleComponents, { value: 0, type: '₹' });
    const fixedVal = wsPrice * percentVal / 100;
    setWholesaleBulkDiscount({ ...wholesaleBulkDiscount, value: fixedVal, fixedValue: parseFloat(fixedVal.toFixed(2)), percentValue: percentVal });
  };

  const calculateSellingPrice = (
    baseCost: number,
    markup: number,
    components: SellingComponent[],
    bulkDiscount: { value: number; type: '₹' | '%' }
  ) => {
    const priceAfterMarkup = baseCost * (1 + markup / 100);
    const componentsTotal = components.reduce((sum, comp) => {
      return sum + (comp.fixedValue || (comp.type === '₹' ? comp.value : (priceAfterMarkup * comp.value / 100)));
    }, 0);
    const priceBeforeDiscount = priceAfterMarkup + componentsTotal;
    const discountAmount = bulkDiscount.type === '₹'
      ? bulkDiscount.value
      : (priceBeforeDiscount * bulkDiscount.value / 100);
    return priceBeforeDiscount - discountAmount;
  };

  const handleSave = () => {
    const totalCost = calculateTotalCost();
    const calculatedRetailPrice = calculateSellingPrice(
      totalCost, parseFloat(retailMarkup) || 0, retailComponents, retailBulkDiscount
    );
    const calculatedWholesalePrice = showWholesale
      ? calculateSellingPrice(totalCost, parseFloat(wholesaleMarkup) || 0, wholesaleComponents, wholesaleBulkDiscount)
      : undefined;

    onSave({
      rawMaterials,
      costComponents,
      retailPrice: {
        markup: parseFloat(retailMarkup) || 0,
        components: retailComponents,
        bulkDiscount: retailBulkDiscount,
      },
      wholesalePrice: showWholesale
        ? { markup: parseFloat(wholesaleMarkup) || 0, components: wholesaleComponents, bulkDiscount: wholesaleBulkDiscount }
        : undefined,
      totalCost,
      calculatedRetailPrice,
      calculatedWholesalePrice,
    });
    onOpenChange(false);
  };

  const renderRMForm = () => (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Raw Material Name *</Label>
            <Input value={rmName} onChange={(e) => setRmName(e.target.value)} placeholder="Enter material name" />
          </div>
          <div className="space-y-2">
            <Label>Quantity *</Label>
            <Input type="number" value={rmQty} onChange={(e) => setRmQty(e.target.value)} placeholder="0" />
          </div>
          <div className="space-y-2">
            <Label>Rate per Unit *</Label>
            <Input type="number" value={rmRate} onChange={(e) => setRmRate(e.target.value)} placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2">
              <Label>Include GST</Label>
              <Switch checked={rmGstEnabled} onCheckedChange={setRmGstEnabled} />
            </div>
            {rmGstEnabled && (
              <div className="space-y-2">
                <Label>GST Rate</Label>
                <Select value={rmGst} onValueChange={setRmGst}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0%</SelectItem>
                    <SelectItem value="5">5%</SelectItem>
                    <SelectItem value="12">12%</SelectItem>
                    <SelectItem value="18">18%</SelectItem>
                    <SelectItem value="28">28%</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={resetRMForm}>Cancel</Button>
          <Button onClick={handleAddRawMaterial}>{editingRMId ? 'Update' : 'Add to BOM'}</Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderCCForm = () => (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Component Name *</Label>
            <Input value={ccName} onChange={(e) => setCcName(e.target.value)} placeholder="e.g., Packaging, Labor" />
          </div>
          <div className="space-y-2">
            <Label>Value *</Label>
            <Input type="number" value={ccValue} onChange={(e) => setCcValue(e.target.value)} placeholder="0" />
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={ccType} onValueChange={(v) => setCcType(v as '₹' | '%')}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="₹">Fixed Amount (₹)</SelectItem>
                <SelectItem value="%">Percentage (%)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 items-end">
          <div className="flex items-center gap-3">
            <Label>Apply GST</Label>
            <Switch checked={ccGstEnabled} onCheckedChange={setCcGstEnabled} />
          </div>
          {ccGstEnabled && (
            <>
              <div className="space-y-2">
                <Label>GST Rate</Label>
                <Select value={ccGst} onValueChange={setCcGst}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0%</SelectItem>
                    <SelectItem value="5">5%</SelectItem>
                    <SelectItem value="12">12%</SelectItem>
                    <SelectItem value="18">18%</SelectItem>
                    <SelectItem value="28">28%</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Total with GST</Label>
                <div className="p-2 bg-muted rounded text-sm font-medium">
                  ₹{((parseFloat(ccValue) || 0) * (1 + parseFloat(ccGst) / 100)).toFixed(2)}
                </div>
              </div>
            </>
          )}
        </div>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={resetCCForm}>Cancel</Button>
          <Button onClick={handleAddCostComponent}>{editingCCId ? 'Update' : 'Add Component'}</Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderSellingCompForm = (
    compName: string, setCompName: (v: string) => void,
    compFixed: string, handleFixedChange: (v: string) => void,
    compPercent: string, handlePercentChange: (v: string) => void,
    onCancel: () => void, onAdd: () => void
  ) => (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Component Name</Label>
            <Input value={compName} onChange={(e) => setCompName(e.target.value)} placeholder="e.g., Branding Fee" />
          </div>
          <div className="space-y-2">
            <Label>Amount (₹)</Label>
            <Input type="number" value={compFixed} onChange={(e) => handleFixedChange(e.target.value)} placeholder="0" />
          </div>
          <div className="space-y-2">
            <Label>Percentage (%)</Label>
            <Input type="number" value={compPercent} onChange={(e) => handlePercentChange(e.target.value)} placeholder="0" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Fill either ₹ or % — the other auto-calculates based on price after markup.</p>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button onClick={onAdd}>Add</Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderSellingSection = (
    label: string,
    markup: string, markupAmount: string,
    handleMarkupChange: (v: string) => void, handleMarkupAmountChange: (v: string) => void,
    components: SellingComponent[], setComponents: (v: SellingComponent[]) => void,
    showCompForm: boolean, setShowCompForm: (v: boolean) => void,
    compName: string, setCompName: (v: string) => void,
    compFixed: string, handleCompFixedChange: (v: string) => void,
    compPercent: string, handleCompPercentChange: (v: string) => void,
    onAddComp: () => void,
    bulkDiscount: { value: number; type: '₹' | '%'; minQty: number; fixedValue: number; percentValue: number },
    setBulkDiscount: (v: any) => void,
    handleDiscountFixedChange: (v: string) => void,
    handleDiscountPercentChange: (v: string) => void,
  ) => (
    <div className="space-y-4">
      <h3 className="font-semibold text-lg">{label}</h3>

      {/* Markup with bidirectional ₹/% */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Markup on Total Cost (%)</Label>
          <Input type="number" value={markup} onChange={(e) => handleMarkupChange(e.target.value)} placeholder="0" />
        </div>
        <div className="space-y-2">
          <Label>Markup Amount (₹)</Label>
          <Input type="number" value={markupAmount} onChange={(e) => handleMarkupAmountChange(e.target.value)} placeholder="0" />
        </div>
      </div>

      {/* Additional Selling Components with bidirectional ₹/% */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label>Additional Selling Components</Label>
          <Button onClick={() => setShowCompForm(!showCompForm)} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Component
          </Button>
        </div>

        {showCompForm && renderSellingCompForm(
          compName, setCompName,
          compFixed, handleCompFixedChange,
          compPercent, handleCompPercentChange,
          () => setShowCompForm(false), onAddComp
        )}

        {components.length > 0 && (
          <div className="space-y-2">
            {components.map((comp) => (
              <div key={comp.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="font-medium">{comp.name}</div>
                  <div className="text-sm text-muted-foreground">
                    ₹{comp.fixedValue.toFixed(2)} / {comp.percentValue.toFixed(2)}%
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setComponents(components.filter(c => c.id !== comp.id))}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quantity-Based Discount with bidirectional ₹/% */}
      <div className="space-y-3 p-4 border rounded-lg">
        <Label className="font-semibold">Quantity-Based Discount</Label>
        <div className="space-y-2">
          <Label className="text-sm">Apply discount if quantity ≥</Label>
          <Input
            type="number"
            value={bulkDiscount.minQty || ''}
            onChange={(e) => setBulkDiscount({ ...bulkDiscount, minQty: parseInt(e.target.value) || 0 })}
            placeholder="Minimum quantity (e.g., 100)"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Discount Amount (₹)</Label>
            <Input
              type="number"
              value={bulkDiscount.fixedValue || ''}
              onChange={(e) => handleDiscountFixedChange(e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="space-y-2">
            <Label>Discount Percentage (%)</Label>
            <Input
              type="number"
              value={bulkDiscount.percentValue || ''}
              onChange={(e) => handleDiscountPercentChange(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Fill either ₹ or % — the other auto-calculates.</p>
      </div>

      <div className="flex justify-between items-center p-4 bg-primary/5 rounded-lg">
        <span className="font-semibold">Calculated {label}:</span>
        <span className="font-bold text-xl">
          ₹{calculateSellingPrice(
            calculateTotalCost(),
            parseFloat(markup) || 0,
            components,
            bulkDiscount
          ).toFixed(2)}
        </span>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Record Price Breakdown</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Raw Materials Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">Raw Materials</h3>
              <Button onClick={() => { resetRMForm(); setShowRMForm(true); }} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Raw Material
              </Button>
            </div>

            {showRMForm && renderRMForm()}

            {rawMaterials.length > 0 && (
              <div className="space-y-2">
                {rawMaterials.map((rm) => (
                  <div key={rm.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{rm.rawMaterialName}</div>
                      <div className="text-sm text-muted-foreground">
                        {rm.qty} × ₹{rm.rate} {rm.gstEnabled ? `+ ${rm.gst}% GST` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="font-semibold mr-2">
                        ₹{(rm.qty * rm.rate * (1 + (rm.gstEnabled ? rm.gst / 100 : 0))).toFixed(2)}
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleEditRM(rm)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleRemoveRM(rm.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Additional Cost Components */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">Additional Cost Components</h3>
              <Button onClick={() => { resetCCForm(); setShowCCForm(true); }} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Component
              </Button>
            </div>

            {showCCForm && renderCCForm()}

            {costComponents.length > 0 && (
              <div className="space-y-2">
                {costComponents.map((cc) => (
                  <div key={cc.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{cc.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {cc.type === '₹' ? `₹${cc.value}` : `${cc.value}%`}
                        {cc.gstEnabled && ` + ${cc.gst}% GST`}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {cc.gstEnabled && (
                        <div className="text-sm text-muted-foreground mr-2">
                          Total: ₹{(cc.value * (1 + (cc.gst || 0) / 100)).toFixed(2)}
                        </div>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => handleEditCC(cc)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleRemoveCC(cc.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Total Cost */}
          <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
            <span className="font-semibold text-lg">Total Cost:</span>
            <span className="font-bold text-xl">₹{calculateTotalCost().toFixed(2)}</span>
          </div>

          <Separator />

          {/* Retail Selling Price */}
          {renderSellingSection(
            "Retail Selling Price",
            retailMarkup, retailMarkupAmount,
            handleRetailMarkupChange, handleRetailMarkupAmountChange,
            retailComponents, setRetailComponents,
            showRetailCompForm, setShowRetailCompForm,
            retailCompName, setRetailCompName,
            retailCompFixed, handleRetailCompFixedChange,
            retailCompPercent, handleRetailCompPercentChange,
            handleAddRetailComp,
            retailBulkDiscount, setRetailBulkDiscount,
            handleRetailDiscountFixedChange, handleRetailDiscountPercentChange,
          )}

          {showWholesale && (
            <>
              <Separator />
              {renderSellingSection(
                "Wholesale Selling Price",
                wholesaleMarkup, wholesaleMarkupAmount,
                handleWholesaleMarkupChange, handleWholesaleMarkupAmountChange,
                wholesaleComponents, setWholesaleComponents,
                showWholesaleCompForm, setShowWholesaleCompForm,
                wholesaleCompName, setWholesaleCompName,
                wholesaleCompFixed, handleWholesaleCompFixedChange,
                wholesaleCompPercent, handleWholesaleCompPercentChange,
                handleAddWholesaleComp,
                wholesaleBulkDiscount, setWholesaleBulkDiscount,
                handleWholesaleDiscountFixedChange, handleWholesaleDiscountPercentChange,
              )}
            </>
          )}

          <Separator />

          {/* Actions */}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save & Apply to Product</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
