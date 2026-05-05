// Customer Types
export type GSTType = 'Unregistered' | 'Registered – Composition' | 'Registered – Regular';

export interface Customer {
  customer_id: string;
  customer_name: string;
  customer_type: 'B2B' | 'B2C' | 'Distributor' | 'Retailer' | 'Other';
  contact_person?: string;
  email?: string;
  phone_number?: string;
  billing_address?: string;
  shipping_address?: string;
  state?: string;
  gst_type: GSTType;
  gstin?: string;
  pan_number?: string;
  payment_terms?: 'Net 0' | 'Net 15' | 'Net 30' | 'Net 45' | 'Net 60';
  customer_group?: 'Regular' | 'New' | 'High Value' | 'Risky' | 'Test' | 'Custom';
  salesperson_id?: string;
  status: 'Active' | 'Inactive' | 'Blacklisted';
  credit_limit?: number;
  opening_balance?: number;
  opening_balance_type: 'To Collect' | 'To Pay';
  rating?: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

// Vendor Types
export interface Vendor {
  vendor_id: string;
  vendor_name: string;
  contact_person?: string;
  email?: string;
  phone_number?: string;
  address?: string;
  state?: string;
  vendor_type: 'Raw Material Supplier' | 'Finished Goods Supplier' | 'Service Provider' | 'Logistics' | 'Packaging Material' | 'Utility Provider' | 'Rental/Property Owner' | 'Marketing Agency' | 'IT Services / Software' | 'Professional Services (CA/Lawyer/Consultant)' | 'Office Supplies' | 'Freelancers' | 'Other (custom)';
  
  // GST & Legal
  gst_type: GSTType;
  gstin?: string;
  pan_number?: string;
  
  // Balance
  opening_balance?: number;
  opening_balance_type: 'To Collect' | 'To Pay';
  
  // Payment Preferences
  preferred_payment_mode?: 'Bank Transfer' | 'UPI' | 'Cheque' | 'Cash' | 'Credit Account' | 'Wallet / Gateway';
  upi_id?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
  payment_terms?: 'Advance' | 'Net 7' | 'Net 15' | 'Net 30' | 'Net 45' | 'Custom';
  
  // Ownership & Status
  internal_poc?: string;
  status: 'Active' | 'Inactive' | 'Blacklisted';
  rating?: 1 | 2 | 3 | 4 | 5;
  
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

// Salesperson/User Type
export interface Salesperson {
  id: string;
  name: string;
  email: string;
  department?: string;
  status: 'Active' | 'Inactive';
}

// Internal Team POC Type
export interface InternalPOC {
  id: string;
  name: string;
}

// Filter Types
export interface CustomerFilters {
  customer_type?: string;
  status?: string;
  state?: string;
  payment_terms?: string;
  customer_rating?: string;
  salesperson_id?: string;
  search?: string;
}

export interface VendorFilters {
  vendor_type?: string;
  status?: string;
  state?: string;
  payment_terms?: string;
  rating?: string;
  search?: string;
}

// KPI Types
export interface CustomerKPIs {
  activeCustomers: number;
  overdueReceivables: number | null;
  newThisMonth: number;
  avgCustomerRating: number;
}

export interface VendorKPIs {
  activeVendors: number;
  spendLast30Days: number | null;
  newThisMonth: number;
  avgVendorRating: number;
}

// Constants
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry', 'Other'
];

export const CUSTOMER_TYPES = ['B2B', 'B2C', 'Distributor', 'Retailer', 'Other'];

export const GST_TYPES: GSTType[] = ['Unregistered', 'Registered – Composition', 'Registered – Regular'];

export const VENDOR_TYPES = [
  'Raw Material Supplier', 'Finished Goods Supplier', 'Service Provider', 'Logistics',
  'Packaging Material', 'Utility Provider', 'Rental/Property Owner',
  'Marketing Agency', 'IT Services / Software', 'Professional Services (CA/Lawyer/Consultant)',
  'Office Supplies', 'Freelancers', 'Other (custom)'
];

export const VENDOR_PAYMENT_MODES = ['Bank Transfer', 'UPI', 'Cheque', 'Cash', 'Credit Account', 'Wallet / Gateway'];

export const CUSTOMER_PAYMENT_TERMS = ['Net 0', 'Net 15', 'Net 30', 'Net 45', 'Net 60'];

export const PAYMENT_TERMS = ['Advance', 'Net 7', 'Net 15', 'Net 30', 'Net 45', 'Net 60', 'Custom'];

export const CUSTOMER_GROUPS = ['Regular', 'New', 'High Value', 'Risky', 'Test', 'Custom'];

export const STATUS_OPTIONS = ['Active', 'Inactive', 'Blacklisted'];

export const RATING_OPTIONS = [1, 2, 3, 4, 5];

// GST State Codes mapping (first 2 digits of GSTIN)
export const GST_STATE_CODES: Record<string, string> = {
  '01': 'Jammu and Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '26': 'Dadra and Nagar Haveli and Daman and Diu',
  '27': 'Maharashtra',
  '28': 'Andhra Pradesh',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Andaman and Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
  '38': 'Ladakh'
};
