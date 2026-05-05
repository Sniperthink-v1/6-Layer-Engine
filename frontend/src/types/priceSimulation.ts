export interface RawMaterialComponent {
  id: string;
  rawMaterialId: string;
  rawMaterialName: string;
  vendorId?: string;
  vendorName?: string;
  qtyPerUnit: number;
  autoCost: number;
  overrideCost?: number;
}

export interface CostComponent {
  id: string;
  name: string;
  value: number;
  type: '₹' | '%';
}

export interface PriceComponent {
  id: string;
  name: string;
  value: number;
  type: '₹' | '%';
  appliesTo: 'Retail' | 'Wholesale' | 'All';
}

export interface PriceCard {
  scope: 'Retail' | 'Wholesale';
  basePrice: number;
  markupRule?: {
    type: 'markup' | 'margin';
    value: number;
  };
  components: PriceComponent[];
  discount: {
    value: number;
    type: '₹' | '%';
  };
  gstPercent: number;
  pricesIncludeGST: boolean;
  // Computed fields
  netPrice: number;
  taxAmount: number;
  grossPrice: number;
  effectiveUnitPrice: number;
}

export interface CostStructure {
  baseCost: number;
  rawMaterials: RawMaterialComponent[];
  otherComponents: CostComponent[];
  costDiscount: {
    value: number;
    type: '₹' | '%';
  };
  taxOnCost: {
    enabled: boolean;
    gstPercent: number;
  };
  // Computed fields
  subtotal: number;
  preTaxLandedCost: number;
  postTaxCost?: number;
}

export interface SimulationProduct {
  productId: string;
  productName: string;
  sku: string;
  category?: string;
  // Current (live) values
  currentRetailPrice: number;
  currentWholesalePrice: number;
  currentUnitCost: number;
  currentGstPercent: number;
  currentRetailMargin: number;
  currentWholesaleMargin: number;
}

export interface PriceSimulation {
  id: string;
  name: string;
  scope: 'Retail' | 'Wholesale' | 'Both';
  product: SimulationProduct;
  costStructure: CostStructure;
  priceCards: PriceCard[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  status: 'Draft' | 'Final';
  owner: string;
}

export interface MarginKPIs {
  retail?: {
    grossMarginPercent: number;
    perUnitProfit: number;
    deltaVsLivePrice: number;
    deltaVsLiveMargin: number;
  };
  wholesale?: {
    grossMarginPercent: number;
    perUnitProfit: number;
    deltaVsLivePrice: number;
    deltaVsLiveMargin: number;
  };
  breakevenQty?: number;
}
