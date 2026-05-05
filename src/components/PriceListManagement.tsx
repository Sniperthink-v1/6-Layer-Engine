import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, DollarSign } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Product {
  id: string;
  product_id: string;
  name: string;
  unit_price: number;
}

interface PriceList {
  id: string;
  name: string;
  currency: string;
  is_default: boolean;
  created_at: string;
}

interface PriceListItem {
  id: string;
  price_list_id: string;
  product_id: string;
  selling_price: number;
  product?: Product;
}

export function PriceListManagement() {
  const [priceLists, setPriceLists] = useState<PriceList[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedPriceList, setSelectedPriceList] = useState<PriceList | null>(null);
  const [priceListItems, setPriceListItems] = useState<PriceListItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [newPriceListName, setNewPriceListName] = useState("");
  const [newPriceListCurrency, setNewPriceListCurrency] = useState("INR");
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    loadPriceLists();
    loadProducts();
  }, []);

  const loadPriceLists = async () => {
    try {
      const { data, error } = await supabase
        .from('price_lists')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setPriceLists(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading price lists",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, product_id, name, unit_price')
        .order('name');
      if (error) throw error;
      setProducts(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading products",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const loadPriceListItems = async (priceListId: string) => {
    try {
      const { data, error } = await supabase
        .from('price_list_items')
        .select(`
          *,
          product:products(id, product_id, name, unit_price)
        `)
        .eq('price_list_id', priceListId);
      if (error) throw error;
      setPriceListItems(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading price list items",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const createPriceList = async () => {
    if (!newPriceListName.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a price list name",
        variant: "destructive"
      });
      return;
    }

    try {
      const userId = '2bf9c047-18af-44d8-84f9-746310128457';

      const { data, error } = await supabase
        .from('price_lists')
        .insert({
          name: newPriceListName,
          currency: newPriceListCurrency,
          is_default: isDefault,
          user_id: userId
        })
        .select()
        .single();

      if (error) throw error;

      // Create price list items for all products with their current unit_price
      const items = products.map(product => ({
        price_list_id: data.id,
        product_id: product.id,
        selling_price: product.unit_price || 0
      }));

      if (items.length > 0) {
        const { error: itemsError } = await supabase
          .from('price_list_items')
          .insert(items);
        if (itemsError) throw itemsError;
      }

      toast({
        title: "Price List Created",
        description: "Price list has been created successfully with all products"
      });

      loadPriceLists();
      setShowCreateDialog(false);
      setNewPriceListName("");
      setNewPriceListCurrency("INR");
      setIsDefault(false);
    } catch (error: any) {
      toast({
        title: "Error creating price list",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const updatePriceListItem = async (itemId: string, newPrice: number) => {
    try {
      const { error } = await supabase
        .from('price_list_items')
        .update({ selling_price: newPrice })
        .eq('id', itemId);

      if (error) throw error;

      toast({
        title: "Price Updated",
        description: "Product price has been updated"
      });

      if (selectedPriceList) {
        loadPriceListItems(selectedPriceList.id);
      }
    } catch (error: any) {
      toast({
        title: "Error updating price",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const setDefaultPriceList = async (priceListId: string) => {
    try {
      const { error } = await supabase
        .from('price_lists')
        .update({ is_default: true })
        .eq('id', priceListId);

      if (error) throw error;

      toast({
        title: "Default Price List Set",
        description: "This price list will be used in invoices by default"
      });

      loadPriceLists();
    } catch (error: any) {
      toast({
        title: "Error setting default",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const deletePriceList = async (priceListId: string) => {
    if (!confirm("Are you sure you want to delete this price list?")) return;

    try {
      const { error } = await supabase
        .from('price_lists')
        .delete()
        .eq('id', priceListId);

      if (error) throw error;

      toast({
        title: "Price List Deleted",
        description: "Price list has been deleted successfully"
      });

      loadPriceLists();
      if (selectedPriceList?.id === priceListId) {
        setSelectedPriceList(null);
        setPriceListItems([]);
      }
    } catch (error: any) {
      toast({
        title: "Error deleting price list",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const openEditDialog = (priceList: PriceList) => {
    setSelectedPriceList(priceList);
    loadPriceListItems(priceList.id);
    setShowEditDialog(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Price Lists</h2>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Price List
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {priceLists.map((priceList) => (
          <Card key={priceList.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {priceList.name}
                    {priceList.is_default && (
                      <Badge variant="default">Default</Badge>
                    )}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {priceList.currency}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditDialog(priceList)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deletePriceList(priceList.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {!priceList.is_default && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDefaultPriceList(priceList.id)}
                >
                  Set as Default
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Price List Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Price List</DialogTitle>
            <DialogDescription>
              Create a new price list with all products. You can adjust individual prices after creation.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="priceListName">Price List Name *</Label>
              <Input
                id="priceListName"
                placeholder="e.g., Retail Pricing, Wholesale Pricing"
                value={newPriceListName}
                onChange={(e) => setNewPriceListName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select value={newPriceListCurrency} onValueChange={setNewPriceListCurrency}>
                <SelectTrigger id="currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INR">INR (₹)</SelectItem>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="isDefault"
                checked={isDefault}
                onCheckedChange={setIsDefault}
              />
              <Label htmlFor="isDefault">Set as default price list</Label>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={createPriceList}>Create Price List</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Price List Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Edit Price List: {selectedPriceList?.name}
            </DialogTitle>
            <DialogDescription>
              Adjust selling prices for each product in this price list
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Base Price</TableHead>
                  <TableHead>Selling Price</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {priceListItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.product?.product_id}</TableCell>
                    <TableCell>{item.product?.name}</TableCell>
                    <TableCell>
                      {selectedPriceList?.currency} {item.product?.unit_price?.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        defaultValue={item.selling_price}
                        className="w-32"
                        onBlur={(e) => {
                          const newPrice = parseFloat(e.target.value);
                          if (!isNaN(newPrice) && newPrice !== item.selling_price) {
                            updatePriceListItem(item.id, newPrice);
                          }
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (item.product?.unit_price) {
                            updatePriceListItem(item.id, item.product.unit_price);
                          }
                        }}
                      >
                        Reset to Base
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
