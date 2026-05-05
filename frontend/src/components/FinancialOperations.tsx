import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Plus, Search, Download, Filter, Trash2, Edit, Eye, DollarSign, TrendingUp, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast as showToast } from "sonner";
import { generateExample, type DocumentSettings, type DocumentPrefix } from "./WorkbookSettings";
import type {
  SalesInvoice,
  Quotation,
  ProformaInvoice,
  SalesOrder,
  Receipt as CustomerReceipt,
  MiscIncome,
  PurchaseOrder,
  VendorBill,
  VendorPayment,
  Expense,
  JournalEntry,
  LineItem,
  SalesKPIs,
  PurchasesKPIs,
  GLKPIs
} from "@/types/financial";

interface FinancialOperationsProps {
  module: 'sales' | 'purchases' | 'general-ledger';
  activeTab: string;
  onTabChange?: (tab: string) => void;
  level3ActiveTab?: string;
  onLevel3TabChange?: (tab: string) => void;
  documentSettings?: DocumentSettings;
}

// Customer interface
interface Customer {
  id: string;
  customer_name: string;
  email?: string;
  phone_number?: string;
  billing_address?: string;
  shipping_address?: string;
  payment_terms?: string;
}

// Product interface
interface Product {
  id: string;
  product_id: string;
  name: string;
  unit_price?: number;
}

// Price list interfaces
interface PriceList {
  id: string;
  name: string;
  is_default: boolean;
}

interface PriceListItem {
  id: string;
  price_list_id: string;
  product_id: string;
  selling_price: number;
}

const FinancialOperations = ({ module, activeTab, level3ActiveTab, onLevel3TabChange, documentSettings }: FinancialOperationsProps) => {
  // Sample data for different document types
  const [quotations] = useState<Quotation[]>([
    {
      id: "QUO-001",
      quote_no: "QUO-001",
      customer_id: "CUST-001",
      customer_name: "Acme Corp",
      quote_date: "2024-01-15",
      valid_till: "2024-01-30",
      currency: "USD",
      line_items: [],
      subtotal: 899.90,
      tax_amount: 89.99,
      total: 989.89,
      status: "Sent",
      salesperson_name: "John Sales",
      created_at: "2024-01-15T10:00:00Z"
    }
  ]);

  const [proformaInvoices] = useState<ProformaInvoice[]>([
    {
      id: "PI-001",
      proforma_no: "PI-001",
      customer_id: "CUST-001",
      customer_name: "Acme Corp",
      proforma_date: "2024-01-15",
      currency: "USD",
      line_items: [],
      subtotal: 1499.90,
      tax_amount: 149.99,
      total: 1649.89,
      status: "Draft",
      created_at: "2024-01-15T10:00:00Z"
    }
  ]);

  const [salesOrders] = useState<SalesOrder[]>([
    {
      id: "SO-001",
      so_no: "SO-001",
      customer_id: "CUST-001",
      customer_name: "Acme Corp",
      so_date: "2024-01-15",
      expected_ship_date: "2024-01-25",
      currency: "USD",
      line_items: [],
      subtotal: 2499.90,
      tax_amount: 249.99,
      total: 2749.89,
      status: "Packed",
      created_at: "2024-01-15T10:00:00Z"
    }
  ]);

  const [salesInvoices] = useState<SalesInvoice[]>([
    {
      id: "INV-001",
      invoice_no: "INV-001",
      customer_id: "CUST-001",
      customer_name: "Acme Corp",
      invoice_date: "2024-01-15",
      due_date: "2024-02-14",
      currency: "USD",
      line_items: [],
      subtotal: 1999.90,
      tax_amount: 199.99,
      total: 2199.89,
      invoice_status: "unpaid",
      salesperson_name: "John Sales",
      created_at: "2024-01-15T10:00:00Z"
    }
  ]);

  const [receipts] = useState<CustomerReceipt[]>([
    {
      id: "REC-001",
      receipt_no: "REC-001",
      customer_id: "CUST-001",
      customer_name: "Acme Corp",
      date: "2024-01-20",
      currency: "USD",
      amount_received: 2199.89,
      mode: "Bank Transfer",
      deposit_to_account: "Main Bank",
      allocation: [],
      created_at: "2024-01-20T10:00:00Z"
    }
  ]);

  const [miscIncomes] = useState<MiscIncome[]>([
    {
      id: "MI-001",
      income_id: "MI-001",
      date: "2024-01-15",
      income_category: "Commission",
      description: "Advisory Services",
      amount: 5000.00,
      total_amount: 5000.00,
      status: "Received",
      created_at: "2024-01-15T10:00:00Z"
    }
  ]);

  const [purchaseOrders] = useState<PurchaseOrder[]>([
    {
      id: "PO-001",
      po_no: "PO-001",
      vendor_id: "VEN-001",
      vendor_name: "Tech Supplies Co",
      po_date: "2024-01-10",
      expected_delivery_date: "2024-01-20",
      currency: "USD",
      line_items: [],
      subtotal: 2250.00,
      tax_amount: 225.00,
      total: 2475.00,
      status: "Approved",
      created_at: "2024-01-10T09:00:00Z"
    }
  ]);

  const [vendorBills] = useState<VendorBill[]>([
    {
      id: "BILL-001",
      bill_no: "BILL-001",
      vendor_id: "VEN-001",
      vendor_name: "Tech Supplies Co",
      bill_date: "2024-01-15",
      due_date: "2024-02-14",
      currency: "USD",
      line_items: [],
      subtotal: 1500.00,
      tax_amount: 150.00,
      total: 1650.00,
      bill_status: "unpaid",
      created_at: "2024-01-15T10:00:00Z"
    }
  ]);

  const [vendorPayments] = useState<VendorPayment[]>([
    {
      id: "VP-001",
      payment_no: "VP-001",
      vendor_id: "VEN-001",
      vendor_name: "Tech Supplies Co",
      date: "2024-01-20",
      currency: "USD",
      amount_paid: 1650.00,
      mode: "Bank Transfer",
      pay_from_account: "Main Bank",
      allocation: [],
      created_at: "2024-01-20T10:00:00Z"
    }
  ]);

  const [expenses] = useState<Expense[]>([
    {
      id: "EXP-001",
      expense_id: "EXP-001",
      date: "2024-01-15",
      expense_category: "Office Supplies",
      description: "Stationery and materials",
      amount: 250.00,
      total_amount: 250.00,
      payment_mode: "Card",
      created_at: "2024-01-15T10:00:00Z"
    }
  ]);

  const [journalEntries] = useState<JournalEntry[]>([
    {
      id: "JE-001",
      journal_no: "JE-001",
      date: "2024-01-15",
      description: "Opening balance adjustment",
      journal_lines: [],
      total_debit: 10000.00,
      total_credit: 10000.00,
      status: "Posted",
      created_at: "2024-01-15T10:00:00Z"
    }
  ]);

  // Customer management for enhanced invoice
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    customer_name: '',
    email: '',
    phone_number: '',
    billing_address: '',
    shipping_address: ''
  });

  // Product and price list for enhanced invoice
  const [products, setProducts] = useState<Product[]>([]);
  const [priceLists, setPriceLists] = useState<PriceList[]>([]);
  const [selectedPriceList, setSelectedPriceList] = useState<string>('');
  const [priceListItems, setPriceListItems] = useState<PriceListItem[]>([]);

  // Invoice form state
  const [invoiceData, setInvoiceData] = useState({
    customer_id: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: '',
    currency: 'INR',
    payment_terms: 'Net 30',
  });

  const [lineItems, setLineItems] = useState<any[]>([{
    product_id: '',
    description: '',
    quantity: 1,
    unit: 'NONE',
    unit_price: 0,
    price_includes_tax: true,
    discount_percent: 0,
    discount_amount: 0,
    tax_percent: 0,
    tax_amount: 0,
    amount: 0
  }]);

  // Invoice-level additional fields
  const [invoiceDiscount, setInvoiceDiscount] = useState({ percent: 0, amount: 0 });
  const [transportation, setTransportation] = useState({ amount: 0, gst_percent: 18 });
  const [paymentTypes, setPaymentTypes] = useState<{ type: string; amount: number }[]>([{ type: 'Cash', amount: 0 }]);

  // Document number and T&C state
  const [docNumbers, setDocNumbers] = useState<Record<string, string>>({});
  const [docTerms, setDocTerms] = useState<Record<string, string>>({});

  // Map document type to settings key
  const getSettingsKey = (documentType: string): string => {
    const map: Record<string, string> = {
      'Invoice': 'invoice',
      'Quotation': 'quotation',
      'Proforma Invoice': 'proforma',
      'Sales Order': 'sales_order',
      'Purchase Order': 'purchase_order',
      'Vendor Bill': 'vendor_bill',
      'Receipt': 'receipt',
      'Vendor Payment': 'vendor_payment',
      'Expense': 'expense',
      'Journal Entry': 'journal',
    };
    return map[documentType] || 'invoice';
  };

  // Generate a document number from prefix settings
  const getGeneratedDocNumber = (documentType: string): string => {
    const key = getSettingsKey(documentType);
    const prefixConfig = documentSettings?.prefixes?.[key];
    if (prefixConfig) {
      return generateExample(prefixConfig);
    }
    return '';
  };

  // Get or initialize doc number for a document type
  const getDocNumber = (documentType: string): string => {
    if (docNumbers[documentType] !== undefined) return docNumbers[documentType];
    return getGeneratedDocNumber(documentType);
  };

  const setDocNumber = (documentType: string, value: string) => {
    setDocNumbers(prev => ({ ...prev, [documentType]: value }));
  };

  // Get or initialize T&C for a document type
  const getDocTerms = (documentType: string): string => {
    if (docTerms[documentType] !== undefined) return docTerms[documentType];
    const key = getSettingsKey(documentType);
    return documentSettings?.termsAndConditions?.[key] || '';
  };

  const setDocTermsValue = (documentType: string, value: string) => {
    setDocTerms(prev => ({ ...prev, [documentType]: value }));
  };

  // KPIs
  const salesKPIs: SalesKPIs = {
    openQuotations: 12,
    winRate30d: 65,
    openValue: 125780.50,
    aging7d: 8,
    outstandingAmount: 45230.00,
    overdueCount: 7,
    salesThisMonth: 89450.00,
    avgDaysToPay: 28,
    openProformas: 5,
    convertedThisMonth: 18,
    avgDaysToConvert: 12,
    openSOs: 9,
    openSOValue: 67890.00,
    toShipToday: 4,
    avgFulfillmentLeadTime: 3,
    receivedThisMonth: 52340.00,
    unappliedCount: 2,
    dso: 32,
    refunds30d: 1250.00,
    miscIncomeThisMonth: 12000.00,
    miscIncomeCount: 6,
    topCategories: ["Consulting", "Commission"],
    pendingReconciliation: 3
  };

  const purchasesKPIs: PurchasesKPIs = {
    openPOs: 15,
    openPOValue: 78450.25,
    toReceiveToday: 6,
    avgLeadTime: 7,
    unpaidBills: 23,
    overduePayments: 8,
    purchasesThisMonth: 56780.00,
    avgDaysToProcessBill: 5,
    paymentsThisMonth: 45230.00,
    cashOutflow: 51200.00,
    expensesThisMonth: 8970.00,
    pendingApprovals: 4,
    topExpenseCategories: ["Office Supplies", "Travel"]
  };

  const glKPIs: GLKPIs = {
    draftJournals: 5,
    pendingApprovals: 2,
    postedThisMonth: 23,
    totalAdjustments: 15670.00
  };

  // Load data for enhanced invoice
  useEffect(() => {
    loadCustomers();
    loadProducts();
    loadPriceLists();
  }, []);

  const loadCustomers = async () => {
    const userId = '2bf9c047-18af-44d8-84f9-746310128457';

    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('status', 'Active')
      .order('customer_name');

    if (error) {
      console.error('Error loading customers:', error);
      return;
    }

    setCustomers(data || []);
  };

  const loadProducts = async () => {
    const userId = '2bf9c047-18af-44d8-84f9-746310128457';

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('status', 'active')
      .order('name');

    if (error) {
      console.error('Error loading products:', error);
      return;
    }

    setProducts(data || []);
  };

  const loadPriceLists = async () => {
    const userId = '2bf9c047-18af-44d8-84f9-746310128457';

    const { data, error } = await supabase
      .from('price_lists')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error loading price lists:', error);
      return;
    }

    setPriceLists(data || []);

    const defaultList = data?.find((pl: any) => pl.is_default);
    if (defaultList) {
      setSelectedPriceList(defaultList.id);
      loadPriceListItems(defaultList.id);
    }
  };

  const loadPriceListItems = async (priceListId: string) => {
    const { data, error } = await supabase
      .from('price_list_items')
      .select('*, products(*)')
      .eq('price_list_id', priceListId);

    if (error) {
      console.error('Error loading price list items:', error);
      return;
    }

    setPriceListItems(data || []);
  };

  const handleAddCustomer = async () => {
    const userId = '2bf9c047-18af-44d8-84f9-746310128457';

    const { error } = await supabase
      .from('customers')
      .insert({
        user_id: userId,
        customer_id: `CUST${Date.now()}`,
        ...newCustomer
      });

    if (error) {
      showToast.error('Failed to add customer');
      return;
    }

    showToast.success('Customer added successfully');
    setShowAddCustomer(false);
    setNewCustomer({
      customer_name: '',
      email: '',
      phone_number: '',
      billing_address: '',
      shipping_address: ''
    });
    loadCustomers();
  };

  const handleProductSelect = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const priceItem = priceListItems.find(item => item.product_id === productId);
    const unitPrice = priceItem?.selling_price || product.unit_price || 0;

    const updatedItems = [...lineItems];
    updatedItems[index] = {
      ...updatedItems[index],
      product_id: productId,
      description: product.name,
      unit_price: unitPrice
    };
    
    const calculated = calculateLineAmount(updatedItems[index]);
    updatedItems[index].tax_amount = calculated.tax_amount;
    updatedItems[index].amount = calculated.amount;

    setLineItems(updatedItems);
  };

  const calculateLineAmount = (item: any) => {
    const subtotal = item.quantity * item.unit_price;
    const discountValue = item.discount_amount > 0 ? item.discount_amount : subtotal * (item.discount_percent / 100);
    const afterDiscount = subtotal - discountValue;
    
    // Calculate tax amount
    let taxAmount = 0;
    if (item.price_includes_tax) {
      // Extract tax from price
      taxAmount = afterDiscount - (afterDiscount / (1 + item.tax_percent / 100));
    } else {
      // Add tax on top
      taxAmount = afterDiscount * (item.tax_percent / 100);
    }
    
    return {
      discount_calculated: discountValue,
      tax_amount: taxAmount,
      amount: item.price_includes_tax ? afterDiscount : afterDiscount + taxAmount
    };
  };

  const handleLineItemChange = (index: number, field: string, value: any) => {
    const updatedItems = [...lineItems];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value
    };

    // Sync discount percent and amount
    const item = updatedItems[index];
    const subtotal = item.quantity * item.unit_price;
    
    if (field === 'discount_percent') {
      updatedItems[index].discount_amount = subtotal * (value / 100);
    } else if (field === 'discount_amount') {
      updatedItems[index].discount_percent = subtotal > 0 ? (value / subtotal) * 100 : 0;
    }

    const calculated = calculateLineAmount(updatedItems[index]);
    updatedItems[index].tax_amount = calculated.tax_amount;
    updatedItems[index].amount = calculated.amount;

    setLineItems(updatedItems);
  };

  const addLineItem = () => {
    setLineItems([...lineItems, {
      product_id: '',
      description: '',
      quantity: 1,
      unit: 'NONE',
      unit_price: 0,
      price_includes_tax: true,
      discount_percent: 0,
      discount_amount: 0,
      tax_percent: 0,
      tax_amount: 0,
      amount: 0
    }]);
  };

  const removeLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    const subtotal = lineItems.reduce((sum, item) => {
      return sum + (item.quantity * item.unit_price);
    }, 0);

    const lineDiscount = lineItems.reduce((sum, item) => {
      const itemSubtotal = item.quantity * item.unit_price;
      return sum + (item.discount_amount > 0 ? item.discount_amount : itemSubtotal * (item.discount_percent / 100));
    }, 0);

    const tax = lineItems.reduce((sum, item) => {
      return sum + (item.tax_amount || 0);
    }, 0);

    const lineTotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
    
    // Apply invoice-level discount
    const invoiceDiscountValue = invoiceDiscount.amount > 0 ? invoiceDiscount.amount : lineTotal * (invoiceDiscount.percent / 100);
    
    // Calculate transportation with GST
    const transportWithGST = transportation.amount * (1 + transportation.gst_percent / 100);
    
    const total = lineTotal - invoiceDiscountValue + transportWithGST;

    return { subtotal, lineTotal, discount: lineDiscount + invoiceDiscountValue, tax, total, transportWithGST };
  };

  // Render KPIs based on module
  const renderKPIs = () => {
    if (module === 'sales') {
      return (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Sales This Month</p>
                <p className="text-2xl font-bold">${salesKPIs.salesThisMonth.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Outstanding Amount</p>
                <p className="text-2xl font-bold">${salesKPIs.outstandingAmount.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-warning" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overdue Count</p>
                <p className="text-2xl font-bold">{salesKPIs.overdueCount}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Days to Pay</p>
                <p className="text-2xl font-bold">{salesKPIs.avgDaysToPay} days</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </Card>
        </div>
      );
    } else if (module === 'purchases') {
      return (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Purchases This Month</p>
                <p className="text-2xl font-bold">${purchasesKPIs.purchasesThisMonth.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Unpaid Bills</p>
                <p className="text-2xl font-bold">{purchasesKPIs.unpaidBills}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-warning" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overdue Payments</p>
                <p className="text-2xl font-bold">{purchasesKPIs.overduePayments}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expenses This Month</p>
                <p className="text-2xl font-bold">${purchasesKPIs.expensesThisMonth.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </Card>
        </div>
      );
    } else if (module === 'general-ledger') {
      return (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Draft Journals</p>
                <p className="text-2xl font-bold">{glKPIs.draftJournals}</p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Approvals</p>
                <p className="text-2xl font-bold">{glKPIs.pendingApprovals}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-warning" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Posted This Month</p>
                <p className="text-2xl font-bold">{glKPIs.postedThisMonth}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-success" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Adjustments</p>
                <p className="text-2xl font-bold">${glKPIs.totalAdjustments.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </Card>
        </div>
      );
    }
  };

  // Generic list renderer for document types
  const renderDocumentList = (documents: any[], columns: { key: string, label: string }[], documentType: string) => {
    return (
      <div className="space-y-4">
        {renderKPIs()}
        
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>{documentType} List</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button size="sm" onClick={() => onLevel3TabChange?.(`Add ${documentType}`)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add {documentType}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input className="pl-10" placeholder={`Search ${documentType.toLowerCase()}...`} />
              </div>
            </div>
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {columns.map(col => (
                      <TableHead key={col.key}>{col.label}</TableHead>
                    ))}
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">
                        No {documentType.toLowerCase()} found. Click "Add {documentType}" to create one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    documents.map((doc, index) => (
                      <TableRow key={index}>
                        {columns.map(col => (
                          <TableCell key={col.key}>
                            {col.key === 'status' || col.key === 'invoice_status' || col.key === 'bill_status' ? (
                              <Badge variant={
                                doc[col.key] === 'Sent' || doc[col.key] === 'Approved' || doc[col.key] === 'Packed' || doc[col.key] === 'Posted' ? 'default' :
                                doc[col.key] === 'unpaid' || doc[col.key] === 'Draft' ? 'secondary' : 'default'
                              }>
                                {doc[col.key]}
                              </Badge>
                            ) : col.key.includes('amount') || col.key.includes('total') || col.key.includes('subtotal') ? (
                              <span className="font-medium">${doc[col.key]?.toLocaleString()}</span>
                            ) : (
                              doc[col.key]
                            )}
                          </TableCell>
                        ))}
                        <TableCell>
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
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Enhanced invoice form (keeping your existing implementation)
  const renderInvoiceForm = () => {
    const totals = calculateTotals();
    
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Create New Invoice</h3>
          <div className="flex gap-2">
            <Button variant="outline">Save as Draft</Button>
            <Button>Save & Send</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="invoice_no">Invoice Number *</Label>
                <Input 
                  id="invoice_no" 
                  value={getDocNumber('Invoice')}
                  onChange={(e) => setDocNumber('Invoice', e.target.value)}
                  placeholder="Auto-generated"
                />
              </div>
              <div>
                <Label htmlFor="invoice_date">Invoice Date *</Label>
                <Input 
                  id="invoice_date" 
                  type="date" 
                  value={invoiceData.invoice_date}
                  onChange={(e) => setInvoiceData({...invoiceData, invoice_date: e.target.value})}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="customer">Customer *</Label>
                <Button 
                  variant="link" 
                  size="sm" 
                  className="h-auto p-0"
                  onClick={() => setShowAddCustomer(true)}
                >
                  + Add New
                </Button>
              </div>
              <Select 
                value={invoiceData.customer_id}
                onValueChange={(value) => {
                  setInvoiceData({...invoiceData, customer_id: value});
                  const customer = customers.find(c => c.id === value);
                  if (customer?.payment_terms) {
                    setInvoiceData(prev => ({...prev, payment_terms: customer.payment_terms || 'Net 30'}));
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map(customer => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.customer_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="billing_address">Billing Address</Label>
              <Textarea 
                id="billing_address" 
                placeholder="Customer billing address..."
                value={customers.find(c => c.id === invoiceData.customer_id)?.billing_address || ''}
                readOnly
                className="min-h-[100px]"
              />
            </div>
            <div>
              <Label htmlFor="shipping_address">Shipping Address</Label>
              <Textarea 
                id="shipping_address" 
                placeholder="Customer shipping address..."
                value={customers.find(c => c.id === invoiceData.customer_id)?.shipping_address || ''}
                readOnly
                className="min-h-[100px]"
              />
            </div>
          </div>
        </div>

        {/* Line Items Section */}
        <div className="space-y-4">
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="w-10 text-center">#</TableHead>
                  <TableHead className="min-w-[220px]">ITEM</TableHead>
                  <TableHead className="w-20 text-center">QTY</TableHead>
                  <TableHead className="w-20">UNIT</TableHead>
                  <TableHead className="w-28 text-right">PRICE</TableHead>
                  <TableHead className="w-20 text-center">DISC%</TableHead>
                  <TableHead className="w-24 text-right">DISC</TableHead>
                  <TableHead className="w-28">TAX</TableHead>
                  <TableHead className="w-24 text-right">TAX AMT</TableHead>
                  <TableHead className="w-28 text-right">AMOUNT</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lineItems.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="text-center text-muted-foreground text-sm py-2">{index + 1}</TableCell>
                    <TableCell className="py-2">
                      <Select
                        value={item.product_id}
                        onValueChange={(value) => handleProductSelect(index, value)}
                      >
                        <SelectTrigger className="h-9 border-0 shadow-none">
                          <SelectValue placeholder="Select item" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map(product => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.product_id} - {product.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Input 
                        type="text"
                        inputMode="numeric"
                        value={item.quantity || ''}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9.]/g, '');
                          handleLineItemChange(index, 'quantity', parseFloat(val) || 0);
                        }}
                        className="h-8 text-center border-0 shadow-none w-full [appearance:textfield]"
                      />
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Select
                        value={item.unit}
                        onValueChange={(value) => handleLineItemChange(index, 'unit', value)}
                      >
                        <SelectTrigger className="h-8 border-0 shadow-none text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NONE">NONE</SelectItem>
                          <SelectItem value="PCS">PCS</SelectItem>
                          <SelectItem value="FT">FT</SelectItem>
                          <SelectItem value="MTR">MTR</SelectItem>
                          <SelectItem value="KG">KG</SelectItem>
                          <SelectItem value="LTR">LTR</SelectItem>
                          <SelectItem value="BOX">BOX</SelectItem>
                          <SelectItem value="SET">SET</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Input 
                        type="text"
                        inputMode="decimal"
                        value={item.unit_price || ''}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9.]/g, '');
                          handleLineItemChange(index, 'unit_price', parseFloat(val) || 0);
                        }}
                        className="h-8 text-right border-0 shadow-none w-full [appearance:textfield]"
                      />
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Input 
                        type="text"
                        inputMode="decimal"
                        value={item.discount_percent || ''}
                        placeholder="0"
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9.]/g, '');
                          handleLineItemChange(index, 'discount_percent', parseFloat(val) || 0);
                        }}
                        className="h-8 text-center border-0 shadow-none w-full [appearance:textfield]"
                      />
                    </TableCell>
                    <TableCell className="py-2 px-1 text-right text-sm">
                      {(item.discount_amount || 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Select
                        value={item.tax_percent?.toString() || '0'}
                        onValueChange={(value) => handleLineItemChange(index, 'tax_percent', parseFloat(value))}
                      >
                        <SelectTrigger className="h-8 border-0 shadow-none text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Select</SelectItem>
                          <SelectItem value="5">GST@5%</SelectItem>
                          <SelectItem value="12">GST@12%</SelectItem>
                          <SelectItem value="18">GST@18%</SelectItem>
                          <SelectItem value="28">GST@28%</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="py-2 px-1 text-right text-sm">
                      {(item.tax_amount || 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="py-2 px-1 text-right font-medium text-sm">
                      {(item.amount || 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="py-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => removeLineItem(index)}
                        disabled={lineItems.length === 1}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {/* TOTAL row with Add Row button */}
                <TableRow className="bg-muted/30">
                  <TableCell className="py-2" colSpan={2}>
                    <Button variant="link" size="sm" className="text-primary p-0 h-auto" onClick={addLineItem}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Row
                    </Button>
                  </TableCell>
                  <TableCell className="py-2 text-center font-medium text-sm">{lineItems.reduce((sum, item) => sum + item.quantity, 0)}</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="py-2 text-right text-muted-foreground text-sm">TOTAL</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="py-2 text-right font-medium text-sm">{lineItems.reduce((sum, item) => sum + (item.discount_amount || 0), 0).toFixed(2)}</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="py-2 text-right font-medium text-sm">{lineItems.reduce((sum, item) => sum + (item.tax_amount || 0), 0).toFixed(2)}</TableCell>
                  <TableCell className="py-2 text-right font-semibold">{lineItems.reduce((sum, item) => sum + item.amount, 0).toFixed(2)}</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Bottom Section: Payment Type and Summary */}
          <div className="grid grid-cols-2 gap-8">
            {/* Left: Payment Type */}
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                {paymentTypes.map((pt, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Label className="text-sm text-muted-foreground whitespace-nowrap">Payment Type</Label>
                    <Select
                      value={pt.type}
                      onValueChange={(value) => {
                        const updated = [...paymentTypes];
                        updated[index].type = value;
                        setPaymentTypes(updated);
                      }}
                    >
                      <SelectTrigger className="w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="Cheque">Cheque</SelectItem>
                      </SelectContent>
                    </Select>
                    {paymentTypes.length > 1 && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 w-6 p-0"
                        onClick={() => setPaymentTypes(paymentTypes.filter((_, i) => i !== index))}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button 
                variant="link" 
                size="sm" 
                className="text-primary p-0 h-auto"
                onClick={() => setPaymentTypes([...paymentTypes, { type: 'Cash', amount: 0 }])}
              >
                + Add Payment type
              </Button>
            </div>

            {/* Right: Discount & Transportation */}
            <div className="space-y-3">
              {/* Invoice-level Discount */}
              <div className="flex items-center justify-end gap-2">
                <Label className="text-sm">Discount</Label>
                <div className="flex items-center border rounded-md">
                  <Input 
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={invoiceDiscount.percent || ''}
                    placeholder="%"
                    onChange={(e) => {
                      const percent = parseFloat(e.target.value) || 0;
                      const lineTotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
                      setInvoiceDiscount({ percent, amount: lineTotal * (percent / 100) });
                    }}
                    className="w-16 border-0 text-right"
                  />
                  <span className="px-2 text-muted-foreground">(%)</span>
                </div>
                <span className="text-muted-foreground">-</span>
                <div className="flex items-center border rounded-md">
                  <Input 
                    type="number"
                    min="0"
                    step="0.01"
                    value={invoiceDiscount.amount || ''}
                    placeholder="0"
                    onChange={(e) => {
                      const amount = parseFloat(e.target.value) || 0;
                      const lineTotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
                      setInvoiceDiscount({ percent: lineTotal > 0 ? (amount / lineTotal) * 100 : 0, amount });
                    }}
                    className="w-20 border-0 text-right"
                  />
                  <span className="px-2 text-muted-foreground">(₹)</span>
                </div>
              </div>

              {/* Transportation */}
              <div className="flex items-center justify-end gap-2">
                <div className="text-sm">
                  <span>Transportation</span>
                  <span className="text-xs text-muted-foreground ml-1">SAC: 9967 ✎</span>
                </div>
                <Input 
                  type="number"
                  min="0"
                  step="0.01"
                  value={transportation.amount || ''}
                  placeholder="0"
                  onChange={(e) => setTransportation({ ...transportation, amount: parseFloat(e.target.value) || 0 })}
                  className="w-24 text-right"
                />
                <Select
                  value={transportation.gst_percent.toString()}
                  onValueChange={(value) => setTransportation({ ...transportation, gst_percent: parseFloat(value) })}
                >
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No GST</SelectItem>
                    <SelectItem value="5">GST@5%</SelectItem>
                    <SelectItem value="12">GST@12%</SelectItem>
                    <SelectItem value="18">GST@18%</SelectItem>
                    <SelectItem value="28">GST@28%</SelectItem>
                  </SelectContent>
                </Select>
                <span className="w-16 text-right">{(transportation.amount * (1 + transportation.gst_percent / 100)).toFixed(0)}</span>
              </div>
            </div>
          </div>

          {/* Invoice Summary */}
          <div className="flex justify-end">
            <div className="w-80 space-y-2 border rounded-lg p-4 bg-muted/30">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>
                  {invoiceData.currency === 'INR' ? '₹' : invoiceData.currency === 'USD' ? '$' : '€'}
                  {totals.subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Discount:</span>
                <span className="text-destructive">
                  -{invoiceData.currency === 'INR' ? '₹' : invoiceData.currency === 'USD' ? '$' : '€'}
                  {totals.discount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tax:</span>
                <span>
                  {invoiceData.currency === 'INR' ? '₹' : invoiceData.currency === 'USD' ? '$' : '€'}
                  {totals.tax.toFixed(2)}
                </span>
              </div>
              {transportation.amount > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Transportation:</span>
                  <span>
                    {invoiceData.currency === 'INR' ? '₹' : invoiceData.currency === 'USD' ? '$' : '€'}
                    {totals.transportWithGST.toFixed(2)}
                  </span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total:</span>
                <span>
                  {invoiceData.currency === 'INR' ? '₹' : invoiceData.currency === 'USD' ? '$' : '€'}
                  {totals.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Terms & Conditions */}
        {getDocTerms('Invoice') !== '' && (
          <div className="space-y-2">
            <Label className="font-medium">Terms & Conditions</Label>
            <Textarea
              value={getDocTerms('Invoice')}
              onChange={(e) => setDocTermsValue('Invoice', e.target.value)}
              className="min-h-[80px]"
              placeholder="Enter terms & conditions..."
            />
          </div>
        )}

        {/* Add Customer Dialog */}
        <Dialog open={showAddCustomer} onOpenChange={setShowAddCustomer}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Customer</DialogTitle>
              <DialogDescription>Enter customer details</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="new_customer_name">Customer Name *</Label>
                <Input 
                  id="new_customer_name"
                  value={newCustomer.customer_name}
                  onChange={(e) => setNewCustomer({...newCustomer, customer_name: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="new_customer_email">Email</Label>
                <Input 
                  id="new_customer_email"
                  type="email"
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer({...newCustomer, email: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="new_customer_phone">Phone</Label>
                <Input 
                  id="new_customer_phone"
                  value={newCustomer.phone_number}
                  onChange={(e) => setNewCustomer({...newCustomer, phone_number: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="new_customer_billing">Billing Address</Label>
                <Textarea 
                  id="new_customer_billing"
                  value={newCustomer.billing_address}
                  onChange={(e) => setNewCustomer({...newCustomer, billing_address: e.target.value})}
                  className="min-h-[80px]"
                />
              </div>
              <div>
                <Label htmlFor="new_customer_shipping">Shipping Address</Label>
                <Textarea 
                  id="new_customer_shipping"
                  value={newCustomer.shipping_address}
                  onChange={(e) => setNewCustomer({...newCustomer, shipping_address: e.target.value})}
                  className="min-h-[80px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowAddCustomer(false)}>Cancel</Button>
                <Button onClick={handleAddCustomer} disabled={!newCustomer.customer_name}>
                  Add Customer
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  // Generic sales document form (for Quotation, Proforma Invoice, Sales Order)
  const renderSalesDocumentForm = (documentType: string) => {
    const totals = calculateTotals();
    
    const getLabels = () => {
      switch (documentType) {
        case 'Quotation':
          return { docNo: 'Quote Number', docDate: 'Quote Date', title: 'Create New Quotation' };
        case 'Proforma Invoice':
          return { docNo: 'Proforma Number', docDate: 'Proforma Date', title: 'Create New Proforma Invoice' };
        case 'Sales Order':
          return { docNo: 'SO Number', docDate: 'Order Date', title: 'Create New Sales Order' };
        default:
          return { docNo: 'Document Number', docDate: 'Date', title: `Create New ${documentType}` };
      }
    };
    
    const labels = getLabels();
    
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">{labels.title}</h3>
          <div className="flex gap-2">
            <Button variant="outline">Save as Draft</Button>
            <Button>Save & Send</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{labels.docNo} *</Label>
                <Input 
                  value={getDocNumber(documentType)}
                  onChange={(e) => setDocNumber(documentType, e.target.value)}
                  placeholder="Auto-generated"
                />
              </div>
              <div>
                <Label>{labels.docDate} *</Label>
                <Input 
                  type="date" 
                  value={invoiceData.invoice_date}
                  onChange={(e) => setInvoiceData({...invoiceData, invoice_date: e.target.value})}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <Label>Customer *</Label>
                <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setShowAddCustomer(true)}>
                  + Add New
                </Button>
              </div>
              <Select 
                value={invoiceData.customer_id}
                onValueChange={(value) => setInvoiceData({...invoiceData, customer_id: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map(customer => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.customer_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Billing Address</Label>
              <Textarea 
                placeholder="Customer billing address..."
                value={customers.find(c => c.id === invoiceData.customer_id)?.billing_address || ''}
                readOnly
                className="min-h-[100px]"
              />
            </div>
            <div>
              <Label>Shipping Address</Label>
              <Textarea 
                placeholder="Customer shipping address..."
                value={customers.find(c => c.id === invoiceData.customer_id)?.shipping_address || ''}
                readOnly
                className="min-h-[100px]"
              />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-4">
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="w-10 text-center">#</TableHead>
                  <TableHead className="min-w-[220px]">ITEM</TableHead>
                  <TableHead className="w-20 text-center">QTY</TableHead>
                  <TableHead className="w-20">UNIT</TableHead>
                  <TableHead className="w-28 text-right">PRICE</TableHead>
                  <TableHead className="w-20 text-center">DISC%</TableHead>
                  <TableHead className="w-24 text-right">DISC</TableHead>
                  <TableHead className="w-28">TAX</TableHead>
                  <TableHead className="w-24 text-right">TAX AMT</TableHead>
                  <TableHead className="w-28 text-right">AMOUNT</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lineItems.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="text-center text-muted-foreground text-sm py-2">{index + 1}</TableCell>
                    <TableCell className="py-2">
                      <Select value={item.product_id} onValueChange={(value) => handleProductSelect(index, value)}>
                        <SelectTrigger className="h-9 border-0 shadow-none">
                          <SelectValue placeholder="Select item" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map(product => (
                            <SelectItem key={product.id} value={product.id}>{product.product_id} - {product.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Input 
                        type="text" inputMode="numeric" value={item.quantity || ''}
                        onChange={(e) => { const val = e.target.value.replace(/[^0-9.]/g, ''); handleLineItemChange(index, 'quantity', parseFloat(val) || 0); }}
                        className="h-8 text-center border-0 shadow-none w-full [appearance:textfield]"
                      />
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Select value={item.unit} onValueChange={(value) => handleLineItemChange(index, 'unit', value)}>
                        <SelectTrigger className="h-8 border-0 shadow-none text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NONE">NONE</SelectItem>
                          <SelectItem value="PCS">PCS</SelectItem>
                          <SelectItem value="FT">FT</SelectItem>
                          <SelectItem value="MTR">MTR</SelectItem>
                          <SelectItem value="KG">KG</SelectItem>
                          <SelectItem value="LTR">LTR</SelectItem>
                          <SelectItem value="BOX">BOX</SelectItem>
                          <SelectItem value="SET">SET</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Input 
                        type="text" inputMode="decimal" value={item.unit_price || ''}
                        onChange={(e) => { const val = e.target.value.replace(/[^0-9.]/g, ''); handleLineItemChange(index, 'unit_price', parseFloat(val) || 0); }}
                        className="h-8 text-right border-0 shadow-none w-full [appearance:textfield]"
                      />
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Input 
                        type="text" inputMode="decimal" value={item.discount_percent || ''} placeholder="0"
                        onChange={(e) => { const val = e.target.value.replace(/[^0-9.]/g, ''); handleLineItemChange(index, 'discount_percent', parseFloat(val) || 0); }}
                        className="h-8 text-center border-0 shadow-none w-full [appearance:textfield]"
                      />
                    </TableCell>
                    <TableCell className="py-2 px-1 text-right text-sm">{(item.discount_amount || 0).toFixed(2)}</TableCell>
                    <TableCell className="py-2 px-1">
                      <Select value={item.tax_percent?.toString() || '0'} onValueChange={(value) => handleLineItemChange(index, 'tax_percent', parseFloat(value))}>
                        <SelectTrigger className="h-8 border-0 shadow-none text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Select</SelectItem>
                          <SelectItem value="5">GST@5%</SelectItem>
                          <SelectItem value="12">GST@12%</SelectItem>
                          <SelectItem value="18">GST@18%</SelectItem>
                          <SelectItem value="28">GST@28%</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="py-2 px-1 text-right text-sm">{(item.tax_amount || 0).toFixed(2)}</TableCell>
                    <TableCell className="py-2 px-1 text-right font-medium text-sm">{(item.amount || 0).toFixed(2)}</TableCell>
                    <TableCell className="py-2">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => removeLineItem(index)} disabled={lineItems.length === 1}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-muted/30">
                  <TableCell className="py-2" colSpan={2}>
                    <Button variant="link" size="sm" className="text-primary p-0 h-auto" onClick={addLineItem}>
                      <Plus className="h-4 w-4 mr-1" />Add Row
                    </Button>
                  </TableCell>
                  <TableCell className="py-2 text-center font-medium text-sm">{lineItems.reduce((sum, item) => sum + item.quantity, 0)}</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="py-2 text-right text-muted-foreground text-sm">TOTAL</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="py-2 text-right font-medium text-sm">{lineItems.reduce((sum, item) => sum + (item.discount_amount || 0), 0).toFixed(2)}</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="py-2 text-right font-medium text-sm">{lineItems.reduce((sum, item) => sum + (item.tax_amount || 0), 0).toFixed(2)}</TableCell>
                  <TableCell className="py-2 text-right font-semibold">{lineItems.reduce((sum, item) => sum + item.amount, 0).toFixed(2)}</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Summary Section */}
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                {paymentTypes.map((pt, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Label className="text-sm text-muted-foreground whitespace-nowrap">Payment Type</Label>
                    <Select value={pt.type} onValueChange={(value) => { const updated = [...paymentTypes]; updated[index].type = value; setPaymentTypes(updated); }}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="Cheque">Cheque</SelectItem>
                      </SelectContent>
                    </Select>
                    {paymentTypes.length > 1 && (
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setPaymentTypes(paymentTypes.filter((_, i) => i !== index))}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button variant="link" size="sm" className="text-primary p-0 h-auto" onClick={() => setPaymentTypes([...paymentTypes, { type: 'Cash', amount: 0 }])}>
                + Add Payment type
              </Button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-end gap-2">
                <Label className="text-sm">Discount</Label>
                <div className="flex items-center border rounded-md">
                  <Input type="number" min="0" max="100" step="0.01" value={invoiceDiscount.percent || ''} placeholder="%"
                    onChange={(e) => { const percent = parseFloat(e.target.value) || 0; const lineTotal = lineItems.reduce((sum, item) => sum + item.amount, 0); setInvoiceDiscount({ percent, amount: lineTotal * (percent / 100) }); }}
                    className="w-16 border-0 text-right"
                  />
                  <span className="px-2 text-muted-foreground">(%)</span>
                </div>
                <span className="text-muted-foreground">-</span>
                <div className="flex items-center border rounded-md">
                  <Input type="number" min="0" step="0.01" value={invoiceDiscount.amount || ''} placeholder="0"
                    onChange={(e) => { const amount = parseFloat(e.target.value) || 0; const lineTotal = lineItems.reduce((sum, item) => sum + item.amount, 0); setInvoiceDiscount({ percent: lineTotal > 0 ? (amount / lineTotal) * 100 : 0, amount }); }}
                    className="w-20 border-0 text-right"
                  />
                  <span className="px-2 text-muted-foreground">(₹)</span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <div className="text-sm"><span>Transportation</span><span className="text-xs text-muted-foreground ml-1">SAC: 9967 ✎</span></div>
                <Input type="number" min="0" step="0.01" value={transportation.amount || ''} placeholder="0"
                  onChange={(e) => setTransportation({ ...transportation, amount: parseFloat(e.target.value) || 0 })}
                  className="w-24 text-right"
                />
                <Select value={transportation.gst_percent.toString()} onValueChange={(value) => setTransportation({ ...transportation, gst_percent: parseFloat(value) })}>
                  <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No GST</SelectItem>
                    <SelectItem value="5">GST@5%</SelectItem>
                    <SelectItem value="12">GST@12%</SelectItem>
                    <SelectItem value="18">GST@18%</SelectItem>
                    <SelectItem value="28">GST@28%</SelectItem>
                  </SelectContent>
                </Select>
                <span className="w-16 text-right">{(transportation.amount * (1 + transportation.gst_percent / 100)).toFixed(0)}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="w-80 space-y-2 border rounded-lg p-4 bg-muted/30">
              <div className="flex justify-between text-sm"><span>Subtotal:</span><span>₹{totals.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span>Discount:</span><span className="text-destructive">-₹{totals.discount.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span>Tax:</span><span>₹{totals.tax.toFixed(2)}</span></div>
              {transportation.amount > 0 && <div className="flex justify-between text-sm"><span>Transportation:</span><span>₹{totals.transportWithGST.toFixed(2)}</span></div>}
              <Separator />
              <div className="flex justify-between font-semibold text-lg"><span>Total:</span><span>₹{totals.total.toFixed(2)}</span></div>
            </div>
          </div>
        </div>

        {/* Terms & Conditions */}
        {getDocTerms(documentType) !== '' && (
          <div className="space-y-2">
            <Label className="font-medium">Terms & Conditions</Label>
            <Textarea
              value={getDocTerms(documentType)}
              onChange={(e) => setDocTermsValue(documentType, e.target.value)}
              className="min-h-[80px]"
              placeholder="Enter terms & conditions..."
            />
          </div>
        )}

        <Dialog open={showAddCustomer} onOpenChange={setShowAddCustomer}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Customer</DialogTitle>
              <DialogDescription>Enter customer details</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div><Label>Customer Name *</Label><Input value={newCustomer.customer_name} onChange={(e) => setNewCustomer({...newCustomer, customer_name: e.target.value})} /></div>
              <div><Label>Email</Label><Input type="email" value={newCustomer.email} onChange={(e) => setNewCustomer({...newCustomer, email: e.target.value})} /></div>
              <div><Label>Phone</Label><Input value={newCustomer.phone_number} onChange={(e) => setNewCustomer({...newCustomer, phone_number: e.target.value})} /></div>
              <div><Label>Billing Address</Label><Textarea value={newCustomer.billing_address} onChange={(e) => setNewCustomer({...newCustomer, billing_address: e.target.value})} className="min-h-[80px]" /></div>
              <div><Label>Shipping Address</Label><Textarea value={newCustomer.shipping_address} onChange={(e) => setNewCustomer({...newCustomer, shipping_address: e.target.value})} className="min-h-[80px]" /></div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowAddCustomer(false)}>Cancel</Button>
                <Button onClick={handleAddCustomer} disabled={!newCustomer.customer_name}>Add Customer</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  // Generic purchase document form (for Purchase Order, Vendor Bill)
  const renderPurchaseDocumentForm = (documentType: string) => {
    const totals = calculateTotals();
    
    const getLabels = () => {
      switch (documentType) {
        case 'Purchase Order':
          return { docNo: 'PO Number', docDate: 'PO Date', title: 'Create New Purchase Order', entityLabel: 'Vendor' };
        case 'Vendor Bill':
          return { docNo: 'Bill Number', docDate: 'Bill Date', title: 'Create New Vendor Bill', entityLabel: 'Vendor' };
        default:
          return { docNo: 'Document Number', docDate: 'Date', title: `Create New ${documentType}`, entityLabel: 'Vendor' };
      }
    };
    
    const labels = getLabels();
    
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">{labels.title}</h3>
          <div className="flex gap-2">
            <Button variant="outline">Save as Draft</Button>
            <Button>Save</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{labels.docNo} *</Label>
                <Input 
                  value={getDocNumber(documentType)}
                  onChange={(e) => setDocNumber(documentType, e.target.value)}
                  placeholder="Auto-generated"
                />
              </div>
              <div>
                <Label>{labels.docDate} *</Label>
                <Input 
                  type="date" 
                  value={invoiceData.invoice_date}
                  onChange={(e) => setInvoiceData({...invoiceData, invoice_date: e.target.value})}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <Label>{labels.entityLabel} *</Label>
                <Button variant="link" size="sm" className="h-auto p-0">
                  + Add New
                </Button>
              </div>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select vendor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VEN-001">Tech Supplies Co</SelectItem>
                  <SelectItem value="VEN-002">Office Materials Ltd</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Billing Address</Label>
              <Textarea 
                placeholder="Vendor billing address..."
                readOnly
                className="min-h-[100px]"
              />
            </div>
            <div>
              <Label>Delivery Address</Label>
              <Textarea 
                placeholder="Delivery address..."
                className="min-h-[100px]"
              />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-4">
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="w-10 text-center">#</TableHead>
                  <TableHead className="min-w-[220px]">ITEM</TableHead>
                  <TableHead className="w-20 text-center">QTY</TableHead>
                  <TableHead className="w-20">UNIT</TableHead>
                  <TableHead className="w-28 text-right">PRICE</TableHead>
                  <TableHead className="w-20 text-center">DISC%</TableHead>
                  <TableHead className="w-24 text-right">DISC</TableHead>
                  <TableHead className="w-28">TAX</TableHead>
                  <TableHead className="w-24 text-right">TAX AMT</TableHead>
                  <TableHead className="w-28 text-right">AMOUNT</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lineItems.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="text-center text-muted-foreground text-sm py-2">{index + 1}</TableCell>
                    <TableCell className="py-2">
                      <Select value={item.product_id} onValueChange={(value) => handleProductSelect(index, value)}>
                        <SelectTrigger className="h-9 border-0 shadow-none">
                          <SelectValue placeholder="Select item" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map(product => (
                            <SelectItem key={product.id} value={product.id}>{product.product_id} - {product.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Input 
                        type="text" inputMode="numeric" value={item.quantity || ''}
                        onChange={(e) => { const val = e.target.value.replace(/[^0-9.]/g, ''); handleLineItemChange(index, 'quantity', parseFloat(val) || 0); }}
                        className="h-8 text-center border-0 shadow-none w-full [appearance:textfield]"
                      />
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Select value={item.unit} onValueChange={(value) => handleLineItemChange(index, 'unit', value)}>
                        <SelectTrigger className="h-8 border-0 shadow-none text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NONE">NONE</SelectItem>
                          <SelectItem value="PCS">PCS</SelectItem>
                          <SelectItem value="FT">FT</SelectItem>
                          <SelectItem value="MTR">MTR</SelectItem>
                          <SelectItem value="KG">KG</SelectItem>
                          <SelectItem value="LTR">LTR</SelectItem>
                          <SelectItem value="BOX">BOX</SelectItem>
                          <SelectItem value="SET">SET</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Input 
                        type="text" inputMode="decimal" value={item.unit_price || ''}
                        onChange={(e) => { const val = e.target.value.replace(/[^0-9.]/g, ''); handleLineItemChange(index, 'unit_price', parseFloat(val) || 0); }}
                        className="h-8 text-right border-0 shadow-none w-full [appearance:textfield]"
                      />
                    </TableCell>
                    <TableCell className="py-2 px-1">
                      <Input 
                        type="text" inputMode="decimal" value={item.discount_percent || ''} placeholder="0"
                        onChange={(e) => { const val = e.target.value.replace(/[^0-9.]/g, ''); handleLineItemChange(index, 'discount_percent', parseFloat(val) || 0); }}
                        className="h-8 text-center border-0 shadow-none w-full [appearance:textfield]"
                      />
                    </TableCell>
                    <TableCell className="py-2 px-1 text-right text-sm">{(item.discount_amount || 0).toFixed(2)}</TableCell>
                    <TableCell className="py-2 px-1">
                      <Select value={item.tax_percent?.toString() || '0'} onValueChange={(value) => handleLineItemChange(index, 'tax_percent', parseFloat(value))}>
                        <SelectTrigger className="h-8 border-0 shadow-none text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Select</SelectItem>
                          <SelectItem value="5">GST@5%</SelectItem>
                          <SelectItem value="12">GST@12%</SelectItem>
                          <SelectItem value="18">GST@18%</SelectItem>
                          <SelectItem value="28">GST@28%</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="py-2 px-1 text-right text-sm">{(item.tax_amount || 0).toFixed(2)}</TableCell>
                    <TableCell className="py-2 px-1 text-right font-medium text-sm">{(item.amount || 0).toFixed(2)}</TableCell>
                    <TableCell className="py-2">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => removeLineItem(index)} disabled={lineItems.length === 1}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-muted/30">
                  <TableCell className="py-2" colSpan={2}>
                    <Button variant="link" size="sm" className="text-primary p-0 h-auto" onClick={addLineItem}>
                      <Plus className="h-4 w-4 mr-1" />Add Row
                    </Button>
                  </TableCell>
                  <TableCell className="py-2 text-center font-medium text-sm">{lineItems.reduce((sum, item) => sum + item.quantity, 0)}</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="py-2 text-right text-muted-foreground text-sm">TOTAL</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="py-2 text-right font-medium text-sm">{lineItems.reduce((sum, item) => sum + (item.discount_amount || 0), 0).toFixed(2)}</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="py-2 text-right font-medium text-sm">{lineItems.reduce((sum, item) => sum + (item.tax_amount || 0), 0).toFixed(2)}</TableCell>
                  <TableCell className="py-2 text-right font-semibold">{lineItems.reduce((sum, item) => sum + item.amount, 0).toFixed(2)}</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Summary Section */}
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                {paymentTypes.map((pt, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Label className="text-sm text-muted-foreground whitespace-nowrap">Payment Type</Label>
                    <Select value={pt.type} onValueChange={(value) => { const updated = [...paymentTypes]; updated[index].type = value; setPaymentTypes(updated); }}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="Cheque">Cheque</SelectItem>
                      </SelectContent>
                    </Select>
                    {paymentTypes.length > 1 && (
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setPaymentTypes(paymentTypes.filter((_, i) => i !== index))}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button variant="link" size="sm" className="text-primary p-0 h-auto" onClick={() => setPaymentTypes([...paymentTypes, { type: 'Cash', amount: 0 }])}>
                + Add Payment type
              </Button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-end gap-2">
                <Label className="text-sm">Discount</Label>
                <div className="flex items-center border rounded-md">
                  <Input type="number" min="0" max="100" step="0.01" value={invoiceDiscount.percent || ''} placeholder="%"
                    onChange={(e) => { const percent = parseFloat(e.target.value) || 0; const lineTotal = lineItems.reduce((sum, item) => sum + item.amount, 0); setInvoiceDiscount({ percent, amount: lineTotal * (percent / 100) }); }}
                    className="w-16 border-0 text-right"
                  />
                  <span className="px-2 text-muted-foreground">(%)</span>
                </div>
                <span className="text-muted-foreground">-</span>
                <div className="flex items-center border rounded-md">
                  <Input type="number" min="0" step="0.01" value={invoiceDiscount.amount || ''} placeholder="0"
                    onChange={(e) => { const amount = parseFloat(e.target.value) || 0; const lineTotal = lineItems.reduce((sum, item) => sum + item.amount, 0); setInvoiceDiscount({ percent: lineTotal > 0 ? (amount / lineTotal) * 100 : 0, amount }); }}
                    className="w-20 border-0 text-right"
                  />
                  <span className="px-2 text-muted-foreground">(₹)</span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <Label className="text-sm">Transportation</Label>
                <div className="flex items-center border rounded-md">
                  <Input type="number" min="0" step="0.01" value={transportation.amount || ''} placeholder="0"
                    onChange={(e) => setTransportation({...transportation, amount: parseFloat(e.target.value) || 0})}
                    className="w-20 border-0 text-right"
                  />
                  <span className="px-2 text-muted-foreground">(₹)</span>
                </div>
                <Select value={transportation.gst_percent.toString()} onValueChange={(v) => setTransportation({...transportation, gst_percent: parseFloat(v)})}>
                  <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No GST</SelectItem>
                    <SelectItem value="5">GST@5%</SelectItem>
                    <SelectItem value="12">GST@12%</SelectItem>
                    <SelectItem value="18">GST@18%</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span>Line Total:</span>
                <span>₹{totals.lineTotal.toFixed(2)}</span>
              </div>
              {invoiceDiscount.amount > 0 && (
                <div className="flex justify-between text-sm text-red-600">
                  <span>Discount:</span>
                  <span>-₹{invoiceDiscount.amount.toFixed(2)}</span>
                </div>
              )}
              {transportation.amount > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Transportation:</span>
                  <span>₹{totals.transportWithGST.toFixed(2)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total:</span>
                <span>₹{totals.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Terms & Conditions */}
        {getDocTerms(documentType) !== '' && (
          <div className="space-y-2">
            <Label className="font-medium">Terms & Conditions</Label>
            <Textarea
              value={getDocTerms(documentType)}
              onChange={(e) => setDocTermsValue(documentType, e.target.value)}
              className="min-h-[80px]"
              placeholder="Enter terms & conditions..."
            />
          </div>
        )}
      </div>
    );
  }

  // Generic placeholder for "Add" forms
  const renderPlaceholderForm = (documentType: string) => {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="text-muted-foreground">
            <p className="text-lg mb-2">{documentType} Form</p>
            <p className="text-sm">Form coming soon...</p>
            <Button variant="outline" className="mt-4" onClick={() => onLevel3TabChange?.(`${documentType.split(' ')[0]} List`)}>
              Back to List
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Main content router
  const renderContent = () => {
    // Sales Module
    if (module === 'sales') {
      if (activeTab === 'Quotations') {
        if (level3ActiveTab === 'Add Quotation') {
          return renderSalesDocumentForm('Quotation');
        }
        return renderDocumentList(
          quotations,
          [
            { key: 'quote_no', label: 'Quote No' },
            { key: 'customer_name', label: 'Customer' },
            { key: 'quote_date', label: 'Date' },
            { key: 'valid_till', label: 'Valid Till' },
            { key: 'total', label: 'Total' },
            { key: 'status', label: 'Status' }
          ],
          'Quotation'
        );
      } else if (activeTab === 'Proforma Invoices') {
        if (level3ActiveTab === 'Add Proforma Invoice') {
          return renderSalesDocumentForm('Proforma Invoice');
        }
        return renderDocumentList(
          proformaInvoices,
          [
            { key: 'proforma_no', label: 'Proforma No' },
            { key: 'customer_name', label: 'Customer' },
            { key: 'issue_date', label: 'Issue Date' },
            { key: 'valid_till', label: 'Valid Till' },
            { key: 'total', label: 'Total' },
            { key: 'status', label: 'Status' }
          ],
          'Proforma Invoice'
        );
      } else if (activeTab === 'Sales Orders') {
        if (level3ActiveTab === 'Add Sales Order') {
          return renderSalesDocumentForm('Sales Order');
        }
        return renderDocumentList(
          salesOrders,
          [
            { key: 'so_no', label: 'SO No' },
            { key: 'customer_name', label: 'Customer' },
            { key: 'order_date', label: 'Order Date' },
            { key: 'expected_delivery_date', label: 'Expected Delivery' },
            { key: 'total', label: 'Total' },
            { key: 'status', label: 'Status' }
          ],
          'Sales Order'
        );
      } else if (activeTab === 'Invoices') {
        if (level3ActiveTab === 'Add Invoice') {
          return renderInvoiceForm();
        }
        return renderDocumentList(
          salesInvoices,
          [
            { key: 'invoice_no', label: 'Invoice No' },
            { key: 'customer_name', label: 'Customer' },
            { key: 'invoice_date', label: 'Invoice Date' },
            { key: 'due_date', label: 'Due Date' },
            { key: 'total', label: 'Total' },
            { key: 'invoice_status', label: 'Status' }
          ],
          'Invoice'
        );
      } else if (activeTab === 'Receipts') {
        if (level3ActiveTab === 'Add Receipt') {
          return renderPlaceholderForm('Add Receipt');
        }
        return renderDocumentList(
          receipts,
          [
            { key: 'receipt_no', label: 'Receipt No' },
            { key: 'customer_name', label: 'Customer' },
            { key: 'date', label: 'Date' },
            { key: 'amount_received', label: 'Amount' },
            { key: 'mode', label: 'Mode' }
          ],
          'Receipt'
        );
      } else if (activeTab === 'Misc Income') {
        if (level3ActiveTab === 'Add Misc Income') {
          return renderPlaceholderForm('Add Misc Income');
        }
        return renderDocumentList(
          miscIncomes,
          [
            { key: 'income_no', label: 'Income No' },
            { key: 'date', label: 'Date' },
            { key: 'category', label: 'Category' },
            { key: 'description', label: 'Description' },
            { key: 'amount', label: 'Amount' }
          ],
          'Misc Income'
        );
      }
    }
    
    // Purchases Module
    else if (module === 'purchases') {
      if (activeTab === 'Purchase Orders') {
        if (level3ActiveTab === 'Add Purchase Order') {
          return renderPurchaseDocumentForm('Purchase Order');
        }
        return renderDocumentList(
          purchaseOrders,
          [
            { key: 'po_no', label: 'PO No' },
            { key: 'vendor_name', label: 'Vendor' },
            { key: 'po_date', label: 'PO Date' },
            { key: 'expected_delivery_date', label: 'Expected Delivery' },
            { key: 'total', label: 'Total' },
            { key: 'status', label: 'Status' }
          ],
          'Purchase Order'
        );
      } else if (activeTab === 'Vendor Bills') {
        if (level3ActiveTab === 'Add Vendor Bill') {
          return renderPurchaseDocumentForm('Vendor Bill');
        }
        return renderDocumentList(
          vendorBills,
          [
            { key: 'bill_no', label: 'Bill No' },
            { key: 'vendor_name', label: 'Vendor' },
            { key: 'bill_date', label: 'Bill Date' },
            { key: 'due_date', label: 'Due Date' },
            { key: 'total', label: 'Total' },
            { key: 'payment_status', label: 'Status' }
          ],
          'Vendor Bill'
        );
      } else if (activeTab === 'Vendor Payments') {
        if (level3ActiveTab === 'Add Vendor Payment') {
          return renderPlaceholderForm('Add Vendor Payment');
        }
        return renderDocumentList(
          vendorPayments,
          [
            { key: 'payment_no', label: 'Payment No' },
            { key: 'vendor_name', label: 'Vendor' },
            { key: 'date', label: 'Date' },
            { key: 'amount_paid', label: 'Amount' },
            { key: 'mode', label: 'Mode' }
          ],
          'Vendor Payment'
        );
      } else if (activeTab === 'Expenses') {
        if (level3ActiveTab === 'Add Expense') {
          return renderPlaceholderForm('Add Expense');
        }
        return renderDocumentList(
          expenses,
          [
            { key: 'expense_no', label: 'Expense No' },
            { key: 'date', label: 'Date' },
            { key: 'category', label: 'Category' },
            { key: 'description', label: 'Description' },
            { key: 'amount', label: 'Amount' }
          ],
          'Expense'
        );
      }
    }
    
    // General Ledger Module
    else if (module === 'general-ledger') {
      if (activeTab === 'Journal Entries') {
        if (level3ActiveTab === 'Add Journal Entry') {
          return renderPlaceholderForm('Add Journal Entry');
        }
        return renderDocumentList(
          journalEntries,
          [
            { key: 'journal_no', label: 'Journal No' },
            { key: 'date', label: 'Date' },
            { key: 'description', label: 'Description' },
            { key: 'total_debit', label: 'Total Debit' },
            { key: 'total_credit', label: 'Total Credit' },
            { key: 'status', label: 'Status' }
          ],
          'Journal Entry'
        );
      }
    }

    return (
      <Card>
        <CardContent className="p-12 text-center">
          <p className="text-muted-foreground">Content for {activeTab} will appear here</p>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6">
      {/* Level 3 Tabs - List/Add toggle */}
      {activeTab && (
        <Tabs value={level3ActiveTab || `${activeTab.slice(0, -1)} List`} onValueChange={onLevel3TabChange} className="mb-6">
          <TabsList>
            <TabsTrigger value={`${activeTab.slice(0, -1)} List`}>
              {activeTab} List
            </TabsTrigger>
            <TabsTrigger value={`Add ${activeTab.slice(0, -1)}`}>
              Add {activeTab.slice(0, -1)}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      
      {renderContent()}
    </div>
  );
};

export default FinancialOperations;
