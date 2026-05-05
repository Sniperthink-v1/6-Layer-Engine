import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  X, 
  ArrowLeft, 
  Download,
  Trash2,
  Edit,
  Check,
  TrendingUp,
  TrendingDown,
  Save,
  Eye,
  FileText
} from "lucide-react";

interface PriceSimulationsProps {
  products?: Array<{
    id?: string;
    sku: string;
    name: string;
    category: string;
    unitCost: number;
    unitPrice: number;
  }>;
}

interface RawMaterialLine {
  id: string;
  rawMaterialId: string;
  rawMaterialName: string;
  vendorId?: string;
  vendorName?: string;
  noVendor?: boolean;
  qty: number;
  rate: number;
  discount: { value: number; type: '₹' | '%' };
  gst: number;
}

interface CostComponent {
  id: string;
  name: string;
  value: number;
  type: '₹' | '%';
  discount?: { value: number; type: '₹' | '%' };
  gstEnabled?: boolean;
  gst?: number;
}

interface PriceComponent {
  id: string;
  name: string;
  value: number;
  type: '₹' | '%';
}

interface PriceCard {
  basePrice: number;
  components: PriceComponent[];
  markup?: number;
  discount: { value: number; type: '₹' | '%' };
  gst: number;
}

interface SimulationDraft {
  id: string;
  name: string;
  productId: string;
  productName: string;
  productSku: string;
  scope: string;
  totalCost: number;
  retailPrice: number;
  wholesalePrice: number;
  marginPercent: number;
  createdAt: Date;
  rawMaterials: RawMaterialLine[];
  costComponents: CostComponent[];
  overallCostDiscount: { value: number; type: '₹' | '%' };
  overallCostGST: { enabled: boolean; value: number };
  retailPriceCard: PriceCard;
  wholesalePriceCard: PriceCard;
  status?: string;
}

export const PriceSimulations = ({ products: initialProducts = [] }: PriceSimulationsProps) => {
  const { toast } = useToast();
  const [view, setView] = useState<'list' | 'workspace'>('list');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [simulationName, setSimulationName] = useState<string>('');
  const [scope, setScope] = useState<'Retail' | 'Wholesale' | 'Both'>('Both');
  const [showProductPicker, setShowProductPicker] = useState<boolean>(false);
  const [savedDrafts, setSavedDrafts] = useState<SimulationDraft[]>([]);
  const [currentDraftId, setCurrentDraftId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Array<any>>(initialProducts);
  const [isNewProduct, setIsNewProduct] = useState<boolean>(false);
  const [newProductName, setNewProductName] = useState<string>('');
  const [newProductSku, setNewProductSku] = useState<string>('');
  
  // Load products and simulations from database
  useEffect(() => {
    loadProducts();
    loadSimulations();
  }, []);

  const loadProducts = async () => {
    try {
      const userId = '2bf9c047-18af-44d8-84f9-746310128457';

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const mappedProducts = data.map(p => ({
          id: p.id,
          sku: p.product_id,
          name: p.name,
          category: p.category || 'Uncategorized',
          unitCost: parseFloat(p.unit_cost?.toString() || '0'),
          unitPrice: parseFloat(p.unit_price?.toString() || '0'),
          rawMaterials: p.raw_materials || [],
          costComponents: p.cost_components || [],
          wholesalePrice: p.wholesale_price ? parseFloat(p.wholesale_price.toString()) : null
        }));
        setProducts(mappedProducts);
      }
    } catch (error: any) {
      console.error("Error loading products:", error);
    }
  };

  const loadSimulations = async () => {
    try {
      const userId = '2bf9c047-18af-44d8-84f9-746310128457';

      const { data, error } = await supabase
        .from('price_simulations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const drafts: SimulationDraft[] = data.map(sim => ({
          id: sim.id,
          name: sim.simulation_name,
          productId: sim.id,
          productName: sim.product_name,
          productSku: sim.product_sku,
          scope: sim.scope,
          totalCost: parseFloat(sim.total_cost?.toString() || '0'),
          retailPrice: parseFloat(sim.retail_price?.toString() || '0'),
          wholesalePrice: parseFloat(sim.wholesale_price?.toString() || '0'),
          marginPercent: parseFloat(sim.margin_percent?.toString() || '0'),
          createdAt: new Date(sim.created_at),
          rawMaterials: (sim.raw_materials as any) || [],
          costComponents: (sim.cost_components as any) || [],
          overallCostDiscount: (sim.cost_discount as any) || { value: 0, type: '₹' },
          overallCostGST: { 
            enabled: sim.cost_overall_gst_enabled || false, 
            value: parseFloat(sim.cost_overall_gst?.toString() || '0')
          },
          retailPriceCard: {
            basePrice: parseFloat(sim.retail_base_price?.toString() || '0'),
            components: (sim.retail_components as any) || [],
            markup: sim.retail_markup ? parseFloat(sim.retail_markup.toString()) : undefined,
            discount: (sim.retail_discount as any) || { value: 0, type: '₹' },
            gst: parseFloat(sim.retail_gst?.toString() || '18')
          },
          wholesalePriceCard: {
            basePrice: parseFloat(sim.wholesale_base_price?.toString() || '0'),
            components: (sim.wholesale_components as any) || [],
            markup: sim.wholesale_markup ? parseFloat(sim.wholesale_markup.toString()) : undefined,
            discount: (sim.wholesale_discount as any) || { value: 0, type: '₹' },
            gst: parseFloat(sim.wholesale_gst?.toString() || '18')
          },
          status: sim.status
        }));
        setSavedDrafts(drafts);
      }
    } catch (error: any) {
      toast({
        title: "Error loading simulations",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Active form tracking
  const [activeRMForm, setActiveRMForm] = useState<string | null>(null);
  const [activeCostForm, setActiveCostForm] = useState<string | null>(null);
  const [activeRetailForm, setActiveRetailForm] = useState<string | null>(null);
  const [activeWholesaleForm, setActiveWholesaleForm] = useState<string | null>(null);
  
  // Cost state
  const [rawMaterials, setRawMaterials] = useState<RawMaterialLine[]>([]);
  const [costComponents, setCostComponents] = useState<CostComponent[]>([]);
  const [overallCostDiscount, setOverallCostDiscount] = useState<{ value: number; type: '₹' | '%' }>({ value: 0, type: '₹' });
  const [overallCostGST, setOverallCostGST] = useState<{ enabled: boolean; value: number }>({ enabled: false, value: 0 });
  
  // Price state
  const [retailPrice, setRetailPrice] = useState<PriceCard>({
    basePrice: 0,
    components: [],
    discount: { value: 0, type: '₹' },
    gst: 18
  });
  
  const [wholesalePrice, setWholesalePrice] = useState<PriceCard>({
    basePrice: 0,
    components: [],
    discount: { value: 0, type: '₹' },
    gst: 18
  });
  
  // Temp form data
  const [tempRM, setTempRM] = useState<Partial<RawMaterialLine>>({});
  const [tempCost, setTempCost] = useState<Partial<CostComponent>>({});
  const [tempRetailComp, setTempRetailComp] = useState<Partial<PriceComponent>>({});
  const [tempWholesaleComp, setTempWholesaleComp] = useState<Partial<PriceComponent>>({});
  
  const selectedProduct = products.find(p => p.id === selectedProductId);
  
  // Calculate raw material line values
  const calculateRMLine = (rm: RawMaterialLine) => {
    const baseAmount = rm.qty * rm.rate;
    let discountAmount = 0;
    if (rm.discount && rm.discount.value > 0) {
      discountAmount = rm.discount.type === '₹' 
        ? rm.discount.value 
        : (baseAmount * rm.discount.value / 100);
    }
    const preTax = baseAmount - discountAmount;
    const tax = preTax * ((rm.gst || 0) / 100);
    const postTax = preTax + tax;
    return { preTax, tax, postTax };
  };
  
  // Calculate cost component line
  const calculateCostComponent = (comp: CostComponent, rmPreTax: number) => {
    let baseAmount = comp.type === '₹' 
      ? comp.value 
      : (rmPreTax * comp.value / 100);
    
    let discountAmount = 0;
    if (comp.discount && comp.discount.value > 0) {
      discountAmount = comp.discount.type === '₹'
        ? comp.discount.value
        : (baseAmount * comp.discount.value / 100);
    }
    
    const preTax = baseAmount - discountAmount;
    const tax = (comp.gstEnabled && comp.gst) ? (preTax * comp.gst / 100) : 0;
    const postTax = preTax + tax;
    return { preTax, tax, postTax };
  };
  
  // Calculate overall cost totals
  const calculateCostTotals = () => {
    // RM subtotals (pre-tax and tax)
    const rmPreTax = rawMaterials.reduce((sum, rm) => {
      const calc = calculateRMLine(rm);
      return sum + calc.preTax;
    }, 0);
    
    const rmTax = rawMaterials.reduce((sum, rm) => {
      const calc = calculateRMLine(rm);
      return sum + calc.tax;
    }, 0);
    
    // Component subtotals (pre-tax and tax)
    const compPreTax = costComponents.reduce((sum, comp) => {
      const calc = calculateCostComponent(comp, rmPreTax);
      return sum + calc.preTax;
    }, 0);
    
    const compTax = costComponents.reduce((sum, comp) => {
      const calc = calculateCostComponent(comp, rmPreTax);
      return sum + calc.tax;
    }, 0);
    
    // Total line-item taxes (from RM + components)
    const lineItemTax = rmTax + compTax;
    
    // Total before discount
    const totalBeforeDiscount = rmPreTax + compPreTax;
    
    // Overall discount
    const overallDiscountAmount = overallCostDiscount.type === '₹'
      ? overallCostDiscount.value
      : (totalBeforeDiscount * overallCostDiscount.value / 100);
    
    // Pre-tax landed cost
    const preTaxLanded = totalBeforeDiscount - overallDiscountAmount;
    
    // Overall tax (if enabled) - applied on pre-tax landed cost
    const overallTax = overallCostGST.enabled 
      ? (preTaxLanded * overallCostGST.value / 100) 
      : 0;
    
    // Post-tax cost includes both line-item taxes AND overall tax
    const postTaxCost = preTaxLanded + lineItemTax + overallTax;
    
    const originalCost = selectedProduct?.unitCost || 0;
    const costDelta = preTaxLanded - originalCost;
    const costDeltaPercent = originalCost > 0 ? (costDelta / originalCost * 100) : 0;
    
    return {
      rmPreTax,
      rmTax,
      compPreTax,
      compTax,
      lineItemTax,
      totalBeforeDiscount,
      overallDiscountAmount,
      preTaxLanded,
      overallTax,
      postTaxCost,
      originalCost,
      costDelta,
      costDeltaPercent
    };
  };
  
  // Calculate price card with complete breakdown
  const calculatePriceCard = (card: PriceCard, costPreTax: number) => {
    const basePrice = card.basePrice;
    
    // Calculate components total
    let componentsTotal = 0;
    card.components.forEach(comp => {
      if (comp.type === '₹') {
        componentsTotal += comp.value;
      } else {
        componentsTotal += (basePrice * comp.value / 100);
      }
    });
    
    const priceBeforeMarkup = basePrice + componentsTotal;
    
    // Apply markup if specified
    const markupAmount = card.markup ? (priceBeforeMarkup * card.markup / 100) : 0;
    const priceAfterMarkup = priceBeforeMarkup + markupAmount;
    
    const priceBeforeDiscount = priceAfterMarkup;
    
    // Apply discount
    let discountAmount = 0;
    if (card.discount.value > 0) {
      discountAmount = card.discount.type === '₹'
        ? card.discount.value
        : (priceBeforeDiscount * card.discount.value / 100);
    }
    
    const priceAfterDiscount = priceBeforeDiscount - discountAmount;
    const tax = priceAfterDiscount * (card.gst / 100);
    const grossPrice = priceAfterDiscount + tax;
    
    return {
      basePrice,
      componentsTotal,
      priceBeforeMarkup,
      markupAmount,
      priceBeforeDiscount,
      discountAmount,
      preTax: priceAfterDiscount,
      tax,
      grossPrice
    };
  };
  
  // Calculate margins
  const calculateMarginKPIs = () => {
    const costTotals = calculateCostTotals();
    const results: any = {};
    
    if (scope === 'Retail' || scope === 'Both') {
      const retailCalc = calculatePriceCard(retailPrice, costTotals.preTaxLanded);
      const margin = retailCalc.preTax - costTotals.preTaxLanded;
      const marginPercent = retailCalc.preTax > 0 ? (margin / retailCalc.preTax * 100) : 0;
      const originalPrice = selectedProduct?.unitPrice || 0;
      const priceDelta = retailCalc.preTax - originalPrice;
      const originalMarginPercent = originalPrice > 0 && costTotals.originalCost > 0
        ? ((originalPrice - costTotals.originalCost) / originalPrice * 100)
        : 0;
      const marginDelta = marginPercent - originalMarginPercent;
      
      results.retail = {
        margin,
        marginPercent,
        priceDelta,
        marginDelta,
        price: retailCalc.preTax,
        originalPrice
      };
    }
    
    if (scope === 'Wholesale' || scope === 'Both') {
      const wholesaleCalc = calculatePriceCard(wholesalePrice, costTotals.preTaxLanded);
      const margin = wholesaleCalc.preTax - costTotals.preTaxLanded;
      const marginPercent = wholesaleCalc.preTax > 0 ? (margin / wholesaleCalc.preTax * 100) : 0;
      const originalPrice = selectedProduct ? (selectedProduct.unitPrice * 0.85) : 0;
      const priceDelta = wholesaleCalc.preTax - originalPrice;
      const originalMarginPercent = originalPrice > 0 && costTotals.originalCost > 0
        ? ((originalPrice - costTotals.originalCost) / originalPrice * 100)
        : 0;
      const marginDelta = marginPercent - originalMarginPercent;
      
      results.wholesale = {
        margin,
        marginPercent,
        priceDelta,
        marginDelta,
        price: wholesaleCalc.preTax,
        originalPrice
      };
    }
    
    return results;
  };
  
  // Handlers
  const handleAddRM = () => {
    const id = `rm-${Date.now()}`;
    setActiveRMForm(id);
    setTempRM({
      id,
      rawMaterialId: '',
      rawMaterialName: '',
      noVendor: true,
      qty: 1,
      rate: 0,
      discount: { value: 0, type: '₹' },
      gst: 18
    });
  };
  
  const handleConfirmRM = () => {
    if (!tempRM.rawMaterialName || !tempRM.qty || tempRM.qty <= 0 || tempRM.rate === undefined || tempRM.rate < 0) {
      return; // Validation failed
    }
    
    if (activeRMForm && activeRMForm.startsWith('rm-')) {
      const existingIndex = rawMaterials.findIndex(rm => rm.id === activeRMForm);
      if (existingIndex >= 0) {
        // Update existing
        const updated = [...rawMaterials];
        updated[existingIndex] = tempRM as RawMaterialLine;
        setRawMaterials(updated);
      } else {
        // Add new
        setRawMaterials([...rawMaterials, tempRM as RawMaterialLine]);
      }
    }
    
    setActiveRMForm(null);
    setTempRM({});
  };
  
  const handleEditRM = (rm: RawMaterialLine) => {
    setActiveRMForm(rm.id);
    setTempRM({ ...rm });
  };
  
  const handleDeleteRM = (id: string) => {
    setRawMaterials(rawMaterials.filter(rm => rm.id !== id));
  };
  
  const handleAddCost = () => {
    const id = `cost-${Date.now()}`;
    setActiveCostForm(id);
    setTempCost({
      id,
      name: '',
      value: 0,
      type: '₹',
      discount: { value: 0, type: '₹' },
      gst: 0
    });
  };
  
  const handleConfirmCost = () => {
    if (!tempCost.name || tempCost.value === undefined || tempCost.value < 0) {
      return;
    }
    
    if (activeCostForm && activeCostForm.startsWith('cost-')) {
      const existingIndex = costComponents.findIndex(c => c.id === activeCostForm);
      if (existingIndex >= 0) {
        const updated = [...costComponents];
        updated[existingIndex] = tempCost as CostComponent;
        setCostComponents(updated);
      } else {
        setCostComponents([...costComponents, tempCost as CostComponent]);
      }
    }
    
    setActiveCostForm(null);
    setTempCost({});
  };
  
  const handleEditCost = (comp: CostComponent) => {
    setActiveCostForm(comp.id);
    setTempCost({ ...comp });
  };
  
  const handleDeleteCost = (id: string) => {
    setCostComponents(costComponents.filter(c => c.id !== id));
  };
  
  const handleAddRetailComp = () => {
    const id = `retailcomp-${Date.now()}`;
    setActiveRetailForm(id);
    setTempRetailComp({
      id,
      name: '',
      value: 0,
      type: '₹'
    });
  };
  
  const handleConfirmRetailComp = () => {
    if (!tempRetailComp.name || tempRetailComp.value === undefined || tempRetailComp.value < 0) {
      return;
    }
    
    if (activeRetailForm && activeRetailForm.startsWith('retailcomp-')) {
      const existingIndex = retailPrice.components.findIndex(c => c.id === activeRetailForm);
      if (existingIndex >= 0) {
        const updated = [...retailPrice.components];
        updated[existingIndex] = tempRetailComp as PriceComponent;
        setRetailPrice({ ...retailPrice, components: updated });
      } else {
        setRetailPrice({ ...retailPrice, components: [...retailPrice.components, tempRetailComp as PriceComponent] });
      }
    }
    
    setActiveRetailForm(null);
    setTempRetailComp({});
  };
  
  const handleEditRetailComp = (comp: PriceComponent) => {
    setActiveRetailForm(comp.id);
    setTempRetailComp({ ...comp });
  };
  
  const handleDeleteRetailComp = (id: string) => {
    setRetailPrice({
      ...retailPrice,
      components: retailPrice.components.filter(c => c.id !== id)
    });
  };
  
  const handleAddWholesaleComp = () => {
    const id = `wholesale-${Date.now()}`;
    setActiveWholesaleForm(id);
    setTempWholesaleComp({
      id,
      name: '',
      value: 0,
      type: '₹'
    });
  };
  
  const handleConfirmWholesaleComp = () => {
    if (!tempWholesaleComp.name || tempWholesaleComp.value === undefined || tempWholesaleComp.value < 0) {
      return;
    }
    
    if (activeWholesaleForm && activeWholesaleForm.startsWith('wholesale-')) {
      const existingIndex = wholesalePrice.components.findIndex(c => c.id === activeWholesaleForm);
      if (existingIndex >= 0) {
        const updated = [...wholesalePrice.components];
        updated[existingIndex] = tempWholesaleComp as PriceComponent;
        setWholesalePrice({ ...wholesalePrice, components: updated });
      } else {
        setWholesalePrice({ ...wholesalePrice, components: [...wholesalePrice.components, tempWholesaleComp as PriceComponent] });
      }
    }
    
    setActiveWholesaleForm(null);
    setTempWholesaleComp({});
  };
  
  const handleEditWholesaleComp = (comp: PriceComponent) => {
    setActiveWholesaleForm(comp.id);
    setTempWholesaleComp({ ...comp });
  };
  
  const handleDeleteWholesaleComp = (id: string) => {
    setWholesalePrice({
      ...wholesalePrice,
      components: wholesalePrice.components.filter(c => c.id !== id)
    });
  };
  
  const handleInitialize = () => {
    try {
      if (isNewProduct) {
        // Creating simulation for a new product
        if (!newProductName.trim() || !newProductSku.trim()) {
          toast({ 
            title: 'Product details required', 
            description: 'Please enter both product name and SKU', 
            variant: 'destructive' 
          });
          return;
        }

        // Start with empty state for new product
        setRawMaterials([]);
        setCostComponents([]);
        setRetailPrice({ basePrice: 0, components: [], discount: { value: 0, type: '₹' }, gst: 0 });
        setWholesalePrice({ basePrice: 0, components: [], discount: { value: 0, type: '₹' }, gst: 0 });

        toast({
          title: 'New product simulation started',
          description: 'Add raw materials and costs to begin',
        });

        setShowProductPicker(false);
        setView('workspace');
        return;
      }

      const product = products.find(p => p.id === selectedProductId);
      if (!product) {
        toast({ title: 'No product selected', description: 'Please select a product to continue', variant: 'destructive' });
        return;
      }

      // Prefill from product BOM if available, ensuring proper defaults
      if (product.rawMaterials && Array.isArray(product.rawMaterials) && product.rawMaterials.length > 0) {
        const normalizedRM = product.rawMaterials.map((rm: any) => ({
          ...rm,
          discount: rm.discount || { value: 0, type: '₹' as const },
          gst: rm.gst || 0,
          gstEnabled: rm.gstEnabled || false
        }));
        setRawMaterials(normalizedRM);
        toast({
          title: 'BOM Data Loaded',
          description: 'Raw materials from product have been prefilled',
        });
      }

      if (product.costComponents && Array.isArray(product.costComponents) && product.costComponents.length > 0) {
        const normalizedCC = product.costComponents.map((cc: any) => ({
          ...cc,
          discount: cc.discount || { value: 0, type: '₹' as const },
          gstEnabled: cc.gstEnabled || false,
          gst: cc.gst || 0
        }));
        setCostComponents(normalizedCC);
      }

      setRetailPrice(prev => ({ ...prev, basePrice: product.unitPrice }));

      const wholesalePriceValue = product.wholesalePrice || (product.unitPrice * 0.85);
      setWholesalePrice(prev => ({ ...prev, basePrice: wholesalePriceValue }));

      setShowProductPicker(false);
      setView('workspace');
    } catch (e: any) {
      toast({ title: 'Error initializing', description: e.message || 'Please try again', variant: 'destructive' });
    }
  };

  const handleSaveDraft = async () => {
    const product = isNewProduct 
      ? { name: newProductName, sku: newProductSku }
      : products.find(p => p.id === selectedProductId);
    
    if (!product) {
      toast({ 
        title: 'Product details missing', 
        description: 'Cannot save simulation without product information',
        variant: 'destructive'
      });
      return;
    }

    const costTotals = calculateCostTotals();
    const margins = calculateMarginKPIs();

    const draftName = simulationName || `Simulation ${new Date().toLocaleString()}`;

    try {
      const userId = '2bf9c047-18af-44d8-84f9-746310128457';

      const simulationData = {
        user_id: userId,
        simulation_name: draftName,
        product_name: product.name,
        product_sku: product.sku,
        scope: scope,
        raw_materials: rawMaterials as any,
        cost_components: costComponents as any,
        cost_discount: overallCostDiscount as any,
        cost_overall_gst_enabled: overallCostGST.enabled,
        cost_overall_gst: overallCostGST.value,
        retail_base_price: retailPrice.basePrice,
        retail_components: retailPrice.components as any,
        retail_markup: retailPrice.markup,
        retail_discount: retailPrice.discount as any,
        retail_gst: retailPrice.gst,
        wholesale_base_price: wholesalePrice.basePrice,
        wholesale_components: wholesalePrice.components as any,
        wholesale_markup: wholesalePrice.markup,
        wholesale_discount: wholesalePrice.discount as any,
        wholesale_gst: wholesalePrice.gst,
        total_cost: costTotals.preTaxLanded,
        retail_price: margins.retail?.price || 0,
        wholesale_price: margins.wholesale?.price || 0,
        margin_percent: margins.retail?.marginPercent || margins.wholesale?.marginPercent || 0,
        status: 'draft'
      };

      if (currentDraftId) {
        // Update existing draft
        const { error } = await supabase
          .from('price_simulations')
          .update(simulationData)
          .eq('id', currentDraftId);

        if (error) throw error;

        toast({ title: "Draft updated", description: `"${draftName}" has been updated.` });
      } else {
        // Create new draft
        const { data, error } = await supabase
          .from('price_simulations')
          .insert([simulationData])
          .select()
          .single();

        if (error) throw error;

        if (data) {
          setCurrentDraftId(data.id);
          toast({ title: "Draft saved", description: `"${draftName}" has been saved.` });
        }
      }

      // Reload simulations from database
      await loadSimulations();
    } catch (error: any) {
      toast({
        title: "Error saving draft",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleLoadDraft = (draft: SimulationDraft) => {
    setSelectedProductId(draft.productId);
    setSimulationName(draft.name);
    setScope(draft.scope as 'Retail' | 'Wholesale' | 'Both');
    setRawMaterials(draft.rawMaterials);
    setCostComponents(draft.costComponents);
    setOverallCostDiscount(draft.overallCostDiscount);
    setOverallCostGST(draft.overallCostGST);
    setRetailPrice(draft.retailPriceCard);
    setWholesalePrice(draft.wholesalePriceCard);
    setCurrentDraftId(draft.id);
    setView('workspace');
  };

  const handleDeleteDraft = async (draftId: string) => {
    try {
      const { error } = await supabase
        .from('price_simulations')
        .delete()
        .eq('id', draftId);

      if (error) throw error;

      toast({ title: "Draft deleted", description: "Simulation draft has been deleted." });
      
      // Reload simulations from database
      await loadSimulations();
    } catch (error: any) {
      toast({
        title: "Error deleting draft",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleExport = () => {
    toast({ title: "Export initiated", description: "Simulation data will be exported." });
  };

  const handlePublish = (destination: string) => {
    if (!simulationName) {
      toast({ 
        title: "Name required", 
        description: "Please enter a simulation name before publishing.",
        variant: "destructive"
      });
      return;
    }
    toast({ 
      title: "Publishing...", 
      description: `Publishing to ${destination}...` 
    });
  };
  
  const DeltaBadge = ({ value, percent, type = 'cost' }: { value: number; percent: number; type?: 'cost' | 'price' }) => {
    const isPositive = value >= 0;
    const colorClass = type === 'cost' 
      ? (isPositive ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50')
      : 'text-blue-600 bg-blue-50';
    
    return (
      <Badge variant="outline" className={`${colorClass} border-0 font-medium`}>
        {isPositive ? '+' : ''}₹{value.toFixed(2)} ({isPositive ? '+' : ''}{percent.toFixed(1)}%)
      </Badge>
    );
  };
  
  if (view === 'list') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">Price Simulations</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Sandbox to test pricing scenarios without affecting live prices
            </p>
          </div>
          <Button onClick={() => {
            setShowProductPicker(true);
            setIsNewProduct(false);
            setNewProductName('');
            setNewProductSku('');
            setSelectedProductId(null);
          }} className="gap-2">
            <Plus className="h-4 w-4" />
            New Simulation
          </Button>
        </div>
        
        {showProductPicker && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Select Product</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => {
                  setShowProductPicker(false);
                  setIsNewProduct(false);
                  setNewProductName('');
                  setNewProductSku('');
                }}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2 mb-4">
                <Button 
                  variant={!isNewProduct ? "default" : "outline"}
                  onClick={() => setIsNewProduct(false)}
                  className="flex-1"
                >
                  Existing Product
                </Button>
                <Button 
                  variant={isNewProduct ? "default" : "outline"}
                  onClick={() => setIsNewProduct(true)}
                  className="flex-1"
                >
                  New Product
                </Button>
              </div>

              {!isNewProduct ? (
                <div className="space-y-2">
                  <Label>Product</Label>
                  <Select value={selectedProductId || ''} onValueChange={setSelectedProductId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Search and select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.filter(p => p.id).map(product => (
                        <SelectItem key={product.id} value={product.id!}>
                          {product.name} ({product.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Product Name</Label>
                    <Input 
                      placeholder="Enter product name"
                      value={newProductName}
                      onChange={(e) => setNewProductName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Product SKU</Label>
                    <Input 
                      placeholder="Enter product SKU"
                      value={newProductSku}
                      onChange={(e) => setNewProductSku(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => {
                  setShowProductPicker(false);
                  setIsNewProduct(false);
                  setNewProductName('');
                  setNewProductSku('');
                }}>Cancel</Button>
                <Button onClick={handleInitialize}>Continue</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {savedDrafts.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-muted-foreground py-8">
                <p>No simulations yet. Create your first simulation to get started.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {savedDrafts.map(draft => (
              <Card key={draft.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold">{draft.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {draft.productName} ({draft.productSku}) • {draft.scope}
                      </p>
                      <div className="flex items-center gap-6 mt-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Total Cost</p>
                          <p className="text-base font-semibold">₹{draft.totalCost.toFixed(2)}</p>
                        </div>
                        {draft.scope === 'Retail' || draft.scope === 'Both' ? (
                          <div>
                            <p className="text-xs text-muted-foreground">Retail Price</p>
                            <p className="text-base font-semibold">₹{draft.retailPrice.toFixed(2)}</p>
                          </div>
                        ) : null}
                        {draft.scope === 'Wholesale' || draft.scope === 'Both' ? (
                          <div>
                            <p className="text-xs text-muted-foreground">Wholesale Price</p>
                            <p className="text-base font-semibold">₹{draft.wholesalePrice.toFixed(2)}</p>
                          </div>
                        ) : null}
                        <div>
                          <p className="text-xs text-muted-foreground">Margin %</p>
                          <p className="text-base font-semibold">{draft.marginPercent.toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleLoadDraft(draft)}>
                        <Eye className="h-4 w-4 mr-2" />
                        Preview
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleLoadDraft(draft)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button size="sm">
                        <FileText className="h-4 w-4 mr-2" />
                        Publish
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleDeleteDraft(draft.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }
  
  // Workspace view
  const costTotals = calculateCostTotals();
  const margins = calculateMarginKPIs();
  const retailCalc = calculatePriceCard(retailPrice, costTotals.preTaxLanded);
  const wholesaleCalc = calculatePriceCard(wholesalePrice, costTotals.preTaxLanded);
  
  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <Button variant="ghost" size="sm" onClick={() => setView('list')}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1 space-y-2">
                <Input
                  value={simulationName}
                  onChange={(e) => setSimulationName(e.target.value)}
                  placeholder="Enter simulation name (e.g., 'Client X - Festive Offer')"
                  className="font-medium"
                />
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-sm">Scope:</Label>
                <Select value={scope} onValueChange={(value: any) => setScope(value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Retail">Retail</SelectItem>
                    <SelectItem value="Wholesale">Wholesale</SelectItem>
                    <SelectItem value="Both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSaveDraft}
                disabled={!selectedProductId}
              >
                <Save className="h-4 w-4 mr-2" />
                Save Draft
              </Button>
              <Button 
                size="sm" 
                onClick={() => {
                  handleSaveDraft();
                  setView('list');
                }}
                disabled={!selectedProductId}
              >
                Save & Close
              </Button>
            </div>
          </div>
          
          {selectedProduct && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Product:</span>
                <span className="font-medium">{selectedProduct.name}</span>
                <span className="text-muted-foreground">({selectedProduct.sku})</span>
                <Button variant="ghost" size="sm" onClick={() => setShowProductPicker(true)}>
                  Change
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Live Snapshot */}
      {selectedProduct && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Live Snapshot</CardTitle>
            <p className="text-xs text-muted-foreground">
              These are your live product metrics. Changes below are sandboxed until you push.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Retail Price</p>
                <p className="text-lg font-semibold">₹{selectedProduct.unitPrice.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Wholesale Price</p>
                <p className="text-lg font-semibold">₹{(selectedProduct.unitPrice * 0.85).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Unit Cost</p>
                <p className="text-lg font-semibold">₹{selectedProduct.unitCost.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">GST %</p>
                <p className="text-lg font-semibold">18%</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Margin %</p>
                <p className="text-lg font-semibold">
                  {(((selectedProduct.unitPrice - selectedProduct.unitCost) / selectedProduct.unitPrice) * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Two-Column Layout with Independent Scrolling */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[600px]">
        {/* Left: Adjust Cost Price */}
        <div className="flex flex-col h-full">
          <Card className="flex-1 flex flex-col overflow-hidden">
            <CardHeader className="flex-shrink-0">
              <CardTitle>Adjust Cost Price</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto space-y-6">
              {/* Raw Materials Section */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">Raw Materials (per unit)</h4>
                
                {/* Saved RM Items */}
                {rawMaterials.filter(rm => rm.id !== activeRMForm).map(rm => {
                  const calc = calculateRMLine(rm);
                  return (
                    <div key={rm.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border">
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{rm.rawMaterialName}</p>
                        <p className="text-xs text-muted-foreground">
                          {rm.qty} × ₹{rm.rate.toFixed(2)} = ₹{calc.postTax.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditRM(rm)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteRM(rm.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
                
                {/* Active RM Form */}
                {activeRMForm && (
                  <Card className="border-primary">
                    <CardContent className="pt-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                          <Label>Raw Material</Label>
                          <Input 
                            placeholder="Enter material name" 
                            value={tempRM.rawMaterialName || ''}
                            onChange={(e) => setTempRM({ ...tempRM, rawMaterialName: e.target.value })}
                          />
                        </div>
                        <div className="col-span-2">
                          <Label>Vendor</Label>
                          <Select 
                            value={tempRM.noVendor ? 'no-vendor' : tempRM.vendorId || 'no-vendor'}
                            onValueChange={(value) => {
                              if (value === 'no-vendor') {
                                setTempRM({ ...tempRM, noVendor: true, vendorId: undefined, vendorName: undefined });
                              } else {
                                setTempRM({ ...tempRM, noVendor: false, vendorId: value, vendorName: `Vendor ${value}` });
                              }
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select vendor" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="no-vendor">No Vendor</SelectItem>
                              <SelectItem value="v1">Vendor A</SelectItem>
                              <SelectItem value="v2">Vendor B</SelectItem>
                              <SelectItem value="v3">Vendor C</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Qty/Unit</Label>
                          <Input 
                            type="number" 
                            placeholder="0" 
                            value={tempRM.qty || ''}
                            onChange={(e) => setTempRM({ ...tempRM, qty: parseFloat(e.target.value) || 0 })}
                          />
                        </div>
                        <div>
                          <Label>Rate (₹)</Label>
                          <Input 
                            type="number" 
                            placeholder="0.00" 
                            value={tempRM.rate || ''}
                            onChange={(e) => setTempRM({ ...tempRM, rate: parseFloat(e.target.value) || 0 })}
                          />
                        </div>
                        <div>
                          <Label>Discount</Label>
                          <div className="flex gap-1">
                            <Input 
                              type="number" 
                              placeholder="0" 
                              className="flex-1"
                              value={tempRM.discount?.value || ''}
                              onChange={(e) => setTempRM({ 
                                ...tempRM, 
                                discount: { ...tempRM.discount!, value: parseFloat(e.target.value) || 0 }
                              })}
                            />
                            <Select 
                              value={tempRM.discount?.type || '₹'}
                              onValueChange={(value: '₹' | '%') => setTempRM({ 
                                ...tempRM, 
                                discount: { ...tempRM.discount!, type: value }
                              })}
                            >
                              <SelectTrigger className="w-16">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="₹">₹</SelectItem>
                                <SelectItem value="%">%</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label>GST %</Label>
                          <Input 
                            type="number" 
                            placeholder="18" 
                            value={tempRM.gst || ''}
                            onChange={(e) => setTempRM({ ...tempRM, gst: parseFloat(e.target.value) || 0 })}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <Button size="sm" onClick={handleConfirmRM} className="gap-2">
                          <Check className="h-4 w-4" />
                          Confirm
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
                
                {/* Add Button */}
                {!activeRMForm && (
                  <Button variant="outline" size="sm" onClick={handleAddRM} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Raw Material
                  </Button>
                )}
              </div>
              
              <Separator />
              
              {/* Other Cost Components */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">Other Cost Components</h4>
                
                {/* Saved Cost Items */}
                {costComponents.filter(c => c.id !== activeCostForm).map(comp => {
                  const calc = calculateCostComponent(comp, costTotals.rmPreTax);
                  return (
                    <div key={comp.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border">
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{comp.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {comp.type === '₹' ? `₹${comp.value.toFixed(2)}` : `${comp.value}%`} = ₹{calc.postTax.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditCost(comp)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteCost(comp.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
                
                {/* Active Cost Form */}
                {activeCostForm && (
                  <Card className="border-primary">
                    <CardContent className="pt-4 space-y-3">
                      <div className="space-y-3">
                        <div>
                          <Label>Component Name</Label>
                          <Input 
                            placeholder="e.g., Transport, Packaging" 
                            value={tempCost.name || ''}
                            onChange={(e) => setTempCost({ ...tempCost, name: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Value</Label>
                            <Input 
                              type="number" 
                              placeholder="0" 
                              value={tempCost.value || ''}
                              onChange={(e) => setTempCost({ ...tempCost, value: parseFloat(e.target.value) || 0 })}
                            />
                          </div>
                          <div>
                            <Label>Type</Label>
                            <Select 
                              value={tempCost.type || '₹'}
                              onValueChange={(value: '₹' | '%') => setTempCost({ ...tempCost, type: value })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="₹">₹ Fixed</SelectItem>
                                <SelectItem value="%">% of RM</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            id="gst-toggle"
                            checked={tempCost.gstEnabled || false}
                            onChange={(e) => setTempCost({ ...tempCost, gstEnabled: e.target.checked })}
                            className="h-4 w-4"
                          />
                          <Label htmlFor="gst-toggle" className="cursor-pointer">Add GST?</Label>
                        </div>
                        {tempCost.gstEnabled && (
                          <div>
                            <Label>GST %</Label>
                            <Input 
                              type="number" 
                              placeholder="18" 
                              value={tempCost.gst || ''}
                              onChange={(e) => setTempCost({ ...tempCost, gst: parseFloat(e.target.value) || 0 })}
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex justify-end">
                        <Button size="sm" onClick={handleConfirmCost} className="gap-2">
                          <Check className="h-4 w-4" />
                          Confirm
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
                
                {/* Add Button */}
                {!activeCostForm && (
                  <Button variant="outline" size="sm" onClick={handleAddCost} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Component
                  </Button>
                )}
              </div>
              
              <Separator />
              
              {/* Final Cost Summary - Always Open */}
              <div className="space-y-3 p-4 bg-primary/5 rounded-lg border-2 border-primary/20">
                <h4 className="text-sm font-semibold">Final Cost (Per Unit)</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">RM Subtotal (Pre-Tax):</span>
                    <span className="font-medium">₹{costTotals.rmPreTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Other Components (Pre-Tax):</span>
                    <span className="font-medium">₹{costTotals.compPreTax.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-medium">
                    <span>Subtotal (Before Discount):</span>
                    <span>₹{costTotals.totalBeforeDiscount.toFixed(2)}</span>
                  </div>
                  
                  {/* Overall Discount Input */}
                  <div className="space-y-2 pt-2">
                    <Label className="text-xs">Overall Discount</Label>
                    <div className="flex gap-2">
                      <Input 
                        type="number"
                        placeholder="0"
                        className="flex-1"
                        value={overallCostDiscount.value}
                        onChange={(e) => setOverallCostDiscount({ 
                          ...overallCostDiscount, 
                          value: parseFloat(e.target.value) || 0 
                        })}
                      />
                      <Select 
                        value={overallCostDiscount.type}
                        onValueChange={(value: '₹' | '%') => setOverallCostDiscount({ 
                          ...overallCostDiscount, 
                          type: value 
                        })}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="₹">₹</SelectItem>
                          <SelectItem value="%">%</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {costTotals.overallDiscountAmount > 0 && (
                    <div className="flex justify-between text-xs pl-4">
                      <span className="text-muted-foreground">− Discount Amount:</span>
                      <span className="text-destructive">₹{costTotals.overallDiscountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between font-medium">
                    <span>Subtotal (After Discount):</span>
                    <span>₹{costTotals.preTaxLanded.toFixed(2)}</span>
                  </div>
                  
                  {/* Overall GST Toggle */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="overall-gst"
                        checked={overallCostGST.enabled}
                        onChange={(e) => setOverallCostGST({ ...overallCostGST, enabled: e.target.checked })}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="overall-gst" className="cursor-pointer text-xs">Add Overall GST?</Label>
                    </div>
                    {overallCostGST.enabled && (
                      <div className="flex gap-2 items-center">
                        <Label className="text-xs whitespace-nowrap">GST %:</Label>
                        <Input 
                          type="number" 
                          placeholder="18" 
                          value={overallCostGST.value}
                          onChange={(e) => setOverallCostGST({ 
                            ...overallCostGST, 
                            value: parseFloat(e.target.value) || 0 
                          })}
                          className="flex-1"
                        />
                      </div>
                    )}
                  </div>
                  
                  {overallCostGST.enabled && costTotals.overallTax > 0 && (
                    <div className="flex justify-between text-xs pl-4">
                      <span className="text-muted-foreground">+ Tax Amount:</span>
                      <span>₹{costTotals.overallTax.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <Separator />
                  <div className="flex justify-between font-semibold text-base">
                    <span>{overallCostGST.enabled ? 'Post-Tax Cost:' : 'Pre-Tax Landed Cost:'}</span>
                    <span className="text-primary">
                      ₹{(overallCostGST.enabled ? costTotals.postTaxCost : costTotals.preTaxLanded).toFixed(2)}
                    </span>
                  </div>
                  
                  {/* Compare to Original */}
                  <div className="pt-2 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Original Cost:</span>
                      <span>₹{costTotals.originalCost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs items-center">
                      <span className="text-muted-foreground">Delta:</span>
                      <DeltaBadge value={costTotals.costDelta} percent={costTotals.costDeltaPercent} type="cost" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Right: Adjust Selling Price - With Independent Scroll */}
        <div className="flex flex-col h-full overflow-y-auto space-y-4">
          {/* Retail Price Card */}
          {(scope === 'Retail' || scope === 'Both') && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Retail Price</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Base Price */}
                <div>
                  <Label>Base Price (₹)</Label>
                  <Input 
                    type="number" 
                    value={retailPrice.basePrice}
                    onChange={(e) => setRetailPrice({ 
                      ...retailPrice, 
                      basePrice: parseFloat(e.target.value) || 0 
                    })}
                  />
                </div>
                
                <Separator />
                
                {/* Selling Components */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">Additional Components</h4>
                  
                  {/* Saved Components */}
                  {retailPrice.components.filter(c => c.id !== activeRetailForm).map(comp => (
                    <div key={comp.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border">
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{comp.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {comp.type === '₹' ? `₹${comp.value.toFixed(2)}` : `${comp.value}%`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditRetailComp(comp)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteRetailComp(comp.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {/* Active Form */}
                  {activeRetailForm && (
                    <Card className="border-primary">
                      <CardContent className="pt-4 space-y-3">
                        <div>
                          <Label>Component Name</Label>
                          <Input 
                            placeholder="e.g., Shipping, Handling" 
                            value={tempRetailComp.name || ''}
                            onChange={(e) => setTempRetailComp({ ...tempRetailComp, name: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Value</Label>
                            <Input 
                              type="number" 
                              placeholder="0"
                              value={tempRetailComp.value || ''}
                              onChange={(e) => setTempRetailComp({ 
                                ...tempRetailComp, 
                                value: parseFloat(e.target.value) || 0 
                              })}
                            />
                          </div>
                          <div>
                            <Label>Type</Label>
                            <Select 
                              value={tempRetailComp.type || '₹'}
                              onValueChange={(value: '₹' | '%') => setTempRetailComp({ 
                                ...tempRetailComp, 
                                type: value 
                              })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="₹">₹ Fixed</SelectItem>
                                <SelectItem value="%">% of Price</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <Button size="sm" onClick={handleConfirmRetailComp} className="gap-2">
                            <Check className="h-4 w-4" />
                            Confirm
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  {/* Add Button */}
                  {!activeRetailForm && (
                    <Button variant="outline" size="sm" onClick={handleAddRetailComp} className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Component
                    </Button>
                  )}
                </div>
                
                <Separator />
                
                {/* Markup - moved AFTER components */}
                <div>
                  <Label>Markup % <span className="text-xs text-muted-foreground">(Applied to cost + components)</span></Label>
                  <Input 
                    type="number" 
                    placeholder="0"
                    value={retailPrice.markup || ''}
                    onChange={(e) => setRetailPrice({ 
                      ...retailPrice, 
                      markup: parseFloat(e.target.value) || undefined
                    })}
                  />
                </div>
                
                <Separator />
                
                {/* Discount & GST */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Discount</Label>
                    <div className="flex gap-2">
                      <Input 
                        type="number" 
                        placeholder="0"
                        className="flex-1"
                        value={retailPrice.discount.value}
                        onChange={(e) => setRetailPrice({ 
                          ...retailPrice, 
                          discount: { ...retailPrice.discount, value: parseFloat(e.target.value) || 0 }
                        })}
                      />
                      <Select 
                        value={retailPrice.discount.type}
                        onValueChange={(value: '₹' | '%') => setRetailPrice({ 
                          ...retailPrice, 
                          discount: { ...retailPrice.discount, type: value }
                        })}
                      >
                        <SelectTrigger className="w-16">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="₹">₹</SelectItem>
                          <SelectItem value="%">%</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>GST %</Label>
                    <Input 
                      type="number" 
                      value={retailPrice.gst}
                      onChange={(e) => setRetailPrice({ 
                        ...retailPrice, 
                        gst: parseFloat(e.target.value) || 0 
                      })}
                    />
                  </div>
                </div>
                
                {/* Computed Values - Always Open with Complete Breakdown */}
                <div className="p-4 bg-primary/5 rounded-lg border-2 border-primary/20 space-y-2 text-sm">
                  <h4 className="text-sm font-semibold mb-2">Computed Values</h4>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Base Price:</span>
                    <span className="font-medium">₹{retailCalc.basePrice.toFixed(2)}</span>
                  </div>
                  {retailCalc.componentsTotal > 0 && (
                    <div className="flex justify-between text-xs pl-4">
                      <span className="text-muted-foreground">+ Components:</span>
                      <span>₹{retailCalc.componentsTotal.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium">
                    <span>Price Before Markup:</span>
                    <span>₹{retailCalc.priceBeforeMarkup.toFixed(2)}</span>
                  </div>
                  {retailCalc.markupAmount > 0 && (
                    <div className="flex justify-between text-xs pl-4">
                      <span className="text-muted-foreground">+ Markup:</span>
                      <span>₹{retailCalc.markupAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium">
                    <span>Price Before Discount:</span>
                    <span>₹{retailCalc.priceBeforeDiscount.toFixed(2)}</span>
                  </div>
                  {retailCalc.discountAmount > 0 && (
                    <div className="flex justify-between text-xs pl-4">
                      <span className="text-muted-foreground">− Discount:</span>
                      <span className="text-destructive">₹{retailCalc.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium">
                    <span>Price After Discount (Pre-Tax):</span>
                    <span>₹{retailCalc.preTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs pl-4">
                    <span className="text-muted-foreground">+ Tax ({retailPrice.gst}%):</span>
                    <span>₹{retailCalc.tax.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-base">
                    <span>Gross Price (incl. Tax):</span>
                    <span className="text-primary">₹{retailCalc.grossPrice.toFixed(2)}</span>
                  </div>
                  
                  {/* Compare to Original */}
                  <Separator className="my-2" />
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Original Price:</span>
                      <span>₹{margins.retail?.originalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs items-center">
                      <span className="text-muted-foreground">Price Delta:</span>
                      <DeltaBadge 
                        value={margins.retail?.priceDelta || 0} 
                        percent={(margins.retail?.priceDelta || 0) / (margins.retail?.originalPrice || 1) * 100} 
                        type="price" 
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Wholesale Price Card */}
          {(scope === 'Wholesale' || scope === 'Both') && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Wholesale Price</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Base Price */}
                <div>
                  <Label>Base Price (₹)</Label>
                  <Input 
                    type="number" 
                    value={wholesalePrice.basePrice}
                    onChange={(e) => setWholesalePrice({ 
                      ...wholesalePrice, 
                      basePrice: parseFloat(e.target.value) || 0 
                    })}
                  />
                </div>
                
                <Separator />
                
                {/* Selling Components */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">Additional Components</h4>
                  
                  {/* Saved Components */}
                  {wholesalePrice.components.filter(c => c.id !== activeWholesaleForm).map(comp => (
                    <div key={comp.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border">
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{comp.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {comp.type === '₹' ? `₹${comp.value.toFixed(2)}` : `${comp.value}%`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditWholesaleComp(comp)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteWholesaleComp(comp.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {/* Active Form */}
                  {activeWholesaleForm && (
                    <Card className="border-primary">
                      <CardContent className="pt-4 space-y-3">
                        <div>
                          <Label>Component Name</Label>
                          <Input 
                            placeholder="e.g., Shipping, Handling" 
                            value={tempWholesaleComp.name || ''}
                            onChange={(e) => setTempWholesaleComp({ ...tempWholesaleComp, name: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Value</Label>
                            <Input 
                              type="number" 
                              placeholder="0"
                              value={tempWholesaleComp.value || ''}
                              onChange={(e) => setTempWholesaleComp({ 
                                ...tempWholesaleComp, 
                                value: parseFloat(e.target.value) || 0 
                              })}
                            />
                          </div>
                          <div>
                            <Label>Type</Label>
                            <Select 
                              value={tempWholesaleComp.type || '₹'}
                              onValueChange={(value: '₹' | '%') => setTempWholesaleComp({ 
                                ...tempWholesaleComp, 
                                type: value 
                              })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="₹">₹ Fixed</SelectItem>
                                <SelectItem value="%">% of Price</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <Button size="sm" onClick={handleConfirmWholesaleComp} className="gap-2">
                            <Check className="h-4 w-4" />
                            Confirm
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  {/* Add Button */}
                  {!activeWholesaleForm && (
                    <Button variant="outline" size="sm" onClick={handleAddWholesaleComp} className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Component
                    </Button>
                  )}
                </div>
                
                <Separator />
                
                {/* Markup - moved AFTER components */}
                <div>
                  <Label>Markup % <span className="text-xs text-muted-foreground">(Applied to cost + components)</span></Label>
                  <Input 
                    type="number" 
                    placeholder="0"
                    value={wholesalePrice.markup || ''}
                    onChange={(e) => setWholesalePrice({ 
                      ...wholesalePrice, 
                      markup: parseFloat(e.target.value) || undefined
                    })}
                  />
                </div>
                
                <Separator />
                
                {/* Discount & GST */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Discount</Label>
                    <div className="flex gap-2">
                      <Input 
                        type="number" 
                        placeholder="0"
                        className="flex-1"
                        value={wholesalePrice.discount.value}
                        onChange={(e) => setWholesalePrice({ 
                          ...wholesalePrice, 
                          discount: { ...wholesalePrice.discount, value: parseFloat(e.target.value) || 0 }
                        })}
                      />
                      <Select 
                        value={wholesalePrice.discount.type}
                        onValueChange={(value: '₹' | '%') => setWholesalePrice({ 
                          ...wholesalePrice, 
                          discount: { ...wholesalePrice.discount, type: value }
                        })}
                      >
                        <SelectTrigger className="w-16">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="₹">₹</SelectItem>
                          <SelectItem value="%">%</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>GST %</Label>
                    <Input 
                      type="number" 
                      value={wholesalePrice.gst}
                      onChange={(e) => setWholesalePrice({ 
                        ...wholesalePrice, 
                        gst: parseFloat(e.target.value) || 0 
                      })}
                    />
                  </div>
                </div>
                
                {/* Computed Values - Always Open with Complete Breakdown */}
                <div className="p-4 bg-primary/5 rounded-lg border-2 border-primary/20 space-y-2 text-sm">
                  <h4 className="text-sm font-semibold mb-2">Computed Values</h4>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Base Price:</span>
                    <span className="font-medium">₹{wholesaleCalc.basePrice.toFixed(2)}</span>
                  </div>
                  {wholesaleCalc.componentsTotal > 0 && (
                    <div className="flex justify-between text-xs pl-4">
                      <span className="text-muted-foreground">+ Components:</span>
                      <span>₹{wholesaleCalc.componentsTotal.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium">
                    <span>Price Before Markup:</span>
                    <span>₹{wholesaleCalc.priceBeforeMarkup.toFixed(2)}</span>
                  </div>
                  {wholesaleCalc.markupAmount > 0 && (
                    <div className="flex justify-between text-xs pl-4">
                      <span className="text-muted-foreground">+ Markup:</span>
                      <span>₹{wholesaleCalc.markupAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium">
                    <span>Price Before Discount:</span>
                    <span>₹{wholesaleCalc.priceBeforeDiscount.toFixed(2)}</span>
                  </div>
                  {wholesaleCalc.discountAmount > 0 && (
                    <div className="flex justify-between text-xs pl-4">
                      <span className="text-muted-foreground">− Discount:</span>
                      <span className="text-destructive">₹{wholesaleCalc.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium">
                    <span>Price After Discount (Pre-Tax):</span>
                    <span>₹{wholesaleCalc.preTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs pl-4">
                    <span className="text-muted-foreground">+ Tax ({wholesalePrice.gst}%):</span>
                    <span>₹{wholesaleCalc.tax.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-base">
                    <span>Gross Price (incl. Tax):</span>
                    <span className="text-primary">₹{wholesaleCalc.grossPrice.toFixed(2)}</span>
                  </div>
                  
                  {/* Compare to Original */}
                  <Separator className="my-2" />
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Original Price:</span>
                      <span>₹{margins.wholesale?.originalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs items-center">
                      <span className="text-muted-foreground">Price Delta:</span>
                      <DeltaBadge 
                        value={margins.wholesale?.priceDelta || 0} 
                        percent={(margins.wholesale?.priceDelta || 0) / (margins.wholesale?.originalPrice || 1) * 100} 
                        type="price" 
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      
      {/* Simulation Summary KPI Cards - Bottom of Screen */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Simulation Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Cost Summary */}
            <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
              <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Cost Analysis</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Pre-Tax Cost:</span>
                  <span className="font-semibold">₹{costTotals.preTaxLanded.toFixed(2)}</span>
                </div>
                {overallCostGST.enabled && (
                  <div className="flex justify-between">
                    <span className="text-sm">Post-Tax Cost:</span>
                    <span className="font-semibold">₹{costTotals.postTaxCost.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">vs Original:</span>
                  <DeltaBadge value={costTotals.costDelta} percent={costTotals.costDeltaPercent} type="cost" />
                </div>
              </div>
            </div>

            {/* Retail Margin */}
            {margins.retail && (
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Retail Margin</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Margin (₹):</span>
                    <span className="font-semibold">₹{margins.retail.margin.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Margin %:</span>
                    <span className="font-semibold text-lg">{margins.retail.marginPercent.toFixed(2)}%</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">vs Original:</span>
                    <div className="flex items-center gap-2">
                      {margins.retail.marginDelta >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                      <span className={margins.retail.marginDelta >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                        {margins.retail.marginDelta >= 0 ? '+' : ''}{margins.retail.marginDelta.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Wholesale Margin */}
            {margins.wholesale && (
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Wholesale Margin</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Margin (₹):</span>
                    <span className="font-semibold">₹{margins.wholesale.margin.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Margin %:</span>
                    <span className="font-semibold text-lg">{margins.wholesale.marginPercent.toFixed(2)}%</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">vs Original:</span>
                    <div className="flex items-center gap-2">
                      {margins.wholesale.marginDelta >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                      <span className={margins.wholesale.marginDelta >= 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                        {margins.wholesale.marginDelta >= 0 ? '+' : ''}{margins.wholesale.marginDelta.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions Section */}
      <Card className="mt-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <Label className="text-sm font-medium mb-2 block">Simulation Name</Label>
              <Input
                value={simulationName}
                onChange={(e) => setSimulationName(e.target.value)}
                placeholder="Enter a name for this simulation"
                className="max-w-md"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                onClick={handleSaveDraft}
                disabled={!selectedProductId}
              >
                <Save className="h-4 w-4 mr-2" />
                Save as Draft
              </Button>
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Select onValueChange={handlePublish}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Publish to..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="product">Update Product</SelectItem>
                  <SelectItem value="pricelist">Existing Price List</SelectItem>
                  <SelectItem value="newlist">New Price List</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
