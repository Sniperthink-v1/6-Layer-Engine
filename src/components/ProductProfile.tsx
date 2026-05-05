import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, X, Package, DollarSign, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ProductProfileProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: {
    id?: string;
    name: string;
    sku: string;
    category: string;
    type: string;
    unitCost: number;
    unitPrice: number;
    status: string;
  } | null;
}

interface RawMaterial {
  id: string;
  name: string;
  vendor: string;
  quantity: number;
  uom: string;
  unitCost: number;
  totalCost: number;
}

export default function ProductProfile({ open, onOpenChange, product }: ProductProfileProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [showBomForm, setShowBomForm] = useState(false);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  
  // BOM Form states
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedVendor, setSelectedVendor] = useState("");
  const [quantity, setQuantity] = useState("");
  const [uom, setUom] = useState("pcs");
  const [unitCost, setUnitCost] = useState("");

  // Markup states
  const [markupPercentage, setMarkupPercentage] = useState("");
  const [overheadCost, setOverheadCost] = useState("");
  const [laborCost, setLaborCost] = useState("");

  const calculateTotalCost = () => {
    const rawMaterialCost = rawMaterials.reduce((sum, rm) => sum + rm.totalCost, 0);
    const overhead = parseFloat(overheadCost) || 0;
    const labor = parseFloat(laborCost) || 0;
    return rawMaterialCost + overhead + labor;
  };

  const calculateSellingPrice = () => {
    const totalCost = calculateTotalCost();
    const markup = parseFloat(markupPercentage) || 0;
    return totalCost * (1 + markup / 100);
  };

  const addRawMaterial = () => {
    if (!selectedProduct || !quantity || !unitCost) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const newRawMaterial: RawMaterial = {
      id: Date.now().toString(),
      name: selectedProduct,
      vendor: selectedVendor || "Not specified",
      quantity: parseFloat(quantity),
      uom,
      unitCost: parseFloat(unitCost),
      totalCost: parseFloat(quantity) * parseFloat(unitCost),
    };

    setRawMaterials([...rawMaterials, newRawMaterial]);
    setShowBomForm(false);
    setSelectedProduct("");
    setSelectedVendor("");
    setQuantity("");
    setUnitCost("");
    
    toast({
      title: "Raw Material Added",
      description: "Raw material has been added to BOM",
    });
  };

  const removeRawMaterial = (id: string) => {
    setRawMaterials(rawMaterials.filter(rm => rm.id !== id));
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "bom", label: "Bill of Materials" },
    { id: "pricing", label: "Pricing & Markup" },
    { id: "inventory", label: "Inventory" },
    { id: "activity", label: "Activity & Notes" },
  ];

  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                {product.name}
              </div>
              <div className="text-sm font-normal text-muted-foreground mt-1">
                SKU: {product.sku}
              </div>
            </div>
            <div className="flex gap-2">
              <Badge>{product.type}</Badge>
              <Badge variant={product.status === "Active" ? "default" : "secondary"}>
                {product.status}
              </Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Product Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category:</span>
                    <span className="font-medium">{product.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type:</span>
                    <span className="font-medium">{product.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="font-medium">{product.status}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pricing</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Unit Cost:</span>
                    <span className="font-medium">₹{product.unitCost}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Unit Price:</span>
                    <span className="font-medium">₹{product.unitPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Margin:</span>
                    <span className="font-medium text-green-600">
                      {((product.unitPrice - product.unitCost) / product.unitCost * 100).toFixed(1)}%
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="bom" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Bill of Materials</h3>
              <Button onClick={() => setShowBomForm(!showBomForm)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Raw Material
              </Button>
            </div>

            {showBomForm && (
              <Card>
                <CardHeader>
                  <CardTitle>Add Raw Material</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Raw Material / Product*</Label>
                      <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cotton-fabric">Cotton Fabric 60s</SelectItem>
                          <SelectItem value="polyester-thread">Polyester Thread</SelectItem>
                          <SelectItem value="buttons">Buttons (Pack)</SelectItem>
                          <SelectItem value="zipper">Zipper 12"</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Vendor</Label>
                      <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select vendor" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vendor1">ABC Textiles Ltd</SelectItem>
                          <SelectItem value="vendor2">XYZ Suppliers</SelectItem>
                          <SelectItem value="vendor3">Global Fabrics Inc</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Quantity*</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>UoM*</Label>
                      <Select value={uom} onValueChange={setUom}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pcs">Pieces</SelectItem>
                          <SelectItem value="kg">Kilograms</SelectItem>
                          <SelectItem value="mtr">Meters</SelectItem>
                          <SelectItem value="ltr">Liters</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Unit Cost*</Label>
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={unitCost}
                        onChange={(e) => setUnitCost(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Total Cost</Label>
                      <Input
                        type="text"
                        value={quantity && unitCost ? (parseFloat(quantity) * parseFloat(unitCost)).toFixed(2) : "0.00"}
                        readOnly
                        className="bg-muted"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setShowBomForm(false)}>
                      Cancel
                    </Button>
                    <Button onClick={addRawMaterial}>Add to BOM</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {rawMaterials.length > 0 ? (
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {rawMaterials.map((rm) => (
                      <div key={rm.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium">{rm.name}</div>
                          <div className="text-sm text-muted-foreground">
                            Vendor: {rm.vendor} | {rm.quantity} {rm.uom} × ₹{rm.unitCost}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="font-semibold">₹{rm.totalCost.toFixed(2)}</div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeRawMaterial(rm.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator className="my-4" />

                  <div className="flex justify-between items-center font-semibold">
                    <span>Total Raw Material Cost:</span>
                    <span className="text-lg">₹{rawMaterials.reduce((sum, rm) => sum + rm.totalCost, 0).toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-6">
                  <p className="text-muted-foreground text-center py-8">
                    No raw materials added yet
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="pricing" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Cost Breakdown & Markup
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Overhead Cost (per unit)</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={overheadCost}
                      onChange={(e) => setOverheadCost(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Labor Cost (per unit)</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={laborCost}
                      onChange={(e) => setLaborCost(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2 col-span-2">
                    <Label>Markup Percentage (%)</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={markupPercentage}
                      onChange={(e) => setMarkupPercentage(e.target.value)}
                    />
                  </div>
                </div>

                <Separator />

                <div className="bg-muted p-4 rounded-lg space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Price Calculation
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Raw Materials:</span>
                      <span className="font-medium">₹{rawMaterials.reduce((sum, rm) => sum + rm.totalCost, 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Overhead Cost:</span>
                      <span className="font-medium">₹{(parseFloat(overheadCost) || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Labor Cost:</span>
                      <span className="font-medium">₹{(parseFloat(laborCost) || 0).toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold">
                      <span>Total Cost:</span>
                      <span>₹{calculateTotalCost().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Markup ({markupPercentage || 0}%):</span>
                      <span className="font-medium text-green-600">
                        +₹{(calculateTotalCost() * (parseFloat(markupPercentage) || 0) / 100).toFixed(2)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Selling Price:</span>
                      <span className="text-primary">₹{calculateSellingPrice().toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Button className="w-full">
                  Update Product Pricing
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Inventory Status</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center py-8">
                  Inventory tracking coming soon
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Activity & Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center py-8">
                  No activity recorded yet
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
