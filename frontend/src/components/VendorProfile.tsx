import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import {
  X,
  Plus,
  Edit,
  Trash2,
  Building2,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  FileText,
  Package,
  Link as LinkIcon,
  Upload,
  Download,
  Search,
  IndianRupee,
  User
} from "lucide-react";
import { Vendor } from '@/types/contacts';

interface VendorProfileProps {
  vendor: Vendor;
  onClose: () => void;
}

interface VendorCatalogueItem {
  id: string;
  vendor_id: string;
  product_id?: string;
  vendor_item_name?: string;
  category?: string;
  subcategory?: string;
  uom: string;
  secondary_uom?: string;
  secondary_factor?: number;
  base_price: number;
  transport_value?: number;
  transport_type?: 'value' | 'percent';
  other_charges?: number;
  discount_value?: number;
  discount_type?: 'value' | 'percent';
  gst_percent: number;
  currency: string;
  moq?: number;
  lead_time_days?: number;
  valid_from?: string;
  valid_to?: string;
  is_primary: boolean;
  pricing_mode?: 'cost_plus' | 'fixed' | 'price_list';
  markup_percent?: number;
  status: 'Active' | 'Inactive';
}

export const VendorProfile = ({ vendor, onClose }: VendorProfileProps) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [showCatalogueForm, setShowCatalogueForm] = useState(false);
  const [catalogueItems, setCatalogueItems] = useState<VendorCatalogueItem[]>([]);
  const [catalogueForm, setCatalogueForm] = useState<Partial<VendorCatalogueItem>>({
    currency: 'INR',
    gst_percent: 18,
    transport_type: 'value',
    discount_type: 'percent',
    is_primary: false,
    status: 'Active'
  });

  const handleSaveCatalogueItem = () => {
    if (!catalogueForm.vendor_item_name || !catalogueForm.base_price || !catalogueForm.uom) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const newItem: VendorCatalogueItem = {
      id: `CAT-${Date.now()}`,
      vendor_id: vendor.vendor_id,
      vendor_item_name: catalogueForm.vendor_item_name,
      category: catalogueForm.category,
      subcategory: catalogueForm.subcategory,
      uom: catalogueForm.uom!,
      secondary_uom: catalogueForm.secondary_uom,
      secondary_factor: catalogueForm.secondary_factor,
      base_price: catalogueForm.base_price!,
      transport_value: catalogueForm.transport_value,
      transport_type: catalogueForm.transport_type,
      other_charges: catalogueForm.other_charges,
      discount_value: catalogueForm.discount_value,
      discount_type: catalogueForm.discount_type,
      gst_percent: catalogueForm.gst_percent!,
      currency: catalogueForm.currency!,
      moq: catalogueForm.moq,
      lead_time_days: catalogueForm.lead_time_days,
      valid_from: catalogueForm.valid_from,
      valid_to: catalogueForm.valid_to,
      is_primary: catalogueForm.is_primary!,
      pricing_mode: catalogueForm.pricing_mode,
      markup_percent: catalogueForm.markup_percent,
      status: catalogueForm.status!
    };

    setCatalogueItems([...catalogueItems, newItem]);
    setShowCatalogueForm(false);
    setCatalogueForm({
      currency: 'INR',
      gst_percent: 18,
      transport_type: 'value',
      discount_type: 'percent',
      is_primary: false,
      status: 'Active'
    });
    toast({
      title: "Success",
      description: "Catalogue item added successfully"
    });
  };

  const calculateLandedCost = (item: Partial<VendorCatalogueItem>) => {
    if (!item.base_price) return { preTax: "0.00", postTax: "0.00" };
    
    let gross = item.base_price;
    
    // Add transport
    if (item.transport_value) {
      if (item.transport_type === 'percent') {
        gross += (item.base_price * item.transport_value) / 100;
      } else {
        gross += item.transport_value;
      }
    }
    
    // Add other charges
    if (item.other_charges) {
      gross += item.other_charges;
    }
    
    // Apply discount
    let discounted = gross;
    if (item.discount_value) {
      if (item.discount_type === 'percent') {
        discounted = gross * (1 - item.discount_value / 100);
      } else {
        discounted = gross - item.discount_value;
      }
    }
    
    const preTax = discounted;
    const gst = (item.gst_percent || 0) * preTax / 100;
    const postTax = preTax + gst;
    
    return { preTax: preTax.toFixed(2), postTax: postTax.toFixed(2) };
  };

  // Format balance display
  const formatBalance = () => {
    const amount = vendor.opening_balance || 0;
    const type = vendor.opening_balance_type || 'To Pay';
    if (amount === 0) return null;
    return { amount, type };
  };

  const balanceInfo = formatBalance();

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl">{vendor.vendor_name}</DialogTitle>
            <div className="flex items-center gap-2">
              <Badge variant={
                vendor.status === 'Active' ? 'default' : 
                vendor.status === 'Inactive' ? 'secondary' : 'destructive'
              }>
                {vendor.status}
              </Badge>
              {balanceInfo && (
                <Badge variant={balanceInfo.type === 'To Pay' ? 'destructive' : 'default'} className="flex items-center gap-1">
                  <IndianRupee className="h-3 w-3" />
                  {balanceInfo.amount.toLocaleString('en-IN')} {balanceInfo.type}
                </Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="pricing">Pricing & Catalogue</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="activity">Activity & Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Vendor ID:</span>
                    <span>{vendor.vendor_id}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{vendor.vendor_type}</Badge>
                  </div>
                  {vendor.contact_person && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Contact Person:</span>
                      <span>{vendor.contact_person}</span>
                    </div>
                  )}
                  {vendor.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{vendor.email}</span>
                    </div>
                  )}
                  {vendor.phone_number && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{vendor.phone_number}</span>
                    </div>
                  )}
                  {vendor.address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                      <span>{vendor.address}</span>
                    </div>
                  )}
                  {vendor.internal_poc && (
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Internal POC:</span>
                      <span>{vendor.internal_poc}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Payment Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Payment Mode:</span>
                    <span className="ml-2">{vendor.preferred_payment_mode}</span>
                  </div>
                  {vendor.preferred_payment_mode === 'UPI' && vendor.upi_id && (
                    <div>
                      <span className="font-medium">UPI ID:</span>
                      <span className="ml-2">{vendor.upi_id}</span>
                    </div>
                  )}
                  <div>
                    <span className="font-medium">Payment Terms:</span>
                    <span className="ml-2">{vendor.payment_terms}</span>
                  </div>
                  {vendor.bank_account_number && (
                    <div>
                      <span className="font-medium">Bank Account:</span>
                      <span className="ml-2">******{vendor.bank_account_number.slice(-4)}</span>
                    </div>
                  )}
                  {vendor.bank_ifsc && (
                    <div>
                      <span className="font-medium">IFSC:</span>
                      <span className="ml-2">{vendor.bank_ifsc}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Tax Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">GST Type:</span>
                    <span className="ml-2">{vendor.gst_type}</span>
                  </div>
                  {vendor.gstin && (
                    <div>
                      <span className="font-medium">GSTIN:</span>
                      <span className="ml-2">{vendor.gstin}</span>
                    </div>
                  )}
                  {vendor.pan_number && (
                    <div>
                      <span className="font-medium">PAN:</span>
                      <span className="ml-2">{vendor.pan_number}</span>
                    </div>
                  )}
                  {vendor.state && (
                    <div>
                      <span className="font-medium">State:</span>
                      <span className="ml-2">{vendor.state}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Balance Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Opening Balance:</span>
                    <span className="ml-2">₹{(vendor.opening_balance || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div>
                    <span className="font-medium">Balance Type:</span>
                    <span className="ml-2">{vendor.opening_balance_type || 'To Pay'}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex gap-2">
              <Button onClick={() => setActiveTab("pricing")}>
                <Plus className="h-4 w-4 mr-2" />
                Add Catalogue Item
              </Button>
              <Button variant="outline">
                <LinkIcon className="h-4 w-4 mr-2" />
                Link to Existing Product
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="pricing" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Vendor Catalogue</h3>
              <div className="flex gap-2">
                <Button onClick={() => setShowCatalogueForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Catalogue Item
                </Button>
                <Button variant="outline" size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Import CSV
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>

            {catalogueItems.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No catalogue items yet</p>
                  <Button onClick={() => setShowCatalogueForm(true)} className="mt-4">
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Item
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>UoM</TableHead>
                        <TableHead>Base Price</TableHead>
                        <TableHead>Pre-Tax Landed</TableHead>
                        <TableHead>Post-Tax Landed</TableHead>
                        <TableHead>MOQ</TableHead>
                        <TableHead>Lead Time</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {catalogueItems.map((item) => {
                        const costs = calculateLandedCost(item);
                        return (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{item.vendor_item_name}</div>
                                {item.category && (
                                  <div className="text-xs text-muted-foreground">{item.category}</div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{item.uom}</TableCell>
                            <TableCell>₹{item.base_price.toFixed(2)}</TableCell>
                            <TableCell>₹{costs.preTax}</TableCell>
                            <TableCell>₹{costs.postTax}</TableCell>
                            <TableCell>{item.moq || '—'}</TableCell>
                            <TableCell>{item.lead_time_days ? `${item.lead_time_days}d` : '—'}</TableCell>
                            <TableCell>
                              <Badge variant={item.status === 'Active' ? 'default' : 'secondary'}>
                                {item.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="sm">
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Documents management coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Activity log coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Add Catalogue Item Form */}
        <Sheet open={showCatalogueForm} onOpenChange={setShowCatalogueForm}>
          <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Add Catalogue Item</SheetTitle>
            </SheetHeader>
            <div className="space-y-6 mt-6">
              {/* Item Identification */}
              <div>
                <h3 className="text-lg font-medium mb-4">Item Identification</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="item_name">Item Name *</Label>
                    <Input
                      id="item_name"
                      value={catalogueForm.vendor_item_name || ''}
                      onChange={(e) => setCatalogueForm(prev => ({ ...prev, vendor_item_name: e.target.value }))}
                      placeholder="e.g., Cotton Fabric 60s"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Input
                        id="category"
                        value={catalogueForm.category || ''}
                        onChange={(e) => setCatalogueForm(prev => ({ ...prev, category: e.target.value }))}
                        placeholder="Enter category"
                      />
                    </div>
                    <div>
                      <Label htmlFor="subcategory">Subcategory</Label>
                      <Input
                        id="subcategory"
                        value={catalogueForm.subcategory || ''}
                        onChange={(e) => setCatalogueForm(prev => ({ ...prev, subcategory: e.target.value }))}
                        placeholder="Enter subcategory"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="uom">Unit of Measure *</Label>
                      <Select
                        value={catalogueForm.uom || ''}
                        onValueChange={(value) => setCatalogueForm(prev => ({ ...prev, uom: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select UoM" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Piece">Piece</SelectItem>
                          <SelectItem value="Kg">Kilogram</SelectItem>
                          <SelectItem value="Meter">Meter</SelectItem>
                          <SelectItem value="Liter">Liter</SelectItem>
                          <SelectItem value="Box">Box</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Commercials */}
              <div>
                <h3 className="text-lg font-medium mb-4">Commercials</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="base_price">Base Price * (per unit)</Label>
                    <Input
                      id="base_price"
                      type="number"
                      value={catalogueForm.base_price || ''}
                      onChange={(e) => setCatalogueForm(prev => ({ ...prev, base_price: Number(e.target.value) }))}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="transport">Transport/Freight</Label>
                      <Input
                        id="transport"
                        type="number"
                        value={catalogueForm.transport_value || ''}
                        onChange={(e) => setCatalogueForm(prev => ({ ...prev, transport_value: Number(e.target.value) }))}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <Label htmlFor="transport_type">Type</Label>
                      <Select
                        value={catalogueForm.transport_type || 'value'}
                        onValueChange={(value: 'value' | 'percent') => setCatalogueForm(prev => ({ ...prev, transport_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="value">₹ Value</SelectItem>
                          <SelectItem value="percent">% Percent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="other_charges">Other Charges</Label>
                    <Input
                      id="other_charges"
                      type="number"
                      value={catalogueForm.other_charges || ''}
                      onChange={(e) => setCatalogueForm(prev => ({ ...prev, other_charges: Number(e.target.value) }))}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="discount">Discount</Label>
                      <Input
                        id="discount"
                        type="number"
                        value={catalogueForm.discount_value || ''}
                        onChange={(e) => setCatalogueForm(prev => ({ ...prev, discount_value: Number(e.target.value) }))}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <Label htmlFor="discount_type">Type</Label>
                      <Select
                        value={catalogueForm.discount_type || 'percent'}
                        onValueChange={(value: 'value' | 'percent') => setCatalogueForm(prev => ({ ...prev, discount_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="value">₹ Value</SelectItem>
                          <SelectItem value="percent">% Percent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="gst">GST % *</Label>
                    <Select
                      value={catalogueForm.gst_percent?.toString() || '18'}
                      onValueChange={(value) => setCatalogueForm(prev => ({ ...prev, gst_percent: Number(value) }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">0%</SelectItem>
                        <SelectItem value="5">5%</SelectItem>
                        <SelectItem value="12">12%</SelectItem>
                        <SelectItem value="18">18%</SelectItem>
                        <SelectItem value="28">28%</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Supply Terms */}
              <div>
                <h3 className="text-lg font-medium mb-4">Supply Terms</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="moq">MOQ (Minimum Order Quantity)</Label>
                    <Input
                      id="moq"
                      type="number"
                      value={catalogueForm.moq || ''}
                      onChange={(e) => setCatalogueForm(prev => ({ ...prev, moq: Number(e.target.value) }))}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lead_time">Lead Time (Days)</Label>
                    <Input
                      id="lead_time"
                      type="number"
                      value={catalogueForm.lead_time_days || ''}
                      onChange={(e) => setCatalogueForm(prev => ({ ...prev, lead_time_days: Number(e.target.value) }))}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              {/* Final Price Calculation */}
              {catalogueForm.base_price && (
                <div className="bg-muted p-4 rounded-lg space-y-3">
                  <h4 className="font-semibold text-sm">Price Calculation Breakdown</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Base Price:</span>
                      <span className="font-medium">₹{catalogueForm.base_price.toFixed(2)}</span>
                    </div>
                    {catalogueForm.transport_value && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Transport/Freight:</span>
                        <span className="font-medium">
                          {catalogueForm.transport_type === 'percent' 
                            ? `+₹${((catalogueForm.base_price * (catalogueForm.transport_value / 100))).toFixed(2)}`
                            : `+₹${catalogueForm.transport_value.toFixed(2)}`}
                        </span>
                      </div>
                    )}
                    {catalogueForm.other_charges && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Other Charges:</span>
                        <span className="font-medium">+₹{catalogueForm.other_charges.toFixed(2)}</span>
                      </div>
                    )}
                    {catalogueForm.discount_value && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Discount:</span>
                        <span className="font-medium text-green-600">
                          {catalogueForm.discount_type === 'percent'
                            ? `-${catalogueForm.discount_value}%`
                            : `-₹${catalogueForm.discount_value.toFixed(2)}`}
                        </span>
                      </div>
                    )}
                    <div className="border-t pt-2 flex justify-between font-medium">
                      <span>Pre-Tax Landed:</span>
                      <span>₹{calculateLandedCost(catalogueForm).preTax}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">GST ({catalogueForm.gst_percent || 0}%):</span>
                      <span className="font-medium">
                        +₹{((parseFloat(calculateLandedCost(catalogueForm).preTax) * ((catalogueForm.gst_percent || 0) / 100))).toFixed(2)}
                      </span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-bold text-lg">
                      <span>Final Price (Post-Tax):</span>
                      <span className="text-primary">₹{calculateLandedCost(catalogueForm).postTax}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowCatalogueForm(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveCatalogueItem}>
                  Save Catalogue Item
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </DialogContent>
    </Dialog>
  );
};
