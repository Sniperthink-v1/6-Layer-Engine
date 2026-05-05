import { useState, useEffect, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Toaster } from "@/components/ui/toaster";
import { ContactsModule } from "./ContactsModule";
import FinancialOperations from "./FinancialOperations";
import { ProductServiceForm } from "./ProductServiceForm";
import ProductProfile from "./ProductProfile";
import { PriceSimulations } from "./PriceSimulations";
import { PriceListManagement } from "./PriceListManagement";
import { ArrowLeft, ChevronDown, ChevronRight, DollarSign, Package, Target, Users, Plus, Search, Download, Filter, Menu, X, Upload, FileText, BarChart3, Eye, Edit, Trash2, Calendar, MapPin, User, Building, Truck, TrendingUp, AlertTriangle, ShoppingCart, Info, Save, MoreVertical, Settings, Database } from "lucide-react";
import WorkbookSettings, { DEFAULT_PREFIXES, generateExample, type DocumentSettings } from "./WorkbookSettings";
import { supabase } from "@/integrations/supabase/client";
import type { SalesInvoice, Quotation, ProformaInvoice, SalesOrder, Receipt as CustomerReceipt, MiscIncome, PurchaseOrder, VendorBill, VendorPayment, Expense, JournalEntry, SalesKPIs, PurchasesKPIs, GLKPIs, Level3Tab } from "@/types/financial";
interface WorkbookProps {
  onBack: () => void;
}

// Define the navigation structure with proper typing
type NavigationStructure = {
  [key: string]: {
    title: string;
    icon: any;
    subCategories: {
      [key: string]: {
        title: string;
        tabs: string[];
      };
    };
  };
};
const workbookNavigation: NavigationStructure = {
  "income-expenses": {
    title: "VOUCHERS",
    icon: DollarSign,
    subCategories: {
      "sales": {
        title: "Sales",
        tabs: ["Quotations", "Proforma Invoices", "Sales Orders", "Invoices", "Misc Income"]
      },
      "purchases": {
        title: "Purchase",
        tabs: ["Purchase Orders", "Vendor Bills", "Expenses"]
      },
      "payments": {
        title: "Payments",
        tabs: ["Vendor Payments"]
      },
      "receipts": {
        title: "Receipts",
        tabs: ["Receipts"]
      },
      "journal": {
        title: "Journal",
        tabs: ["Journal Entries"]
      }
    }
  },
  "contacts": {
    title: "CONTACTS",
    icon: Users,
    subCategories: {
      "customers": {
        title: "Customers",
        tabs: []
      },
      "vendors": {
        title: "Vendors",
        tabs: []
      }
    }
  },
  "inventory-products": {
    title: "INVENTORY & PRODUCTS",
    icon: Package,
    subCategories: {
      "products": {
        title: "Products",
        tabs: []
      },
      "pricing": {
        title: "Pricing",
        tabs: []
      },
      "price-simulations": {
        title: "Price Simulations",
        tabs: []
      },
      "stock-movements": {
        title: "Stock Movements",
        tabs: []
      },
      "reorder-warehouses": {
        title: "Reorder & Warehouses",
        tabs: []
      }
    }
  },
  "masters": {
    title: "MASTERS",
    icon: Database,
    subCategories: {
      "chart-of-accounts": {
        title: "Chart of Accounts",
        tabs: []
      },
      "tax-setup": {
        title: "Tax Setup",
        tabs: []
      },
      "payment-modes": {
        title: "Payment Modes",
        tabs: []
      }
    }
  },
  "settings": {
    title: "SETTINGS",
    icon: Settings,
    subCategories: {
      "document-settings": {
        title: "Document Settings",
        tabs: []
      }
    }
  }
};

// Product and pricing data types
interface Product {
  id?: string;
  sku: string;
  name: string;
  description?: string;
  type: 'Goods' | 'Service' | 'Combo' | 'Subscription';
  category: string;
  subcategory?: string;
  variant?: string;
  status: 'Active' | 'Inactive' | 'Discontinued';
  uom: string;
  currency: string;
  unitCost: number;
  unitPrice: number;
  defaultMargin?: number;
  openingStock?: number;
  reorderLevel?: number;
  safetyStock?: number;
  leadTime?: number;
  isBatchTracked?: boolean;
  isSerialised?: boolean;
  preferredVendor?: string;
  notes?: string;
  stock?: string;
  vendor?: string;
  productType?: 'raw_material' | 'finished_good';
}
interface PriceList {
  id?: string;
  name: string;
  description?: string;
  currency: string;
  status: 'Active' | 'Inactive' | 'Scheduled';
  effectiveFrom: string;
  effectiveTo?: string;
  applicableProducts: number;
}

// Stock Movement data types
interface StockMovement {
  id?: string;
  date: string;
  productId: string;
  productName: string;
  sku: string;
  transactionType: 'Inward' | 'Outward' | 'Adjustment' | 'Opening Stock';
  quantity: number;
  location: string;
  source: 'Purchase' | 'Sales' | 'Return' | 'Manual' | 'Inter-location Transfer' | 'Stock Audit';
  referenceId?: string;
  unitOfMeasure: string;
  reason?: string;
  batchDetails?: string;
  serialDetails?: string;
  attachment?: string;
  enteredBy: string;
  createdAt?: string;
}

// Warehouse data types
interface Warehouse {
  id?: string;
  name: string;
  address: string;
  country: string;
  contactPerson?: string;
  contactNumber?: string;
  status: 'Active' | 'Inactive';
  isPrimary?: boolean;
  createdAt?: string;
}

// Categories and subcategories mapping
const categorySubcategories = {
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
  'Logistics': ['Shipping', 'Warehousing', 'Distribution'],
  'Education': ['Training', 'Courses', 'Materials'],
  'Hospitality': ['Accommodation', 'Food Service', 'Events'],
  'Construction': ['Materials', 'Tools', 'Equipment'],
  'Medical': ['Equipment', 'Supplies', 'Services'],
  'Agriculture': ['Seeds', 'Equipment', 'Supplies'],
  'Other': ['Miscellaneous']
};
export const Workbook = ({
  onBack
}: WorkbookProps) => {
  const [expandedCategory, setExpandedCategory] = useState<string | null>("income-expenses");
  const [activeSubCategory, setActiveSubCategory] = useState<string | null>("sales");
  const [activeTab, setActiveTab] = useState<string>("Invoices");
  const [productTypeFilter, setProductTypeFilter] = useState<"raw_material" | "finished_good">("finished_good");
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [productProfileOpen, setProductProfileOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showPricingForm, setShowPricingForm] = useState<boolean>(false);
  const [showStockMovementForm, setShowStockMovementForm] = useState<boolean>(false);
  const [showWarehouseForm, setShowWarehouseForm] = useState<boolean>(false);
  const [reorderView, setReorderView] = useState<'alerts' | 'warehouses'>('alerts');

  // Financial operations state
  const [level3ActiveTab, setLevel3ActiveTab] = useState<string>("Invoice List");
  const [showFinancialForm, setShowFinancialForm] = useState<boolean>(false);
  const [financialFormType, setFinancialFormType] = useState<string>("");
  const [invoiceTemplateBuilder, setInvoiceTemplateBuilder] = useState<boolean>(false);

  // Product form state
  const [productForm, setProductForm] = useState<Partial<Product>>({
    type: 'Goods',
    status: 'Active',
    currency: 'USD',
    uom: 'Piece'
  });

  // Stock movement form state
  const [stockMovementForm, setStockMovementForm] = useState<Partial<StockMovement>>({
    transactionType: 'Inward',
    source: 'Purchase',
    date: new Date().toISOString().split('T')[0]
  });

  // Warehouse form state
  const [warehouseForm, setWarehouseForm] = useState<Partial<Warehouse>>({
    status: 'Active',
    isPrimary: false
  });

  // Products from backend
  const [products, setProducts] = useState<Product[]>([]);

  // Document settings state
  const [documentSettings, setDocumentSettings] = useState<DocumentSettings>(() => {
    const saved = localStorage.getItem("workbook_settings");
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    const prefixes = { ...DEFAULT_PREFIXES };
    Object.keys(prefixes).forEach(k => { prefixes[k].example = generateExample(prefixes[k]); });
    return { prefixes, termsAndConditions: {} };
  });
  const loadProducts = async () => {
    try {
      const {
        data,
        error
      } = await supabase.from('products').select('*').order('created_at', {
        ascending: false
      });
      if (error) throw error;
      if (data) {
        const mapped: Product[] = data.map((p: any) => ({
          id: p.id,
          sku: p.product_id,
          name: p.name,
          description: p.description || '',
          type: p.type === 'service' ? 'Service' : 'Goods',
          category: p.category || '-',
          status: p.status === 'inactive' ? 'Inactive' : 'Active',
          uom: 'Piece',
          currency: 'USD',
          unitCost: parseFloat(p.unit_cost?.toString() || '0'),
          unitPrice: parseFloat(p.unit_price?.toString() || '0'),
          stock: '0',
          vendor: '-',
          productType: p.product_type
        }));
        setProducts(mapped);
      }
    } catch (e) {
      console.error('Error loading products', e);
    }
  };
  const filteredProducts = products.filter(p => {
    if (activeSubCategory === 'products') {
      return p.productType === productTypeFilter;
    }
    return true;
  });
  useEffect(() => {
    loadProducts();
  }, []);

  // Sample pricing data
  const [priceLists, setPriceLists] = useState<PriceList[]>([{
    id: "PL-001",
    name: "Retail Pricing",
    description: "Standard retail prices for all customers",
    currency: "USD",
    status: "Active",
    effectiveFrom: "2024-01-01",
    applicableProducts: 125
  }, {
    id: "PL-002",
    name: "Wholesale Pricing",
    description: "Discounted prices for wholesale customers",
    currency: "USD",
    status: "Active",
    effectiveFrom: "2024-01-01",
    applicableProducts: 89
  }, {
    id: "PL-003",
    name: "Premium Pricing",
    description: "Premium pricing for high-value services",
    currency: "EUR",
    status: "Active",
    effectiveFrom: "2024-02-01",
    applicableProducts: 67
  }, {
    id: "PL-004",
    name: "Bulk Discount",
    description: "Volume-based pricing discounts",
    currency: "USD",
    status: "Inactive",
    effectiveFrom: "2024-01-15",
    applicableProducts: 45
  }]);

  // Sample stock movements data
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([{
    id: "MOV-001",
    date: "2024-01-15",
    productId: "PROD-001",
    productName: "Wireless Headphones",
    sku: "PROD-001",
    transactionType: "Inward",
    quantity: 50,
    location: "Main Warehouse",
    source: "Purchase",
    referenceId: "PO-001",
    unitOfMeasure: "Piece",
    enteredBy: "John Doe",
    createdAt: "2024-01-15T10:30:00Z"
  }, {
    id: "MOV-002",
    date: "2024-01-16",
    productId: "PROD-002",
    productName: "Office Chair",
    sku: "PROD-002",
    transactionType: "Outward",
    quantity: 3,
    location: "Main Warehouse",
    source: "Sales",
    referenceId: "SO-001",
    unitOfMeasure: "Piece",
    enteredBy: "Jane Smith",
    createdAt: "2024-01-16T14:15:00Z"
  }, {
    id: "MOV-003",
    date: "2024-01-17",
    productId: "PROD-001",
    productName: "Wireless Headphones",
    sku: "PROD-001",
    transactionType: "Adjustment",
    quantity: -2,
    location: "Main Warehouse",
    source: "Stock Audit",
    referenceId: "ADJ-001",
    unitOfMeasure: "Piece",
    reason: "Damaged items found during audit",
    enteredBy: "Mike Johnson",
    createdAt: "2024-01-17T09:45:00Z"
  }]);

  // Sample warehouses data
  const [warehouses, setWarehouses] = useState<Warehouse[]>([{
    id: "WH-001",
    name: "Main Warehouse",
    address: "123 Industrial Ave, Manufacturing District, NY 10001",
    country: "United States",
    contactPerson: "John Manager",
    contactNumber: "+1-555-0123",
    status: "Active",
    isPrimary: true,
    createdAt: "2024-01-01T00:00:00Z"
  }, {
    id: "WH-002",
    name: "Downtown Branch",
    address: "456 Main Street, Downtown, NY 10002",
    country: "United States",
    contactPerson: "Sarah Branch",
    contactNumber: "+1-555-0124",
    status: "Active",
    isPrimary: false,
    createdAt: "2024-01-01T00:00:00Z"
  }, {
    id: "WH-003",
    name: "Distribution Center",
    address: "789 Logistics Blvd, Industrial Zone, NJ 07001",
    country: "United States",
    contactPerson: "Mike Dist",
    contactNumber: "+1-555-0125",
    status: "Active",
    isPrimary: false,
    createdAt: "2024-01-01T00:00:00Z"
  }]);

  // Financial operations sample data
  const [quotations, setQuotations] = useState<Quotation[]>([{
    id: "QUO-001",
    quote_no: "QUO-001",
    customer_id: "CUST-001",
    customer_name: "Acme Corp",
    quote_date: "2024-01-15",
    valid_till: "2024-01-30",
    currency: "USD",
    line_items: [{
      id: "1",
      item_id: "PROD-001",
      product_description: "Wireless Headphones",
      uom: "Piece",
      quantity: 10,
      unit_price: 89.99,
      line_total: 899.90
    }],
    subtotal: 899.90,
    tax_amount: 89.99,
    total: 989.89,
    status: "Sent",
    salesperson_name: "John Sales",
    created_at: "2024-01-15T10:00:00Z"
  }]);
  const [salesInvoices, setSalesInvoices] = useState<SalesInvoice[]>([{
    id: "INV-001",
    invoice_no: "INV-001",
    customer_id: "CUST-001",
    customer_name: "Acme Corp",
    invoice_date: "2024-01-15",
    due_date: "2024-01-30",
    currency: "USD",
    line_items: [{
      id: "1",
      item_id: "PROD-001",
      product_description: "Wireless Headphones",
      uom: "Piece",
      quantity: 5,
      unit_price: 89.99,
      tax_slab_percent: 10,
      tax_amount: 44.99,
      line_total: 449.95
    }],
    subtotal: 449.95,
    tax_amount: 44.99,
    total: 494.94,
    invoice_status: "unpaid",
    salesperson_name: "John Sales",
    created_at: "2024-01-15T10:00:00Z"
  }]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([{
    id: "PO-001",
    po_no: "PO-001",
    vendor_id: "VEN-001",
    vendor_name: "Tech Supplies Co",
    po_date: "2024-01-10",
    expected_delivery_date: "2024-01-20",
    currency: "USD",
    line_items: [{
      id: "1",
      item_id: "PROD-001",
      product_description: "Wireless Headphones",
      uom: "Piece",
      quantity: 50,
      unit_price: 45.00,
      line_total: 2250.00
    }],
    subtotal: 2250.00,
    tax_amount: 225.00,
    total: 2475.00,
    status: "Approved",
    created_at: "2024-01-10T09:00:00Z"
  }]);
  const [receipts, setReceipts] = useState<CustomerReceipt[]>([{
    id: "REC-001",
    receipt_no: "REC-001",
    customer_id: "CUST-001",
    customer_name: "Acme Corp",
    date: "2024-01-18",
    currency: "USD",
    amount_received: 494.94,
    mode: "Bank Transfer",
    deposit_to_account: "Main Bank Account",
    allocation: [{
      invoice_id: "INV-001",
      invoice_no: "INV-001",
      invoice_amount: 494.94,
      allocated_amount: 494.94
    }],
    created_at: "2024-01-18T14:30:00Z"
  }]);
  const toggleCategory = (categoryId: string) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
      setActiveSubCategory(null);
    } else {
      setExpandedCategory(categoryId);
      // Auto-select first subcategory
      const category = workbookNavigation[categoryId as keyof typeof workbookNavigation];
      if (category) {
        const firstSubCategory = Object.keys(category.subCategories)[0];
        setActiveSubCategory(firstSubCategory);
        const subCategory = category.subCategories[firstSubCategory as keyof typeof category.subCategories];
        if (subCategory) {
          setActiveTab(subCategory.tabs[0]);
        }
      }
    }
  };
  const selectSubCategory = (subCategoryId: string) => {
    setActiveSubCategory(subCategoryId);
    setShowForm(false);
    setShowPricingForm(false);
    setShowStockMovementForm(false);
    setShowWarehouseForm(false);
    setShowFinancialForm(false);
    setInvoiceTemplateBuilder(false);

    // Reset to default view for each subcategory
    if (subCategoryId === 'products') {
      setActiveTab("Product List");
    } else if (subCategoryId === 'pricing') {
      setActiveTab("Pricing List");
    } else if (subCategoryId === 'stock-movements') {
      setActiveTab("Stock Movement List");
    } else if (subCategoryId === 'reorder-warehouses') {
      setActiveTab("Reorder & Warehouses");
      setReorderView('alerts');
    } else if (subCategoryId === 'customers') {
      setActiveTab("Customer List");
    } else if (subCategoryId === 'vendors') {
      setActiveTab("Vendor List");
    } else if (subCategoryId === 'sales') {
      setActiveTab("Invoices");
    } else if (subCategoryId === 'purchases') {
      setActiveTab("Purchase Orders");
    } else if (subCategoryId === 'payments') {
      setActiveTab("Vendor Payments");
    } else if (subCategoryId === 'receipts') {
      setActiveTab("Receipts");
    } else if (subCategoryId === 'journal') {
      setActiveTab("Journal Entries");
    } else if (subCategoryId === 'document-settings') {
      setActiveTab("Document Settings");
    } else {
      // Auto-select first tab for other subcategories
      if (expandedCategory) {
        const category = workbookNavigation[expandedCategory as keyof typeof workbookNavigation];
        if (category) {
          const subCategory = category.subCategories[subCategoryId as keyof typeof category.subCategories];
          if (subCategory && subCategory.tabs.length > 0) {
            setActiveTab(subCategory.tabs[0]);
          }
        }
      }
    }
  };
  const getCurrentSubCategoryTabs = () => {
    if (!expandedCategory || !activeSubCategory) return [];
    const category = workbookNavigation[expandedCategory as keyof typeof workbookNavigation];
    if (category) {
      const subCategory = category.subCategories[activeSubCategory as keyof typeof category.subCategories];
      if (subCategory) {
        return subCategory.tabs;
      }
    }
    return [];
  };

  // Calculate KPIs dynamically
  const activeProductsCount = products.filter(p => p.status === 'Active').length;
  const lowStockItems = products.filter(p => {
    const stock = parseInt(p.stock?.toString() || '0');
    return !isNaN(stock) && stock > 0 && stock <= (p.reorderLevel || 0);
  }).length;
  const outOfStockItems = products.filter(p => {
    const stock = parseInt(p.stock?.toString() || '0');
    return p.status === 'Active' && !isNaN(stock) && stock === 0;
  }).length;
  const avgMargin = products.length > 0 ? Math.round(products.reduce((acc, p) => {
    const margin = p.unitPrice && p.unitCost ? (p.unitPrice - p.unitCost) / p.unitPrice * 100 : 0;
    return acc + margin;
  }, 0) / products.length) : 0;

  // Tooltip component for form fields
  const FieldTooltip = ({
    children,
    tooltip
  }: {
    children: ReactNode;
    tooltip: string;
  }) => <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1">
            {children}
            <Info className="h-3 w-3 text-muted-foreground" />
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <p className="text-xs">{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>;
  const renderProductKPIs = () => <div className="grid grid-cols-4 gap-4 mb-6">
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Active Products</p>
            <p className="text-2xl font-bold text-primary">{activeProductsCount}</p>
          </div>
          <Package className="h-8 w-8 text-primary" />
        </div>
      </Card>
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Low Stock Items</p>
            <p className="text-2xl font-bold text-warning">{lowStockItems}</p>
          </div>
          <TrendingUp className="h-8 w-8 text-warning" />
        </div>
      </Card>
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Out of Stock</p>
            <p className="text-2xl font-bold text-destructive">{outOfStockItems}</p>
          </div>
          <AlertTriangle className="h-8 w-8 text-destructive" />
        </div>
      </Card>
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Avg Margin %</p>
            <p className="text-2xl font-bold text-success">{avgMargin}%</p>
          </div>
          <DollarSign className="h-8 w-8 text-success" />
        </div>
      </Card>
    </div>;

  // Handle product form submission
  const handleProductSave = () => {
    if (!productForm.sku || !productForm.name || !productForm.type || !productForm.category) {
      alert('Please fill in all required fields');
      return;
    }
    const newProduct: Product = {
      id: `PROD-${Date.now()}`,
      sku: productForm.sku,
      name: productForm.name,
      description: productForm.description,
      type: productForm.type,
      category: productForm.category,
      subcategory: productForm.subcategory,
      variant: productForm.variant,
      status: productForm.status || 'Active',
      uom: productForm.uom || 'Piece',
      currency: productForm.currency || 'USD',
      unitCost: productForm.unitCost || 0,
      unitPrice: productForm.unitPrice || 0,
      defaultMargin: productForm.defaultMargin,
      openingStock: productForm.openingStock,
      reorderLevel: productForm.reorderLevel,
      safetyStock: productForm.safetyStock,
      leadTime: productForm.leadTime,
      isBatchTracked: productForm.isBatchTracked,
      isSerialised: productForm.isSerialised,
      preferredVendor: productForm.preferredVendor,
      notes: productForm.notes,
      stock: productForm.openingStock?.toString() || "0"
    };
    setProducts(prev => [...prev, newProduct]);
    setShowForm(false);
    setProductForm({
      type: 'Goods',
      status: 'Active',
      currency: 'USD',
      uom: 'Piece'
    });
  };

  // Handle stock movement form submission
  const handleStockMovementSave = () => {
    if (!stockMovementForm.date || !stockMovementForm.productId || !stockMovementForm.transactionType || !stockMovementForm.quantity || !stockMovementForm.location || !stockMovementForm.source) {
      alert('Please fill in all required fields');
      return;
    }
    const selectedProduct = products.find(p => p.id === stockMovementForm.productId);
    if (!selectedProduct) {
      alert('Please select a valid product');
      return;
    }
    const newMovement: StockMovement = {
      id: `MOV-${Date.now()}`,
      date: stockMovementForm.date,
      productId: stockMovementForm.productId,
      productName: selectedProduct.name,
      sku: selectedProduct.sku,
      transactionType: stockMovementForm.transactionType,
      quantity: stockMovementForm.quantity,
      location: stockMovementForm.location,
      source: stockMovementForm.source,
      referenceId: stockMovementForm.referenceId,
      unitOfMeasure: selectedProduct.uom,
      reason: stockMovementForm.reason,
      batchDetails: stockMovementForm.batchDetails,
      serialDetails: stockMovementForm.serialDetails,
      attachment: stockMovementForm.attachment,
      enteredBy: "Current User",
      createdAt: new Date().toISOString()
    };
    setStockMovements(prev => [...prev, newMovement]);
    setShowStockMovementForm(false);
    setStockMovementForm({
      transactionType: 'Inward',
      source: 'Purchase',
      date: new Date().toISOString().split('T')[0]
    });
  };

  // Handle warehouse form submission
  const handleWarehouseSave = () => {
    if (!warehouseForm.name || !warehouseForm.address || !warehouseForm.country) {
      alert('Please fill in all required fields');
      return;
    }
    const newWarehouse: Warehouse = {
      id: `WH-${Date.now()}`,
      name: warehouseForm.name,
      address: warehouseForm.address,
      country: warehouseForm.country,
      contactPerson: warehouseForm.contactPerson,
      contactNumber: warehouseForm.contactNumber,
      status: warehouseForm.status || 'Active',
      isPrimary: warehouseForm.isPrimary || false,
      createdAt: new Date().toISOString()
    };
    setWarehouses(prev => [...prev, newWarehouse]);
    setShowWarehouseForm(false);
    setWarehouseForm({
      status: 'Active',
      isPrimary: false
    });
  };

  // Complete stock movement form with all sections
  const renderAddStockMovementForm = () => <Card className="max-w-6xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl text-primary">Add Stock Movement</CardTitle>
          </div>
          <Button variant="ghost" onClick={() => setShowStockMovementForm(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Basic Information Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <FieldTooltip tooltip="Date of stock change">
                <Label className="text-sm font-medium">Movement Date *</Label>
              </FieldTooltip>
              <Input type="date" value={stockMovementForm.date || ''} onChange={e => setStockMovementForm(prev => ({
              ...prev,
              date: e.target.value
            }))} />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Select product for movement">
                <Label className="text-sm font-medium">Product *</Label>
              </FieldTooltip>
              <Select value={stockMovementForm.productId} onValueChange={value => setStockMovementForm(prev => ({
              ...prev,
              productId: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products.filter(product => product.id).map(product => <SelectItem key={product.id} value={product.id!}>
                      {product.name} ({product.sku})
                    </SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Warehouse/store where change occurs">
                <Label className="text-sm font-medium">Location *</Label>
              </FieldTooltip>
              <Select value={stockMovementForm.location} onValueChange={value => setStockMovementForm(prev => ({
              ...prev,
              location: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {warehouses.map(warehouse => <SelectItem key={warehouse.id} value={warehouse.name}>
                      {warehouse.name}
                    </SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Type of stock change">
                <Label className="text-sm font-medium">Transaction Type *</Label>
              </FieldTooltip>
              <Select value={stockMovementForm.transactionType} onValueChange={(value: any) => setStockMovementForm(prev => ({
              ...prev,
              transactionType: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Inward">Inward</SelectItem>
                  <SelectItem value="Outward">Outward</SelectItem>
                  <SelectItem value="Adjustment">Adjustment</SelectItem>
                  <SelectItem value="Opening Stock">Opening Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Transaction Details Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Transaction Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <FieldTooltip tooltip="Number of units changed">
                <Label className="text-sm font-medium">Quantity *</Label>
              </FieldTooltip>
              <Input type="number" value={stockMovementForm.quantity || ''} onChange={e => setStockMovementForm(prev => ({
              ...prev,
              quantity: parseInt(e.target.value) || 0
            }))} placeholder="Enter quantity" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Predefined measurement unit">
                <Label className="text-sm font-medium">Unit of Measure</Label>
              </FieldTooltip>
              <Input value={stockMovementForm.productId ? products.find(p => p.id === stockMovementForm.productId)?.uom || '' : ''} disabled placeholder="Auto from Product Master" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Origin of stock change">
                <Label className="text-sm font-medium">Source *</Label>
              </FieldTooltip>
              <Select value={stockMovementForm.source} onValueChange={(value: any) => setStockMovementForm(prev => ({
              ...prev,
              source: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Purchase">Purchase</SelectItem>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="Return">Return</SelectItem>
                  <SelectItem value="Manual">Manual</SelectItem>
                  <SelectItem value="Inter-location Transfer">Inter-location Transfer</SelectItem>
                  <SelectItem value="Stock Audit">Stock Audit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="PO number, invoice number, or adjustment note">
                <Label className="text-sm font-medium">Reference ID</Label>
              </FieldTooltip>
              <Input value={stockMovementForm.referenceId || ''} onChange={e => setStockMovementForm(prev => ({
              ...prev,
              referenceId: e.target.value
            }))} placeholder="e.g., PO-001, INV-001" />
            </div>
          </div>
        </div>

        {/* Additional Information Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Additional Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <FieldTooltip tooltip="e.g., Damage, Customer Return">
                <Label className="text-sm font-medium">Reason / Note</Label>
              </FieldTooltip>
              <Textarea value={stockMovementForm.reason || ''} onChange={e => setStockMovementForm(prev => ({
              ...prev,
              reason: e.target.value
            }))} placeholder="Reason for stock movement or additional notes" className="h-20" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Batch tracking details if applicable">
                <Label className="text-sm font-medium">Batch Details</Label>
              </FieldTooltip>
              <Input value={stockMovementForm.batchDetails || ''} onChange={e => setStockMovementForm(prev => ({
              ...prev,
              batchDetails: e.target.value
            }))} placeholder="Batch number or details" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Serial number details if applicable">
                <Label className="text-sm font-medium">Serial Details</Label>
              </FieldTooltip>
              <Input value={stockMovementForm.serialDetails || ''} onChange={e => setStockMovementForm(prev => ({
              ...prev,
              serialDetails: e.target.value
            }))} placeholder="Serial numbers" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <FieldTooltip tooltip="Supporting document if any">
                <Label className="text-sm font-medium">Attachment Upload</Label>
              </FieldTooltip>
              <Input type="file" onChange={e => setStockMovementForm(prev => ({
              ...prev,
              attachment: e.target.files?.[0]?.name
            }))} />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button variant="outline" onClick={() => setShowStockMovementForm(false)}>
            Cancel
          </Button>
          <Button onClick={handleStockMovementSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Movement
          </Button>
        </div>
      </CardContent>
    </Card>;

  // Warehouse form component
  const renderAddWarehouseForm = () => <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl text-primary">Add Warehouse</CardTitle>
          </div>
          <Button variant="ghost" onClick={() => setShowWarehouseForm(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Basic Information Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <FieldTooltip tooltip="Unique name for location">
                <Label className="text-sm font-medium">Warehouse Name *</Label>
              </FieldTooltip>
              <Input value={warehouseForm.name || ''} onChange={e => setWarehouseForm(prev => ({
              ...prev,
              name: e.target.value
            }))} placeholder="Enter warehouse name" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Select country">
                <Label className="text-sm font-medium">Country *</Label>
              </FieldTooltip>
              <Select value={warehouseForm.country} onValueChange={value => setWarehouseForm(prev => ({
              ...prev,
              country: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="United States">United States</SelectItem>
                  <SelectItem value="Canada">Canada</SelectItem>
                  <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                  <SelectItem value="Germany">Germany</SelectItem>
                  <SelectItem value="France">France</SelectItem>
                  <SelectItem value="Australia">Australia</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <FieldTooltip tooltip="Street, city, state, postal code">
                <Label className="text-sm font-medium">Location Address *</Label>
              </FieldTooltip>
              <Textarea value={warehouseForm.address || ''} onChange={e => setWarehouseForm(prev => ({
              ...prev,
              address: e.target.value
            }))} placeholder="Complete address including street, city, state, postal code" className="h-20" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Name of manager">
                <Label className="text-sm font-medium">Contact Person</Label>
              </FieldTooltip>
              <Input value={warehouseForm.contactPerson || ''} onChange={e => setWarehouseForm(prev => ({
              ...prev,
              contactPerson: e.target.value
            }))} placeholder="Manager or contact person name" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Mobile or landline">
                <Label className="text-sm font-medium">Contact Number</Label>
              </FieldTooltip>
              <Input value={warehouseForm.contactNumber || ''} onChange={e => setWarehouseForm(prev => ({
              ...prev,
              contactNumber: e.target.value
            }))} placeholder="+1-555-0123" />
            </div>
          </div>
        </div>

        {/* Settings Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <FieldTooltip tooltip="Active / Inactive">
                <Label className="text-sm font-medium">Status *</Label>
              </FieldTooltip>
              <Select value={warehouseForm.status} onValueChange={(value: any) => setWarehouseForm(prev => ({
              ...prev,
              status: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Default location for stock allocation">
                <Label className="text-sm font-medium">Primary Warehouse</Label>
              </FieldTooltip>
              <div className="flex items-center space-x-2 pt-2">
                <Checkbox id="isPrimary" checked={warehouseForm.isPrimary || false} onCheckedChange={checked => setWarehouseForm(prev => ({
                ...prev,
                isPrimary: !!checked
              }))} />
                <Label htmlFor="isPrimary" className="text-sm">Is Primary Warehouse</Label>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button variant="outline" onClick={() => setShowWarehouseForm(false)}>
            Cancel
          </Button>
          <Button onClick={handleWarehouseSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Warehouse
          </Button>
        </div>
      </CardContent>
    </Card>;

  // Complete product form with all sections
  const renderAddProductForm = () => <Card className="max-w-6xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl text-primary">Add New Product</CardTitle>
          </div>
          <Button variant="ghost" onClick={() => setShowForm(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Basic Information Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <FieldTooltip tooltip="Unique identifier for this product/service">
                <Label className="text-sm font-medium">Product ID / SKU *</Label>
              </FieldTooltip>
              <Input value={productForm.sku || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              sku: e.target.value
            }))} placeholder="Auto-generate or enter manually" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Display name for staff/customers">
                <Label className="text-sm font-medium">Product Name *</Label>
              </FieldTooltip>
              <Input value={productForm.name || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              name: e.target.value
            }))} placeholder="Display name for customers/staff" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <FieldTooltip tooltip="Internal or customer-facing details">
                <Label className="text-sm font-medium">Product Description</Label>
              </FieldTooltip>
              <Textarea value={productForm.description || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              description: e.target.value
            }))} placeholder="Detailed description for internal/customer use" className="h-20" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Type of offering">
                <Label className="text-sm font-medium">Product Type *</Label>
              </FieldTooltip>
              <Select value={productForm.type} onValueChange={(value: any) => setProductForm(prev => ({
              ...prev,
              type: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Goods">Goods</SelectItem>
                  <SelectItem value="Service">Service</SelectItem>
                  <SelectItem value="Combo">Combo</SelectItem>
                  <SelectItem value="Subscription">Subscription</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Classification Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Classification</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <FieldTooltip tooltip="Broad classification e.g., Apparel, Electronics">
                <Label className="text-sm font-medium">Category *</Label>
              </FieldTooltip>
              <Select value={productForm.category} onValueChange={value => setProductForm(prev => ({
              ...prev,
              category: value,
              subcategory: ''
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(categorySubcategories).map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Narrower classification e.g., Shirts, Laptops">
                <Label className="text-sm font-medium">Subcategory</Label>
              </FieldTooltip>
              <Select value={productForm.subcategory} onValueChange={value => setProductForm(prev => ({
              ...prev,
              subcategory: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subcategory" />
                </SelectTrigger>
                <SelectContent>
                  {productForm.category && categorySubcategories[productForm.category as keyof typeof categorySubcategories]?.map(subcat => <SelectItem key={subcat} value={subcat}>{subcat}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Availability in the system">
                <Label className="text-sm font-medium">Status *</Label>
              </FieldTooltip>
              <Select value={productForm.status} onValueChange={(value: any) => setProductForm(prev => ({
              ...prev,
              status: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="Discontinued">Discontinued</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Specific type e.g., Polo Shirt, Formal Shirt">
                <Label className="text-sm font-medium">Variant / Type</Label>
              </FieldTooltip>
              <Input value={productForm.variant || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              variant: e.target.value
            }))} placeholder="e.g., Polo Shirt, Gaming Laptop" />
            </div>
          </div>
        </div>

        {/* Pricing & Units Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Pricing & Units</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <FieldTooltip tooltip="Measurement unit for product/service">
                <Label className="text-sm font-medium">Unit of Measure *</Label>
              </FieldTooltip>
              <Select value={productForm.uom} onValueChange={value => setProductForm(prev => ({
              ...prev,
              uom: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select UOM" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Piece">Piece</SelectItem>
                  <SelectItem value="Kg">Kg</SelectItem>
                  <SelectItem value="Gram">Gram</SelectItem>
                  <SelectItem value="Litre">Litre</SelectItem>
                  <SelectItem value="Millilitre">Millilitre</SelectItem>
                  <SelectItem value="Box">Box</SelectItem>
                  <SelectItem value="Carton">Carton</SelectItem>
                  <SelectItem value="Hour">Hour</SelectItem>
                  <SelectItem value="Day">Day</SelectItem>
                  <SelectItem value="Month">Month</SelectItem>
                  <SelectItem value="Session">Session</SelectItem>
                  <SelectItem value="Set">Set</SelectItem>
                  <SelectItem value="Custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Currency for unit cost and price">
                <Label className="text-sm font-medium">Currency *</Label>
              </FieldTooltip>
              <Select value={productForm.currency} onValueChange={value => setProductForm(prev => ({
              ...prev,
              currency: value
            }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="INR">INR</SelectItem>
                  <SelectItem value="CAD">CAD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Average procurement/manufacturing cost">
                <Label className="text-sm font-medium">Unit Cost *</Label>
              </FieldTooltip>
              <Input type="number" step="0.01" value={productForm.unitCost || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              unitCost: parseFloat(e.target.value) || 0
            }))} placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <FieldTooltip tooltip="Default selling price">
                <Label className="text-sm font-medium">Unit Price *</Label>
              </FieldTooltip>
              <Input type="number" step="0.01" value={productForm.unitPrice || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              unitPrice: parseFloat(e.target.value) || 0
            }))} placeholder="0.00" />
            </div>
          </div>
        </div>

        {/* Inventory Settings Section - Show only for Goods/Combo */}
        {(productForm.type === 'Goods' || productForm.type === 'Combo') && <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary border-b pb-2">Inventory Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="space-y-2">
                <FieldTooltip tooltip="Initial quantity at system start">
                  <Label className="text-sm font-medium">Opening Stock Qty</Label>
                </FieldTooltip>
                <Input type="number" value={productForm.openingStock || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              openingStock: parseInt(e.target.value) || 0
            }))} placeholder="0" />
              </div>
              <div className="space-y-2">
                <FieldTooltip tooltip="Quantity at which reorder alert triggers">
                  <Label className="text-sm font-medium">Reorder Level</Label>
                </FieldTooltip>
                <Input type="number" value={productForm.reorderLevel || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              reorderLevel: parseInt(e.target.value) || 0
            }))} placeholder="0" />
              </div>
              <div className="space-y-2">
                <FieldTooltip tooltip="Buffer quantity to avoid stockouts">
                  <Label className="text-sm font-medium">Safety Stock Qty</Label>
                </FieldTooltip>
                <Input type="number" value={productForm.safetyStock || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              safetyStock: parseInt(e.target.value) || 0
            }))} placeholder="0" />
              </div>
              <div className="space-y-2">
                <FieldTooltip tooltip="Average time to replenish stock">
                  <Label className="text-sm font-medium">Lead Time (Days)</Label>
                </FieldTooltip>
                <Input type="number" value={productForm.leadTime || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              leadTime: parseInt(e.target.value) || 0
            }))} placeholder="0" />
              </div>
            </div>
          </div>}

        {/* Tracking Options Section - Show only for Goods/Combo */}
        {(productForm.type === 'Goods' || productForm.type === 'Combo') && <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary border-b pb-2">Tracking Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="batchTracked" checked={productForm.isBatchTracked || false} onCheckedChange={checked => setProductForm(prev => ({
                ...prev,
                isBatchTracked: !!checked
              }))} />
                  <FieldTooltip tooltip="Tracks batches & expiry dates">
                    <Label htmlFor="batchTracked" className="text-sm font-medium">Is Batch Tracked</Label>
                  </FieldTooltip>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="serialised" checked={productForm.isSerialised || false} onCheckedChange={checked => setProductForm(prev => ({
                ...prev,
                isSerialised: !!checked
              }))} />
                  <FieldTooltip tooltip="Tracks unique serial numbers/IMEI">
                    <Label htmlFor="serialised" className="text-sm font-medium">Is Serialised</Label>
                  </FieldTooltip>
                </div>
              </div>
              <div className="space-y-2">
                <FieldTooltip tooltip="Default supplier for reorders">
                  <Label className="text-sm font-medium">Preferred Vendor</Label>
                </FieldTooltip>
                <Input value={productForm.preferredVendor || ''} onChange={e => setProductForm(prev => ({
              ...prev,
              preferredVendor: e.target.value
            }))} placeholder="Select vendor" />
              </div>
            </div>
          </div>}

        {/* Notes Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary border-b pb-2">Notes</h3>
          <div className="space-y-2">
            <FieldTooltip tooltip="Internal remarks or alerts">
              <Label className="text-sm font-medium">Notes</Label>
            </FieldTooltip>
            <Textarea value={productForm.notes || ''} onChange={e => setProductForm(prev => ({
            ...prev,
            notes: e.target.value
          }))} placeholder="Internal remarks or alerts" className="h-20" />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button variant="outline" onClick={() => setShowForm(false)}>
            Cancel
          </Button>
          <Button onClick={handleProductSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Product
          </Button>
        </div>
      </CardContent>
    </Card>;

  // Now define renderTabContent after all helper functions are declared
  const renderTabContent = () => {
    // Handle Contacts tabs
    if (activeSubCategory === 'customers') {
      return <ContactsModule activeView="customers" />;
    }
    if (activeSubCategory === 'vendors') {
      return <ContactsModule activeView="vendors" />;
    }

    // Handle Financial Operations - Sales
    if (activeSubCategory === 'sales') {
      return <FinancialOperations module="sales" activeTab={activeTab || "Quotations"} onTabChange={setActiveTab} level3ActiveTab={level3ActiveTab} onLevel3TabChange={setLevel3ActiveTab} documentSettings={documentSettings} />;
    }

    // Handle Financial Operations - Purchases
    if (activeSubCategory === 'purchases') {
      return <FinancialOperations module="purchases" activeTab={activeTab || "Purchase Orders"} onTabChange={setActiveTab} level3ActiveTab={level3ActiveTab} onLevel3TabChange={setLevel3ActiveTab} documentSettings={documentSettings} />;
    }

    // Handle Financial Operations - Payments
    if (activeSubCategory === 'payments') {
      return <FinancialOperations module="purchases" activeTab={activeTab || "Vendor Payments"} onTabChange={setActiveTab} level3ActiveTab={level3ActiveTab} onLevel3TabChange={setLevel3ActiveTab} documentSettings={documentSettings} />;
    }

    // Handle Financial Operations - Receipts
    if (activeSubCategory === 'receipts') {
      return <FinancialOperations module="sales" activeTab={activeTab || "Receipts"} onTabChange={setActiveTab} level3ActiveTab={level3ActiveTab} onLevel3TabChange={setLevel3ActiveTab} documentSettings={documentSettings} />;
    }

    // Handle Financial Operations - Journal
    if (activeSubCategory === 'journal') {
      return <FinancialOperations module="general-ledger" activeTab={activeTab || "Journal Entries"} onTabChange={setActiveTab} level3ActiveTab={level3ActiveTab} onLevel3TabChange={setLevel3ActiveTab} documentSettings={documentSettings} />;
    }

    // Handle Settings
    if (activeSubCategory === 'document-settings') {
      return <WorkbookSettings settings={documentSettings} onSettingsChange={setDocumentSettings} />;
    }

    // Handle Masters placeholder
    if (activeSubCategory === 'chart-of-accounts' || activeSubCategory === 'tax-setup' || activeSubCategory === 'payment-modes') {
      const titles: Record<string, string> = {
        'chart-of-accounts': 'Chart of Accounts',
        'tax-setup': 'Tax Setup',
        'payment-modes': 'Payment Modes',
      };
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-primary mb-2">{titles[activeSubCategory]}</h2>
            <p className="text-muted-foreground">This module is coming soon.</p>
          </div>
        </div>
      );
    }

    // Handle Products tab
    if (activeSubCategory === 'products') {
      return <>
          <div className="space-y-6">
            {renderProductKPIs()}
          
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/50 p-4 rounded-lg">
            <div className="flex flex-wrap items-center gap-2">
              <Select>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {Object.keys(categorySubcategories).map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Product Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="goods">Goods</SelectItem>
                  <SelectItem value="service">Service</SelectItem>
                  <SelectItem value="combo">Combo</SelectItem>
                  <SelectItem value="subscription">Subscription</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-[100px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="discontinued">Discontinued</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input className="pl-10 w-[200px]" placeholder="Search products..." />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={() => setShowForm(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Product / Service
              </Button>
              <Button variant="outline" className="gap-2">
                <Upload className="h-4 w-4" />
                Import
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
              <Button variant="outline" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Reports
              </Button>
            </div>
          </div>

          {/* Products Table */}
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Unit Cost</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map(product => <TableRow key={product.sku} className="cursor-pointer hover:bg-muted/50" onClick={() => {
                  setSelectedProduct(product);
                  setProductProfileOpen(true);
                }}>
                    <TableCell className="font-medium">{product.sku}</TableCell>
                    <TableCell>{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{product.type}</Badge>
                    </TableCell>
                    <TableCell>${product.unitCost?.toFixed(2)}</TableCell>
                    <TableCell>${product.unitPrice?.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={product.stock === "0" ? "destructive" : parseInt(product.stock || "0") <= (product.reorderLevel || 0) ? "secondary" : "default"}>
                        {product.stock}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={product.status === 'Active' ? 'default' : 'secondary'}>
                        {product.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{product.vendor || product.preferredVendor || '-'}</TableCell>
                    <TableCell onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => {
                        setSelectedProduct(product);
                        setProductProfileOpen(true);
                      }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>)}
              </TableBody>
            </Table>
          </Card>
        </div>

        <ProductServiceForm open={showForm} onClose={() => setShowForm(false)} onSaved={loadProducts} />
        <ProductProfile open={productProfileOpen} onOpenChange={setProductProfileOpen} product={selectedProduct} />
      </>;
    }

    // Handle Pricing tab
    if (activeSubCategory === 'pricing') {
      return <PriceListManagement />;
    }

    // Legacy pricing form (keeping for reference, but not reachable)
    if (false && activeSubCategory === 'pricing') {
      return <div className="space-y-6">
          {showPricingForm ? <Card className="max-w-6xl mx-auto">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-xl text-primary">Add Price List</CardTitle>
                  </div>
                  <Button variant="ghost" onClick={() => setShowPricingForm(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Basic Information Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-primary border-b pb-2">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <FieldTooltip tooltip="Name to identify this price list">
                        <Label className="text-sm font-medium">Price List Name *</Label>
                      </FieldTooltip>
                      <Input placeholder="e.g., Retail Pricing, Wholesale Rates" />
                    </div>
                    <div className="space-y-2">
                      <FieldTooltip tooltip="Currency in which prices are defined">
                        <Label className="text-sm font-medium">Currency *</Label>
                      </FieldTooltip>
                      <Select defaultValue="USD">
                        <SelectTrigger>
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="EUR">EUR</SelectItem>
                          <SelectItem value="GBP">GBP</SelectItem>
                          <SelectItem value="INR">INR</SelectItem>
                          <SelectItem value="CAD">CAD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <FieldTooltip tooltip="Active / Inactive / Scheduled">
                        <Label className="text-sm font-medium">Status *</Label>
                      </FieldTooltip>
                      <Select defaultValue="Active">
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Inactive">Inactive</SelectItem>
                          <SelectItem value="Scheduled">Scheduled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <FieldTooltip tooltip="Start date when this price list is valid">
                        <Label className="text-sm font-medium">Effective From Date *</Label>
                      </FieldTooltip>
                      <Input type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <FieldTooltip tooltip="Short internal explanation">
                        <Label className="text-sm font-medium">Description</Label>
                      </FieldTooltip>
                      <Textarea placeholder="Short internal explanation of this price list" className="h-20" />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <Button variant="outline" onClick={() => setShowPricingForm(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => {
                const newPriceList = {
                  id: `PL-${Date.now()}`,
                  name: "New Price List",
                  description: "Sample price list",
                  currency: "USD",
                  status: "Active" as const,
                  effectiveFrom: new Date().toISOString().split('T')[0],
                  applicableProducts: Math.floor(Math.random() * 100) + 10
                };
                setPriceLists(prev => [...prev, newPriceList]);
                setShowPricingForm(false);
              }}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Price List
                  </Button>
                </div>
              </CardContent>
            </Card> : <>
              {/* Action Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/50 p-4 rounded-lg">
                <div className="flex flex-wrap items-center gap-2">
                  <Select>
                    <SelectTrigger className="w-[160px]">
                      <SelectValue placeholder="Price List Name" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Price Lists</SelectItem>
                      <SelectItem value="retail">Retail Pricing</SelectItem>
                      <SelectItem value="wholesale">Wholesale Pricing</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Currencies</SelectItem>
                      <SelectItem value="usd">USD</SelectItem>
                      <SelectItem value="eur">EUR</SelectItem>
                      <SelectItem value="gbp">GBP</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger className="w-[100px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input className="pl-10 w-[200px]" placeholder="Search price lists..." />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={() => setShowPricingForm(true)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Price List
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Import
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Download className="h-4 w-4" />
                    Export
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Reports
                  </Button>
                </div>
              </div>

              {/* Pricing List Table */}
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Price List Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Applicable Products</TableHead>
                      <TableHead>Currency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Effective From</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {priceLists.map(priceList => <TableRow key={priceList.id}>
                        <TableCell className="font-medium">{priceList.name}</TableCell>
                        <TableCell className="text-muted-foreground">{priceList.description || '-'}</TableCell>
                        <TableCell>{priceList.applicableProducts}</TableCell>
                        <TableCell>{priceList.currency}</TableCell>
                        <TableCell>
                          <Badge variant={priceList.status === 'Active' ? 'default' : 'secondary'}>
                            {priceList.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{priceList.effectiveFrom}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>)}
                  </TableBody>
                </Table>
              </Card>
            </>}
        </div>;
    }

    // Handle Stock Movements tab
    if (activeSubCategory === 'stock-movements') {
      return <div className="space-y-6">
          {showStockMovementForm ? renderAddStockMovementForm() : <>
              {/* Action Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/50 p-4 rounded-lg">
                <div className="flex flex-wrap items-center gap-2">
                  <Select>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Date Range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Dates</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This Week</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Product Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="electronics">Electronics</SelectItem>
                      <SelectItem value="furniture">Furniture</SelectItem>
                      <SelectItem value="apparel">Apparel</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      {warehouses.map(warehouse => <SelectItem key={warehouse.id} value={warehouse.name}>
                          {warehouse.name}
                        </SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Transaction Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="inward">Inward</SelectItem>
                      <SelectItem value="outward">Outward</SelectItem>
                      <SelectItem value="adjustment">Adjustment</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select>
                    <SelectTrigger className="w-[100px]">
                      <SelectValue placeholder="Source" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sources</SelectItem>
                      <SelectItem value="purchase">Purchase</SelectItem>
                      <SelectItem value="sales">Sales</SelectItem>
                      <SelectItem value="return">Return</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input className="pl-10 w-[200px]" placeholder="Search movements..." />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={() => setShowStockMovementForm(true)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Stock Movement
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Import
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Download className="h-4 w-4" />
                    Export
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filter
                  </Button>
                </div>
              </div>

              {/* Stock Movement List Table */}
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Product Name (SKU)</TableHead>
                      <TableHead>Transaction Type</TableHead>
                      <TableHead>Quantity (In/Out)</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Reference ID</TableHead>
                      <TableHead>Entered By</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stockMovements.map(movement => <TableRow key={movement.id}>
                        <TableCell className="font-medium">{movement.date}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{movement.productName}</div>
                            <div className="text-sm text-muted-foreground">({movement.sku})</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={movement.transactionType === 'Inward' ? 'default' : movement.transactionType === 'Outward' ? 'secondary' : 'outline'}>
                            {movement.transactionType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className={movement.transactionType === 'Inward' ? 'text-green-600' : movement.transactionType === 'Outward' ? 'text-red-600' : 'text-yellow-600'}>
                            {movement.transactionType === 'Outward' && movement.quantity > 0 ? '-' : ''}{movement.quantity} {movement.unitOfMeasure}
                          </span>
                        </TableCell>
                        <TableCell>{movement.location}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{movement.source}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{movement.referenceId || '-'}</TableCell>
                        <TableCell className="text-muted-foreground">{movement.enteredBy}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>)}
                  </TableBody>
                </Table>
              </Card>
            </>}
        </div>;
    }

    // Handle Price Simulations tab
    if (activeSubCategory === 'price-simulations') {
      return <PriceSimulations products={products} />;
    }

    // Handle Reorder & Warehouses tab  
    if (activeSubCategory === 'reorder-warehouses') {
      // Calculate reorder alerts
      const reorderAlerts = products.filter(product => {
        const currentStock = parseInt(product.stock || '0');
        const reorderLevel = product.reorderLevel || 0;
        return currentStock <= reorderLevel && product.status === 'Active';
      }).map(product => {
        const currentStock = parseInt(product.stock || '0');
        const reorderLevel = product.reorderLevel || 0;
        const safetyStock = product.safetyStock || 0;
        const suggestedQty = Math.max(0, reorderLevel + safetyStock - currentStock);
        return {
          ...product,
          currentStock,
          suggestedQty,
          leadTime: product.leadTime || 0
        };
      });
      return <div className="space-y-6">
          {showWarehouseForm ? renderAddWarehouseForm() : <>
              {/* View Toggle */}
              <div className="flex items-center gap-4">
                <div className="flex items-center border rounded-lg p-1">
                  <Button variant={reorderView === 'alerts' ? 'default' : 'ghost'} size="sm" onClick={() => setReorderView('alerts')} className="gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Reorder Alerts
                  </Button>
                  <Button variant={reorderView === 'warehouses' ? 'default' : 'ghost'} size="sm" onClick={() => setReorderView('warehouses')} className="gap-2">
                    <Building className="h-4 w-4" />
                    Warehouse Management
                  </Button>
                </div>
              </div>

              {reorderView === 'alerts' ? <>
                  {/* Reorder Alerts Action Bar */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/50 p-4 rounded-lg">
                    <div className="flex flex-wrap items-center gap-2">
                      <Select>
                        <SelectTrigger className="w-[120px]">
                          <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          <SelectItem value="electronics">Electronics</SelectItem>
                          <SelectItem value="furniture">Furniture</SelectItem>
                          <SelectItem value="apparel">Apparel</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select>
                        <SelectTrigger className="w-[120px]">
                          <SelectValue placeholder="Location" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Locations</SelectItem>
                          {warehouses.map(warehouse => <SelectItem key={warehouse.id} value={warehouse.name}>
                              {warehouse.name}
                            </SelectItem>)}
                        </SelectContent>
                      </Select>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input className="pl-10 w-[200px]" placeholder="Search products..." />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" className="gap-2">
                        <Download className="h-4 w-4" />
                        Export
                      </Button>
                      <Button variant="outline" className="gap-2">
                        <BarChart3 className="h-4 w-4" />
                        Reports
                      </Button>
                    </div>
                  </div>

                  {/* Reorder Alerts Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg text-primary flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5" />
                        Reorder Alerts ({reorderAlerts.length} items)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {reorderAlerts.length > 0 ? <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Product Name (SKU)</TableHead>
                              <TableHead>Category</TableHead>
                              <TableHead>Location</TableHead>
                              <TableHead>Stock on Hand</TableHead>
                              <TableHead>Reorder Level</TableHead>
                              <TableHead>Preferred Vendor</TableHead>
                              <TableHead>Lead Time (Days)</TableHead>
                              <TableHead>Suggested Order Qty</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {reorderAlerts.map(product => <TableRow key={product.id}>
                                <TableCell>
                                  <div>
                                    <div className="font-medium">{product.name}</div>
                                    <div className="text-sm text-muted-foreground">({product.sku})</div>
                                  </div>
                                </TableCell>
                                <TableCell>{product.category}</TableCell>
                                <TableCell>Main Warehouse</TableCell>
                                <TableCell>
                                  <Badge variant="destructive">{product.currentStock}</Badge>
                                </TableCell>
                                <TableCell>{product.reorderLevel}</TableCell>
                                <TableCell className="text-muted-foreground">{product.preferredVendor || product.vendor || '-'}</TableCell>
                                <TableCell>{product.leadTime} days</TableCell>
                                <TableCell className="font-medium text-primary">{product.suggestedQty}</TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <Button size="sm" className="gap-1">
                                      <ShoppingCart className="h-3 w-3" />
                                      Create PO
                                    </Button>
                                    <Button variant="ghost" size="sm">
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>)}
                          </TableBody>
                        </Table> : <div className="text-center py-8 text-muted-foreground">
                          <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>No products below reorder level</p>
                        </div>}
                    </CardContent>
                  </Card>
                </> : <>
                  {/* Warehouse Management Action Bar */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/50 p-4 rounded-lg">
                    <div className="flex flex-wrap items-center gap-2">
                      <Select>
                        <SelectTrigger className="w-[100px]">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input className="pl-10 w-[200px]" placeholder="Search warehouses..." />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button onClick={() => setShowWarehouseForm(true)} className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add Warehouse
                      </Button>
                      <Button variant="outline" className="gap-2">
                        <Upload className="h-4 w-4" />
                        Import
                      </Button>
                      <Button variant="outline" className="gap-2">
                        <Download className="h-4 w-4" />
                        Export
                      </Button>
                      <Button variant="outline" className="gap-2">
                        <Filter className="h-4 w-4" />
                        Filter
                      </Button>
                    </div>
                  </div>

                  {/* Warehouse Management Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg text-primary flex items-center gap-2">
                        <Building className="h-5 w-5" />
                        Warehouse Management
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Warehouse Name</TableHead>
                            <TableHead>Location (City, State, Country)</TableHead>
                            <TableHead>Contact Person</TableHead>
                            <TableHead>Contact Number</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {warehouses.map(warehouse => <TableRow key={warehouse.id}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{warehouse.name}</span>
                                  {warehouse.isPrimary && <Badge variant="default" className="text-xs">Primary</Badge>}
                                </div>
                              </TableCell>
                              <TableCell className="text-muted-foreground">{warehouse.address}</TableCell>
                              <TableCell className="text-muted-foreground">{warehouse.contactPerson || '-'}</TableCell>
                              <TableCell className="text-muted-foreground">{warehouse.contactNumber || '-'}</TableCell>
                              <TableCell>
                                <Badge variant={warehouse.status === 'Active' ? 'default' : 'secondary'}>
                                  {warehouse.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button variant="ghost" size="sm">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm">
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>)}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </>}
            </>}
        </div>;
    }

    // Sample data for other tabs
    const sampleData = {
      "Sales Invoices": {
        title: "Sales Invoices Management",
        description: "Create, manage and track sales invoices",
        data: [{
          id: "INV-001",
          customer: "Acme Corp",
          amount: "$2,500.00",
          status: "Paid",
          date: "2024-01-15"
        }, {
          id: "INV-002",
          customer: "TechFlow Inc",
          amount: "$1,750.00",
          status: "Pending",
          date: "2024-01-16"
        }, {
          id: "INV-003",
          customer: "Global Solutions",
          amount: "$3,200.00",
          status: "Overdue",
          date: "2024-01-10"
        }],
        filters: ["Customer", "Status", "Date Range"],
        actions: ["Add Invoice", "Import", "Export", "Reports"]
      },
      "Customer Master": {
        title: "Customer Master Data",
        description: "Manage customer profiles and information",
        data: [{
          id: "CUST-001",
          name: "Acme Corp",
          email: "contact@acme.com",
          status: "Active",
          creditLimit: "$10,000"
        }, {
          id: "CUST-002",
          name: "TechFlow Inc",
          email: "info@techflow.com",
          status: "Active",
          creditLimit: "$15,000"
        }, {
          id: "CUST-003",
          name: "Global Solutions",
          email: "hello@global.com",
          status: "Inactive",
          creditLimit: "$8,000"
        }],
        filters: ["Status", "Credit Limit"],
        actions: ["Add Customer", "Import", "Export", "Reports"]
      }
    };
    const currentData = sampleData[activeTab as keyof typeof sampleData] || {
      title: activeTab || 'Unknown',
      description: `Manage ${(activeTab || 'unknown').toLowerCase()} data and operations`,
      data: [],
      filters: [],
      actions: []
    };
    const renderReorderDashboard = () => <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-primary">Reorder Dashboard</CardTitle>
            <p className="text-muted-foreground">Monitor low stock items and manage reordering</p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Product</th>
                    <th className="text-left p-2">Current Qty</th>
                    <th className="text-left p-2">Reorder Point</th>
                    <th className="text-left p-2">Suggested Qty</th>
                    <th className="text-left p-2">Preferred Vendor</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-2">Laptop Pro 15</td>
                    <td className="p-2">5</td>
                    <td className="p-2">10</td>
                    <td className="p-2">25</td>
                    <td className="p-2">Tech Supplies Co</td>
                    <td className="p-2">
                      <Button size="sm" className="bg-primary text-primary-foreground">Generate PO</Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>;

    // Default rendering for other tabs (non-products, non-pricing)
    return <div className="space-y-6">
        {/* Header */}
        <div className="text-center border-b pb-4">
          <h2 className="text-2xl font-bold text-primary">{currentData.title}</h2>
          <p className="text-muted-foreground mt-2">{currentData.description}</p>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-muted/50 p-4 rounded-lg">
          <div className="flex flex-wrap gap-2">
            {currentData.filters.map((filter, index) => <select key={index} className="px-3 py-1 border rounded text-sm">
                <option>All {filter}</option>
              </select>)}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input className="pl-10 w-40" placeholder="Search..." />
            </div>
          </div>
          <div className="flex gap-2">
            {currentData.actions.map((action, index) => <Button key={index} variant={index === 0 ? "default" : "outline"} size="sm" className="gap-1">
                {index === 0 && <Plus className="h-4 w-4" />}
                {index === 1 && <Upload className="h-4 w-4" />}
                {index === 2 && <Download className="h-4 w-4" />}
                {index === 3 && <BarChart3 className="h-4 w-4" />}
                {action}
              </Button>)}
          </div>
        </div>

        {/* Data Display */}
        {activeTab === "Reorder Dashboard" ? renderReorderDashboard() : <Card>
            <CardContent className="p-6">
              {currentData.data.length > 0 ? <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        {Object.keys(currentData.data[0]).map(key => <th key={key} className="text-left p-2 font-medium">
                            {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                          </th>)}
                        <th className="text-left p-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentData.data.map((item: any, index: number) => <tr key={index} className="border-b hover:bg-muted/50">
                          {Object.values(item).map((value: any, i: number) => <td key={i} className="p-2">
                              {typeof value === 'string' && value.includes('$') ? <span className="font-medium text-green-600">{value}</span> : value === 'Active' ? <Badge variant="default">{value}</Badge> : value === 'Inactive' ? <Badge variant="secondary">{value}</Badge> : value === 'Paid' ? <Badge variant="default">{value}</Badge> : value === 'Pending' ? <Badge variant="secondary">{value}</Badge> : value === 'Overdue' ? <Badge variant="destructive">{value}</Badge> : String(value)}
                            </td>)}
                          <td className="p-2">
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>)}
                    </tbody>
                  </table>
                </div> : <div className="text-center py-8 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No data available</p>
                </div>}
            </CardContent>
          </Card>}
      </div>;
  };
  return <div className="min-h-screen bg-background">
      {/* Top Navigation Bar */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
            <div className="h-6 w-px bg-border" />
            <h1 className="text-xl font-semibold text-foreground">Business Workbook</h1>
          </div>
          <div className="flex items-center gap-2">
            
            
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Left Sidebar */}
        <div className={`border-r bg-muted/30 transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-80'}`}>
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              {!sidebarCollapsed && <h2 className="font-semibold text-foreground">Navigation</h2>}
              <Button variant="ghost" size="sm" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
                <Menu className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-2">
              {Object.entries(workbookNavigation).map(([categoryId, category]) => {
              const Icon = category.icon;
              const isExpanded = expandedCategory === categoryId;
              return <div key={categoryId} className="space-y-1">
                    <Button variant={isExpanded ? "secondary" : "ghost"} className={`w-full justify-start gap-2 ${sidebarCollapsed ? 'px-2' : 'px-3'}`} onClick={() => toggleCategory(categoryId)}>
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      {!sidebarCollapsed && <>
                          <span className="text-xs font-medium flex-1 text-left">{category.title}</span>
                          {isExpanded ? <ChevronDown className="h-3 w-3 flex-shrink-0" /> : <ChevronRight className="h-3 w-3 flex-shrink-0" />}
                        </>}
                    </Button>

                    {isExpanded && !sidebarCollapsed && <div className="ml-6 space-y-1">
                        {Object.entries(category.subCategories).map(([subCategoryId, subCategory]) => <Button key={subCategoryId} variant={activeSubCategory === subCategoryId ? "secondary" : "ghost"} size="sm" className="w-full justify-start text-xs" onClick={() => selectSubCategory(subCategoryId)}>
                            {subCategory.title}
                          </Button>)}
                      </div>}
                  </div>;
            })}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden">
          <main className="h-full overflow-y-auto">
            <div className="p-6">
              {/* Level 3 Navigation - Show tabs for financial operations */}
              {(activeSubCategory === 'sales' || activeSubCategory === 'purchases' || activeSubCategory === 'payments' || activeSubCategory === 'receipts' || activeSubCategory === 'journal') && <div className="mb-6">
                  <div className="border-b">
                    <div className="flex space-x-1 overflow-x-auto">
                      {getCurrentSubCategoryTabs().map(tab => <Button key={tab} variant={activeTab === tab ? "default" : "ghost"} size="sm" onClick={() => {
                    setActiveTab(tab);
                    // Reset level3 tab when switching to Invoices
                    if (tab === "Invoices") {
                      setLevel3ActiveTab("Invoice List");
                    }
                  }} className="rounded-b-none whitespace-nowrap">
                          {tab}
                        </Button>)}
                    </div>
                  </div>
                </div>}
              
              {renderTabContent()}
            </div>
          </main>
        </div>
      </div>
      <Toaster />
    </div>;
};
export default Workbook;