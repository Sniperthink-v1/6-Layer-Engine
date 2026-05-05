import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { X, Info, Plus, ChevronDown, ChevronRight, Trash2, Save } from "lucide-react";
import { BOMDialog, type RawMaterialLine as BOMRawMaterialLine, type CostComponent as BOMCostComponent } from "./BOMDialog";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ProductServiceFormProps {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

// Categories and subcategories mapping
const categorySubcategories: Record<string, string[]> = {
  'Apparel': ['Shirts', 'Pants', 'Dresses', 'Accessories'],
  'Electronics': ['Laptops', 'Mobile Phones', 'Audio', 'Accessories'],
  'Furniture': ['Office Furniture', 'Home Furniture', 'Storage'],
  'Food & Beverage': ['Snacks', 'Beverages', 'Fresh Food'],
  'Health & Beauty': ['Skincare', 'Haircare', 'Makeup', 'Supplements'],
  'Tools & Hardware': ['Hand Tools', 'Power Tools', 'Hardware'],
  'Automotive': ['Parts', 'Accessories', 'Fluids'],
  'Office Supplies': ['Stationery', 'Electronics', 'Furniture'],
  'Software': ['Productivity', 'Design', 'Development'],
  'Consulting': ['IT Consulting', 'Business Consulting', 'Training'],
  'Services': ['Professional Services', 'Maintenance', 'Support'],
  'Other': ['Miscellaneous']
};

const standardUoms = [
  'Piece', 'Kg', 'Gram', 'Litre', 'Millilitre', 'Box', 'Carton', 
  'Hour', 'Day', 'Month', 'Session', 'Set', 'Meter', 'Feet', 'Dozen'
];

const gstRates = ['0', '5', '12', '18', '28'];

// Field tooltip component
const FieldTooltip = ({ children, tooltip }: { children: React.ReactNode; tooltip: string }) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1 cursor-help">
          {children}
          <Info className="h-3 w-3 text-muted-foreground" />
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p className="max-w-xs">{tooltip}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

export function ProductServiceForm({ open, onClose, onSaved }: ProductServiceFormProps) {
  // Item Type Toggle - Main Controller
  const [itemType, setItemType] = useState<'product' | 'service'>('product');
  
  // Basic Information
  const [autoGenerateId, setAutoGenerateId] = useState(true);
  const [itemId, setItemId] = useState("PROD-000001");
  const [itemName, setItemName] = useState("");
  const [description, setDescription] = useState("");
  
  // Product-specific
  const [productType, setProductType] = useState<'raw_material' | 'finished_good' | 'semi_finished'>('finished_good');
  const [specifications, setSpecifications] = useState("");
  
  // Specification Types & Variants
  const [specTypes, setSpecTypes] = useState<{ id: string; name: string; variants: string[] }[]>([]);
  const [newSpecTypeName, setNewSpecTypeName] = useState("");
  const [newVariantInputs, setNewVariantInputs] = useState<Record<string, string>>({});
  const [editingSpecType, setEditingSpecType] = useState<string | null>(null);
  const [editingSpecTypeName, setEditingSpecTypeName] = useState("");

  const addSpecType = () => {
    const name = newSpecTypeName.trim();
    if (!name) return;
    setSpecTypes(prev => [...prev, { id: crypto.randomUUID(), name, variants: [] }]);
    setNewSpecTypeName("");
  };

  const deleteSpecType = (id: string) => {
    setSpecTypes(prev => prev.filter(t => t.id !== id));
  };

  const updateSpecTypeName = (id: string) => {
    const name = editingSpecTypeName.trim();
    if (!name) return;
    setSpecTypes(prev => prev.map(t => t.id === id ? { ...t, name } : t));
    setEditingSpecType(null);
    setEditingSpecTypeName("");
  };

  const addVariant = (typeId: string) => {
    const variant = (newVariantInputs[typeId] || "").trim();
    if (!variant) return;
    setSpecTypes(prev => prev.map(t => 
      t.id === typeId ? { ...t, variants: [...t.variants, variant] } : t
    ));
    setNewVariantInputs(prev => ({ ...prev, [typeId]: "" }));
  };

  const removeVariant = (typeId: string, variantIndex: number) => {
    setSpecTypes(prev => prev.map(t => 
      t.id === typeId ? { ...t, variants: t.variants.filter((_, i) => i !== variantIndex) } : t
    ));
  };
  
  // Classification
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [customSubcategories, setCustomSubcategories] = useState<Record<string, string[]>>({});
  
  // Units (Product only)
  const [primaryUom, setPrimaryUom] = useState("Piece");
  const [customUoms, setCustomUoms] = useState<string[]>([]);
  const [showSecondaryUom, setShowSecondaryUom] = useState(false);
  const [secondaryUom, setSecondaryUom] = useState("");
  const [unitConversion, setUnitConversion] = useState("");
  
  // Opening Stock (Product only)
  const [openingStockQty, setOpeningStockQty] = useState("");
  const [openingStockRate, setOpeningStockRate] = useState("");
  const [openingStockUom, setOpeningStockUom] = useState("Piece");
  
  // Currency
  const [currency, setCurrency] = useState("INR");
  
  // Pricing
  const [retailSellingPrice, setRetailSellingPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [wholesaleMinQty, setWholesaleMinQty] = useState("");
  const [baseCost, setBaseCost] = useState(""); // Service only
  
  // Service UoM
  const [serviceUom, setServiceUom] = useState("Hour");
  
  // Inventory Settings (Product only)
  const [reorderLevel, setReorderLevel] = useState("");
  const [safetyStock, setSafetyStock] = useState("");
  const [leadTime, setLeadTime] = useState("");
  const [isBatchTracked, setIsBatchTracked] = useState(false);
  const [isSerialised, setIsSerialised] = useState(false);
  
  // GST Section
  const [gstApplicable, setGstApplicable] = useState(false);
  const [hsnSacCode, setHsnSacCode] = useState("");
  const [gstRate, setGstRate] = useState("18");
  
  // Status
  const [isActive, setIsActive] = useState(true);
  
  // BOM Dialog State
  const [showBomDialog, setShowBomDialog] = useState(false);
  const [rawMaterials, setRawMaterials] = useState<BOMRawMaterialLine[]>([]);
  const [costComponents, setCostComponents] = useState<BOMCostComponent[]>([]);
  
  // Custom UOM Dialog
  const [showCustomUomDialog, setShowCustomUomDialog] = useState(false);
  const [newCustomUom, setNewCustomUom] = useState("");

  // Currency options
  const currencies = ['INR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY'];

  // Generate ID on type change
  useEffect(() => {
    if (autoGenerateId) {
      const prefix = itemType === 'product' ? 'PROD' : 'SERV';
      setItemId(`${prefix}-${String(Math.floor(Math.random() * 1000000)).padStart(6, '0')}`);
    }
  }, [itemType, autoGenerateId]);

  // Sync opening stock UoM with primary UoM
  useEffect(() => {
    setOpeningStockUom(primaryUom);
  }, [primaryUom]);

  // All available UOMs
  const allUoms = [...standardUoms, ...customUoms];

  // Calculate Total Cost from BOM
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

  // Calculate Opening Stock Value
  const openingStockValue = (parseFloat(openingStockQty) || 0) * (parseFloat(openingStockRate) || 0);

  // Check if wholesale is enabled (has value in wholesale price field)
  const isWholesaleEnabled = wholesalePrice !== "" && wholesalePrice !== undefined;

  // Handle Save & Apply from BOM Dialog
  const handleBomSaveAndApply = (data: {
    rawMaterials: BOMRawMaterialLine[];
    costComponents: BOMCostComponent[];
    totalCost: number;
    calculatedRetailPrice: number;
    calculatedWholesalePrice?: number;
  }) => {
    setRawMaterials(data.rawMaterials);
    setCostComponents(data.costComponents);
    setRetailSellingPrice(data.calculatedRetailPrice.toFixed(2));
    if (isWholesaleEnabled && data.calculatedWholesalePrice !== undefined) {
      setWholesalePrice(data.calculatedWholesalePrice.toFixed(2));
    }
    toast({ title: "Prices Updated", description: "Calculated prices have been applied to the product form" });
  };

  // Add Custom UOM
  const handleAddCustomUom = () => {
    if (newCustomUom && !allUoms.includes(newCustomUom)) {
      setCustomUoms([...customUoms, newCustomUom]);
      setPrimaryUom(newCustomUom);
      setNewCustomUom("");
      setShowCustomUomDialog(false);
    }
  };

  const handleSave = async () => {
    if (!itemName) {
      toast({ title: "Missing Name", description: "Please enter a name for the item", variant: "destructive" });
      return;
    }

    try {
      const userId = '2bf9c047-18af-44d8-84f9-746310128457';
      
      const productData = {
        user_id: userId,
        product_id: itemId,
        name: itemName,
        description: description || null,
        category: category || null,
        product_type: itemType === 'product' ? productType : 'service',
        type: itemType === 'product' ? 'goods' : 'service',
        unit_cost: baseCost ? parseFloat(baseCost) : calculateTotalCost() || null,
        unit_price: retailSellingPrice ? parseFloat(retailSellingPrice) : null,
        wholesale_price: wholesalePrice ? parseFloat(wholesalePrice) : null,
        raw_materials: rawMaterials.length > 0 ? rawMaterials as any : null,
        cost_components: costComponents.length > 0 ? costComponents as any : null,
        status: isActive ? 'active' : 'inactive'
      };

      const { error } = await supabase.from('products').insert(productData);

      if (error) throw error;

      toast({ title: "Item Saved", description: `${itemType === 'product' ? 'Product' : 'Service'} has been created successfully` });
      onSaved?.();
      onClose();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-primary">
            Add New {itemType === 'product' ? 'Product' : 'Service'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-8">
        {/* Item Type Toggle */}
        <div className="flex items-center justify-center gap-4 p-4 bg-muted/50 rounded-lg">
          <Label className="font-semibold">Item Type:</Label>
          <div className="flex items-center gap-4">
            <Button
              variant={itemType === 'product' ? 'default' : 'outline'}
              onClick={() => setItemType('product')}
              className="min-w-24"
            >
              Product
            </Button>
            <Button
              variant={itemType === 'service' ? 'default' : 'outline'}
              onClick={() => setItemType('service')}
              className="min-w-24"
            >
              Service
            </Button>
          </div>
        </div>

        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Auto-generate ID Toggle */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <FieldTooltip tooltip="Automatically generate a unique ID">
                  <Label className="text-sm font-medium">Auto-generate ID</Label>
                </FieldTooltip>
                <Switch checked={autoGenerateId} onCheckedChange={setAutoGenerateId} />
              </div>
              <Input 
                value={itemId} 
                onChange={(e) => setItemId(e.target.value)} 
                disabled={autoGenerateId}
                placeholder="Enter ID manually" 
              />
            </div>

            {/* Name */}
            <div className="space-y-2">
              <FieldTooltip tooltip="Display name for the item">
                <Label className="text-sm font-medium">
                  {itemType === 'product' ? 'Product Name' : 'Service Name'} *
                </Label>
              </FieldTooltip>
              <Input 
                value={itemName} 
                onChange={(e) => setItemName(e.target.value)} 
                placeholder={`Enter ${itemType} name`} 
              />
            </div>

            {/* Description */}
            <div className="space-y-2 md:col-span-2">
              <FieldTooltip tooltip="Detailed description">
                <Label className="text-sm font-medium">Description</Label>
              </FieldTooltip>
              <Textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Enter description" 
                className="h-20" 
              />
            </div>

            {/* Product Type (Product only) */}
            {itemType === 'product' && (
              <div className="space-y-2">
                <FieldTooltip tooltip="Type of product">
                  <Label className="text-sm font-medium">Product Type *</Label>
                </FieldTooltip>
                <Select value={productType} onValueChange={(v: any) => setProductType(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="raw_material">Raw Material</SelectItem>
                    <SelectItem value="semi_finished">Semi-Finished</SelectItem>
                    <SelectItem value="finished_good">Finished Good</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Product Specifications - Type & Variants Builder */}
            {itemType === 'product' && (
              <div className="space-y-3 md:col-span-2">
                <FieldTooltip tooltip="Define specification types (e.g., Size, Color) and their variants (e.g., S, M, L)">
                  <Label className="text-sm font-medium">Product Specifications</Label>
                </FieldTooltip>

                {/* Existing spec types */}
                {specTypes.map((specType) => (
                  <div key={specType.id} className="border rounded-lg p-3 space-y-2 bg-muted/30">
                    <div className="flex items-center gap-2">
                      {editingSpecType === specType.id ? (
                        <>
                          <Input
                            value={editingSpecTypeName}
                            onChange={(e) => setEditingSpecTypeName(e.target.value)}
                            className="h-8 text-sm flex-1"
                            placeholder="Type name"
                            onKeyDown={(e) => e.key === 'Enter' && updateSpecTypeName(specType.id)}
                          />
                          <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => updateSpecTypeName(specType.id)}>
                            <Save className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => setEditingSpecType(null)}>
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="font-medium text-sm flex-1">{specType.name}</span>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => { setEditingSpecType(specType.id); setEditingSpecTypeName(specType.name); }}>
                            ✏️
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-destructive" onClick={() => deleteSpecType(specType.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                    </div>

                    {/* Variants as badges */}
                    <div className="flex flex-wrap gap-1.5">
                      {specType.variants.map((variant, vi) => (
                        <span key={vi} className="inline-flex items-center gap-1 bg-background border rounded-md px-2 py-0.5 text-xs">
                          {variant}
                          <button onClick={() => removeVariant(specType.id, vi)} className="text-muted-foreground hover:text-destructive">
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* Add variant input */}
                    <div className="flex items-center gap-2">
                      <Input
                        value={newVariantInputs[specType.id] || ""}
                        onChange={(e) => setNewVariantInputs(prev => ({ ...prev, [specType.id]: e.target.value }))}
                        className="h-8 text-sm flex-1"
                        placeholder={`Add variant (e.g., ${specType.name === 'Size' ? 'Small, Medium, Large' : 'Red, Blue'})`}
                        onKeyDown={(e) => e.key === 'Enter' && addVariant(specType.id)}
                      />
                      <Button variant="outline" size="sm" className="h-8" onClick={() => addVariant(specType.id)}>
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}

                {/* Add new spec type */}
                <div className="flex items-center gap-2">
                  <Input
                    value={newSpecTypeName}
                    onChange={(e) => setNewSpecTypeName(e.target.value)}
                    className="h-9 text-sm flex-1"
                    placeholder="Add specification type (e.g., Size, Color, Material)"
                    onKeyDown={(e) => e.key === 'Enter' && addSpecType()}
                  />
                  <Button variant="outline" size="sm" className="h-9 gap-1" onClick={addSpecType}>
                    <Plus className="h-4 w-4" /> Add Type
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Classification */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Classification</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <FieldTooltip tooltip="Category for the item">
                <Label className="text-sm font-medium">Category *</Label>
              </FieldTooltip>
              <Select value={category} onValueChange={(v) => { setCategory(v); setSubcategory(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {[...Object.keys(categorySubcategories), ...customCategories].map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <FieldTooltip tooltip="Subcategory for the item">
                <Label className="text-sm font-medium">Subcategory</Label>
              </FieldTooltip>
              <Select value={subcategory} onValueChange={setSubcategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subcategory" />
                </SelectTrigger>
                <SelectContent>
                  {category && [
                    ...(categorySubcategories[category] || []),
                    ...(customSubcategories[category] || [])
                  ].map(subcat => (
                    <SelectItem key={subcat} value={subcat}>{subcat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Pricing & Units (Product) */}
        {itemType === 'product' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary border-b pb-2">Pricing & Units</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Primary UOM */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Primary unit of measure">
                  <Label className="text-sm font-medium">Primary UoM *</Label>
                </FieldTooltip>
                <Select value={primaryUom} onValueChange={setPrimaryUom}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select UoM" />
                  </SelectTrigger>
                  <SelectContent>
                    {allUoms.map(uom => (
                      <SelectItem key={uom} value={uom}>{uom}</SelectItem>
                    ))}
                    <Separator className="my-1" />
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-sm"
                      onClick={(e) => { e.preventDefault(); setShowCustomUomDialog(true); }}
                    >
                      <Plus className="h-4 w-4 mr-2" /> Add custom unit
                    </Button>
                  </SelectContent>
                </Select>
              </div>

              {/* Secondary UOM Toggle */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <FieldTooltip tooltip="Enable secondary unit of measure">
                    <Label className="text-sm font-medium">Secondary UoM</Label>
                  </FieldTooltip>
                  <Switch checked={showSecondaryUom} onCheckedChange={setShowSecondaryUom} />
                </div>
                {showSecondaryUom && (
                  <Select value={secondaryUom} onValueChange={setSecondaryUom}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select secondary UoM" />
                    </SelectTrigger>
                    <SelectContent>
                      {allUoms.filter(u => u !== primaryUom).map(uom => (
                        <SelectItem key={uom} value={uom}>{uom}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Unit Conversion */}
              {showSecondaryUom && secondaryUom && (
                <div className="space-y-2">
                  <FieldTooltip tooltip="How many secondary units equal one primary unit">
                    <Label className="text-sm font-medium">Unit Conversion</Label>
                  </FieldTooltip>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">1 {primaryUom} =</span>
                    <Input 
                      type="number" 
                      value={unitConversion} 
                      onChange={(e) => setUnitConversion(e.target.value)} 
                      className="w-20"
                      placeholder="0"
                    />
                    <span className="text-sm">{secondaryUom}</span>
                  </div>
                </div>
              )}

              {/* Currency */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Currency for pricing">
                  <Label className="text-sm font-medium">Currency *</Label>
                </FieldTooltip>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map(curr => (
                      <SelectItem key={curr} value={curr}>{curr}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Retail Selling Price */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Retail selling price">
                  <Label className="text-sm font-medium">Retail Selling Price</Label>
                </FieldTooltip>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{currency}</span>
                  <Input 
                    type="number" 
                    value={retailSellingPrice} 
                    onChange={(e) => setRetailSellingPrice(e.target.value)} 
                    placeholder="0.00"
                    className="flex-1"
                  />
                </div>
              </div>

              {/* Wholesale Price */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Wholesale price">
                  <Label className="text-sm font-medium">Wholesale Price</Label>
                </FieldTooltip>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{currency}</span>
                  <Input 
                    type="number" 
                    value={wholesalePrice} 
                    onChange={(e) => setWholesalePrice(e.target.value)} 
                    placeholder="0.00"
                    className="flex-1"
                  />
                </div>
              </div>

              {/* Wholesale Minimum Qty */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Minimum quantity for wholesale pricing">
                  <Label className="text-sm font-medium">Wholesale Min Qty</Label>
                </FieldTooltip>
                <Input 
                  type="number" 
                  value={wholesaleMinQty} 
                  onChange={(e) => setWholesaleMinQty(e.target.value)} 
                  placeholder="0" 
                />
              </div>
            </div>

            {/* Calculate Product Breakdown Button */}
            <div className="pt-4">
              <Button variant="outline" onClick={() => setShowBomDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Calculate Product Breakdown
              </Button>
              {rawMaterials.length > 0 && (
                <span className="ml-4 text-sm text-muted-foreground">
                  Total Cost: ₹{calculateTotalCost().toFixed(2)}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Pricing (Service) */}
        {itemType === 'service' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary border-b pb-2">Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Currency */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Currency for pricing">
                  <Label className="text-sm font-medium">Currency *</Label>
                </FieldTooltip>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map(curr => (
                      <SelectItem key={curr} value={curr}>{curr}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Unit of Measure */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Unit of measure for service">
                  <Label className="text-sm font-medium">Unit of Measure</Label>
                </FieldTooltip>
                <Select value={serviceUom} onValueChange={setServiceUom}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select UoM" />
                  </SelectTrigger>
                  <SelectContent>
                    {allUoms.map(uom => (
                      <SelectItem key={uom} value={uom}>{uom}</SelectItem>
                    ))}
                    <Separator className="my-1" />
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-sm"
                      onClick={(e) => { e.preventDefault(); setShowCustomUomDialog(true); }}
                    >
                      <Plus className="h-4 w-4 mr-2" /> Add custom unit
                    </Button>
                  </SelectContent>
                </Select>
              </div>

              {/* Base Cost */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Base cost (optional)">
                  <Label className="text-sm font-medium">Base Cost</Label>
                </FieldTooltip>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{currency}</span>
                  <Input 
                    type="number" 
                    value={baseCost} 
                    onChange={(e) => setBaseCost(e.target.value)} 
                    placeholder="0.00"
                    className="flex-1"
                  />
                </div>
              </div>

              {/* Retail Selling Price */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Retail selling price">
                  <Label className="text-sm font-medium">Selling Price *</Label>
                </FieldTooltip>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{currency}</span>
                  <Input 
                    type="number" 
                    value={retailSellingPrice} 
                    onChange={(e) => setRetailSellingPrice(e.target.value)} 
                    placeholder="0.00"
                    className="flex-1"
                  />
                  <span className="text-sm text-muted-foreground">/{serviceUom}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inventory Section (Product only) */}
        {itemType === 'product' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary border-b pb-2">Inventory</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Stock Controls */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Reorder level">
                  <Label className="text-sm font-medium">Reorder Level</Label>
                </FieldTooltip>
                <Input 
                  type="number" 
                  value={reorderLevel} 
                  onChange={(e) => setReorderLevel(e.target.value)} 
                  placeholder="0" 
                />
              </div>

              <div className="space-y-2">
                <FieldTooltip tooltip="Safety stock quantity">
                  <Label className="text-sm font-medium">Safety Stock Qty</Label>
                </FieldTooltip>
                <Input 
                  type="number" 
                  value={safetyStock} 
                  onChange={(e) => setSafetyStock(e.target.value)} 
                  placeholder="0" 
                />
              </div>

              <div className="space-y-2">
                <FieldTooltip tooltip="Lead time in days">
                  <Label className="text-sm font-medium">Lead Time (Days)</Label>
                </FieldTooltip>
                <Input 
                  type="number" 
                  value={leadTime} 
                  onChange={(e) => setLeadTime(e.target.value)} 
                  placeholder="0" 
                />
              </div>

              {/* Opening Stock */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Opening stock quantity">
                  <Label className="text-sm font-medium">Opening Stock Qty</Label>
                </FieldTooltip>
                <Input 
                  type="number" 
                  value={openingStockQty} 
                  onChange={(e) => setOpeningStockQty(e.target.value)} 
                  placeholder="0"
                />
              </div>

              {/* Opening Stock UoM */}
              <div className="space-y-2">
                <FieldTooltip tooltip="Unit of measure for opening stock">
                  <Label className="text-sm font-medium">Opening Stock Unit</Label>
                </FieldTooltip>
                <Select value={openingStockUom} onValueChange={setOpeningStockUom}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select UoM" />
                  </SelectTrigger>
                  <SelectContent>
                    {allUoms.map(uom => (
                      <SelectItem key={uom} value={uom}>{uom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <FieldTooltip tooltip="Rate per unit for opening stock">
                  <Label className="text-sm font-medium">Opening Stock Rate</Label>
                </FieldTooltip>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{currency}</span>
                  <Input 
                    type="number" 
                    value={openingStockRate} 
                    onChange={(e) => setOpeningStockRate(e.target.value)} 
                    placeholder="0.00"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-sm font-medium text-muted-foreground">Opening Stock Value</Label>
                <div className="p-2 bg-muted rounded text-sm font-semibold">
                  {currency} {openingStockValue.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Tracking Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="batchTracked" 
                  checked={isBatchTracked} 
                  onCheckedChange={(c) => setIsBatchTracked(!!c)} 
                />
                <FieldTooltip tooltip="Track batches and expiry dates">
                  <Label htmlFor="batchTracked" className="text-sm font-medium">Batch Tracked</Label>
                </FieldTooltip>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="serialised" 
                  checked={isSerialised} 
                  onCheckedChange={(c) => setIsSerialised(!!c)} 
                />
                <FieldTooltip tooltip="Track unique serial numbers">
                  <Label htmlFor="serialised" className="text-sm font-medium">Serialised</Label>
                </FieldTooltip>
              </div>
            </div>
          </div>
        )}

        {/* GST Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">GST</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <FieldTooltip tooltip={itemType === 'product' ? "HSN Code" : "SAC Code"}>
                <Label className="text-sm font-medium">
                  {itemType === 'product' ? 'HSN Code' : 'SAC Code'}
                </Label>
              </FieldTooltip>
              <Input 
                value={hsnSacCode} 
                onChange={(e) => setHsnSacCode(e.target.value)} 
                placeholder={`Enter ${itemType === 'product' ? 'HSN' : 'SAC'} code`} 
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <FieldTooltip tooltip="Is GST applicable?">
                  <Label className="text-sm font-medium">GST Applicable</Label>
                </FieldTooltip>
                <Switch checked={gstApplicable} onCheckedChange={setGstApplicable} />
              </div>
            </div>

            {gstApplicable && (
              <div className="space-y-2">
                <FieldTooltip tooltip="GST Rate">
                  <Label className="text-sm font-medium">GST Rate</Label>
                </FieldTooltip>
                <Select value={gstRate} onValueChange={setGstRate}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select rate" />
                  </SelectTrigger>
                  <SelectContent>
                    {gstRates.map(rate => (
                      <SelectItem key={rate} value={rate}>{rate}%</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </div>

        {/* Status Toggle */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Status</h3>
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <Label className="text-sm font-medium">Active Status</Label>
              <p className="text-sm text-muted-foreground">
                {isActive ? 'This item is active and available for use' : 'This item is inactive'}
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save {itemType === 'product' ? 'Product' : 'Service'}
          </Button>
        </div>
        </div>
      </DialogContent>
      {/* BOM Dialog */}
      <BOMDialog
        open={showBomDialog}
        onOpenChange={setShowBomDialog}
        rawMaterials={rawMaterials}
        costComponents={costComponents}
        showWholesale={isWholesaleEnabled}
        onSave={handleBomSaveAndApply}
      />
      <Dialog open={showCustomUomDialog} onOpenChange={setShowCustomUomDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Custom Unit of Measure</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Unit Name</Label>
              <Input 
                value={newCustomUom} 
                onChange={(e) => setNewCustomUom(e.target.value)} 
                placeholder="e.g., Bundle, Pack"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCustomUomDialog(false)}>Cancel</Button>
              <Button onClick={handleAddCustomUom}>Add Unit</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
