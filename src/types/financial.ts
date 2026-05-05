// ============================================================================
// FINANCIAL OPERATIONS DATA TYPES
// Comprehensive interfaces for Income and Expenses management
// ============================================================================

// Common types
export type Currency = 'USD' | 'EUR' | 'GBP' | 'INR' | 'CAD' | 'AUD';
export type PaymentMode = 'Cash' | 'Card' | 'UPI' | 'Bank Transfer' | 'Cheque' | 'Wallet';
export type PaymentTerms = 'Advance' | 'Net 7' | 'Net 15' | 'Net 30' | 'Net 45' | 'Net 60' | 'Custom';
export type DocumentStatus = 'Draft' | 'Sent' | 'Approved' | 'Rejected' | 'Cancelled' | 'Converted';
export type PaymentStatus = 'unpaid' | 'partially_paid' | 'paid' | 'overdue';

// Line Item interface (used across multiple documents)
export interface LineItem {
  id?: string;
  item_id: string;
  product_id?: string;
  product_description: string;
  hsn_sac?: string;
  uom: string;
  quantity: number;
  unit_price: number;
  discount_percent?: number;
  discount_amount?: number;
  tax_slab_percent?: number;
  tax_amount?: number;
  line_total: number;
  notes?: string;
}

// Address interface
export interface Address {
  street: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

// ============================================================================
// SALES INTERFACES
// ============================================================================

// Quotation
export interface Quotation {
  id?: string;
  quote_no: string;
  customer_id: string;
  customer_name?: string;
  quote_date: string;
  valid_till: string;
  currency: Currency;
  exchange_rate?: number;
  price_list?: string;
  salesperson_id?: string;
  salesperson_name?: string;
  payment_terms?: PaymentTerms;
  billing_address?: Address;
  shipping_address?: Address;
  line_items: LineItem[];
  subtotal: number;
  discount_amount?: number;
  shipping_amount?: number;
  tax_amount: number;
  total: number;
  round_off?: number;
  notes?: string;
  terms_conditions?: string;
  attachments?: string[];
  status: DocumentStatus;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

// Proforma Invoice
export interface ProformaInvoice {
  id?: string;
  proforma_no: string;
  customer_id: string;
  customer_name?: string;
  proforma_date: string;
  currency: Currency;
  exchange_rate?: number;
  price_list?: string;
  salesperson_id?: string;
  salesperson_name?: string;
  payment_terms?: PaymentTerms;
  billing_address?: Address;
  shipping_address?: Address;
  line_items: LineItem[];
  subtotal: number;
  discount_amount?: number;
  shipping_amount?: number;
  tax_amount: number;
  total: number;
  round_off?: number;
  notes?: string;
  terms_conditions?: string;
  attachments?: string[];
  status: DocumentStatus;
  converted_to_invoice_id?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

// Sales Order
export interface SalesOrder {
  id?: string;
  so_no: string;
  customer_id: string;
  customer_name?: string;
  so_date: string;
  expected_ship_date?: string;
  warehouse?: string;
  currency: Currency;
  exchange_rate?: number;
  price_list?: string;
  salesperson_id?: string;
  salesperson_name?: string;
  payment_terms?: PaymentTerms;
  billing_address?: Address;
  shipping_address?: Address;
  line_items: LineItem[];
  subtotal: number;
  discount_amount?: number;
  shipping_amount?: number;
  tax_amount: number;
  total: number;
  round_off?: number;
  notes?: string;
  terms_conditions?: string;
  attachments?: string[];
  status: DocumentStatus | 'Packed' | 'Shipped' | 'Delivered';
  stock_allocated?: boolean;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

// Sales Invoice
export interface SalesInvoice {
  id?: string;
  invoice_no: string;
  customer_id: string;
  customer_name?: string;
  invoice_date: string;
  due_date: string;
  currency: Currency;
  exchange_rate?: number;
  price_list?: string;
  salesperson_id?: string;
  salesperson_name?: string;
  payment_terms?: PaymentTerms;
  billing_address?: Address;
  shipping_address?: Address;
  line_items: LineItem[];
  subtotal: number;
  discount_amount?: number;
  shipping_amount?: number;
  tax_amount: number;
  total: number;
  round_off?: number;
  notes?: string;
  terms_conditions?: string;
  attachments?: string[];
  invoice_status: PaymentStatus;
  payment_date?: string;
  payment_mode?: PaymentMode;
  bank_account_id?: string;
  linked_cash_txn_id?: string;
  notes_internal?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

// Invoice Template
export interface InvoiceTemplate {
  id?: string;
  template_id: string;
  template_name: string;
  logo?: File | string;
  accent_color_hex?: string;
  header_style?: 'Minimal' | 'Classic' | 'Compact';
  show_seller_block?: boolean;
  show_buyer_block?: boolean;
  columns_visible?: string[];
  totals_block?: string[];
  footer_notes?: string;
  default_for?: 'All' | 'Customer Group' | 'Specific Customers';
  created_at?: string;
  updated_at?: string;
}

// Receipt (Customer Payment)
export interface Receipt {
  id?: string;
  receipt_no: string;
  customer_id: string;
  customer_name?: string;
  date: string;
  currency: Currency;
  exchange_rate?: number;
  amount_received: number;
  mode: PaymentMode;
  reference_no?: string;
  deposit_to_account: string;
  attachment?: string;
  allocation: ReceiptAllocation[];
  unallocated_amount?: number;
  created_by?: string;
  created_at?: string;
}

export interface ReceiptAllocation {
  invoice_id: string;
  invoice_no: string;
  invoice_amount: number;
  allocated_amount: number;
}

// Misc Income
export interface MiscIncome {
  id?: string;
  income_id: string;
  date: string;
  customer_id?: string;
  customer_name?: string;
  income_category: 'Interest' | 'Commission' | 'Refund' | 'Adjustment' | 'Misc';
  description?: string;
  amount: number;
  tax_slab_percent?: number;
  tax_amount?: number;
  total_amount: number;
  payment_mode?: PaymentMode;
  bank_account_id?: string;
  document_link?: string;
  notes?: string;
  status: 'Received' | 'Pending' | 'Reconciled';
  created_by?: string;
  created_at?: string;
}

// ============================================================================
// PURCHASES INTERFACES
// ============================================================================

// Purchase Order
export interface PurchaseOrder {
  id?: string;
  po_no: string;
  vendor_id: string;
  vendor_name?: string;
  po_date: string;
  expected_delivery_date?: string;
  warehouse?: string;
  currency: Currency;
  exchange_rate?: number;
  payment_terms?: PaymentTerms;
  billing_address?: Address;
  delivery_address?: Address;
  line_items: LineItem[];
  subtotal: number;
  discount_amount?: number;
  shipping_amount?: number;
  tax_amount: number;
  total: number;
  round_off?: number;
  notes?: string;
  terms_conditions?: string;
  attachments?: string[];
  status: DocumentStatus | 'Received' | 'Partially Received';
  approval_status?: 'Pending' | 'Approved' | 'Rejected';
  approved_by?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

// Vendor Bill
export interface VendorBill {
  id?: string;
  bill_no: string;
  vendor_bill_no?: string;
  vendor_id: string;
  vendor_name?: string;
  bill_date: string;
  due_date: string;
  po_reference?: string;
  currency: Currency;
  exchange_rate?: number;
  line_items: LineItem[];
  subtotal: number;
  discount_amount?: number;
  shipping_amount?: number;
  tax_amount: number;
  total: number;
  round_off?: number;
  notes?: string;
  attachments?: string[];
  bill_status: PaymentStatus;
  three_way_matching?: boolean;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

// Vendor Payment
export interface VendorPayment {
  id?: string;
  payment_no: string;
  vendor_id: string;
  vendor_name?: string;
  date: string;
  currency: Currency;
  exchange_rate?: number;
  amount_paid: number;
  mode: PaymentMode;
  reference_no?: string;
  pay_from_account: string;
  attachment?: string;
  allocation: PaymentAllocation[];
  created_by?: string;
  created_at?: string;
}

export interface PaymentAllocation {
  bill_id: string;
  bill_no: string;
  bill_amount: number;
  allocated_amount: number;
}

// Expense
export interface Expense {
  id?: string;
  expense_id: string;
  date: string;
  vendor_id?: string;
  vendor_name?: string;
  expense_category: string;
  description: string;
  amount: number;
  tax_slab_percent?: number;
  tax_amount?: number;
  total_amount: number;
  payment_mode: PaymentMode;
  bank_account_id?: string;
  receipt_attachment?: string;
  approval_status?: 'Pending' | 'Approved' | 'Rejected';
  approved_by?: string;
  notes?: string;
  created_by?: string;
  created_at?: string;
}

// ============================================================================
// GENERAL LEDGER INTERFACES
// ============================================================================

// Journal Entry
export interface JournalEntry {
  id?: string;
  journal_no: string;
  date: string;
  reference?: string;
  description: string;
  journal_lines: JournalLine[];
  total_debit: number;
  total_credit: number;
  status: 'Draft' | 'Posted' | 'Cancelled';
  approval_status?: 'Pending' | 'Approved' | 'Rejected';
  approved_by?: string;
  created_by?: string;
  created_at?: string;
  posted_at?: string;
}

export interface JournalLine {
  id?: string;
  account_id: string;
  account_name: string;
  description?: string;
  debit_amount?: number;
  credit_amount?: number;
}

// ============================================================================
// FILTER AND KPI INTERFACES
// ============================================================================

// Sales KPIs
export interface SalesKPIs {
  openQuotations: number;
  winRate30d: number;
  openValue: number;
  aging7d: number;
  outstandingAmount: number;
  overdueCount: number;
  salesThisMonth: number;
  avgDaysToPay: number;
  openProformas: number;
  convertedThisMonth: number;
  avgDaysToConvert: number;
  openSOs: number;
  openSOValue: number;
  toShipToday: number;
  avgFulfillmentLeadTime: number;
  receivedThisMonth: number;
  unappliedCount: number;
  dso: number;
  refunds30d: number;
  miscIncomeThisMonth: number;
  miscIncomeCount: number;
  topCategories: string[];
  pendingReconciliation: number;
}

// Purchases KPIs
export interface PurchasesKPIs {
  openPOs: number;
  openPOValue: number;
  toReceiveToday: number;
  avgLeadTime: number;
  unpaidBills: number;
  overduePayments: number;
  purchasesThisMonth: number;
  avgDaysToProcessBill: number;
  paymentsThisMonth: number;
  cashOutflow: number;
  expensesThisMonth: number;
  pendingApprovals: number;
  topExpenseCategories: string[];
}

// General Ledger KPIs
export interface GLKPIs {
  draftJournals: number;
  pendingApprovals: number;
  postedThisMonth: number;
  totalAdjustments: number;
}

// Customer Statement
export interface CustomerStatement {
  customer_id: string;
  customer_name: string;
  date_from: string;
  date_to: string;
  opening_balance: number;
  transactions: StatementTransaction[];
  closing_balance: number;
  aging_buckets: AgingBucket[];
}

export interface StatementTransaction {
  date: string;
  doc_type: 'Invoice' | 'Receipt' | 'Credit Note';
  doc_no: string;
  due_date?: string;
  debit: number;
  credit: number;
  running_balance: number;
}

export interface AgingBucket {
  range: string; // "0-30", "31-60", "61-90", ">90"
  amount: number;
}

// Level 3 Navigation Types
export interface Level3Tab {
  id: string;
  title: string;
  isActive?: boolean;
}