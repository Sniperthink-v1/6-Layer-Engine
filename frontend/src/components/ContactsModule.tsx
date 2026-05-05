import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { VendorProfile } from "./VendorProfile";
import { Users, Plus, Search, Download, Filter, Upload, Eye, Edit, Trash2, Info, Save, X, DollarSign, TrendingUp, Star, Building2, Phone, Mail, MapPin, CreditCard, Calendar, AlertTriangle, CheckCircle, IndianRupee, ArrowUpDown, ArrowUp, ArrowDown, ChevronDown } from "lucide-react";
import { Customer, Vendor, Salesperson, CustomerFilters, VendorFilters, CustomerKPIs, VendorKPIs, GSTType } from '@/types/contacts';
import { sampleCustomers, sampleVendors, sampleSalespersons } from '@/data/sampleContacts';
import { INDIAN_STATES, CUSTOMER_TYPES, VENDOR_TYPES, VENDOR_PAYMENT_MODES, CUSTOMER_PAYMENT_TERMS, PAYMENT_TERMS, CUSTOMER_GROUPS, STATUS_OPTIONS, RATING_OPTIONS, GST_TYPES, GST_STATE_CODES } from '@/types/contacts';
interface ContactsModuleProps {
  activeView: 'customers' | 'vendors';
}
type SortDirection = 'asc' | 'desc' | null;
type VendorSortField = 'vendor_id' | 'vendor_name' | 'vendor_type' | 'status' | 'rating' | 'opening_balance';
type CustomerSortField = 'customer_id' | 'customer_name' | 'customer_type' | 'status' | 'rating' | 'opening_balance';
export const ContactsModule = ({
  activeView
}: ContactsModuleProps) => {
  const {
    toast
  } = useToast();

  // State management
  const [customers, setCustomers] = useState<Customer[]>(sampleCustomers);
  const [vendors, setVendors] = useState<Vendor[]>(sampleVendors);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Customer | Vendor | null>(null);
  const [isViewOnly, setIsViewOnly] = useState(false);
  const [customerFilters, setCustomerFilters] = useState<CustomerFilters>({});
  const [vendorFilters, setVendorFilters] = useState<VendorFilters>({});
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [showQuickView, setShowQuickView] = useState(false);
  const [quickViewItem, setQuickViewItem] = useState<Customer | Vendor | null>(null);
  const [showVendorProfile, setShowVendorProfile] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  // Customer sorting state
  const [customerSortField, setCustomerSortField] = useState<CustomerSortField | null>(null);
  const [customerSortDirection, setCustomerSortDirection] = useState<SortDirection>(null);

  // Vendor sorting state
  const [vendorSortField, setVendorSortField] = useState<VendorSortField | null>(null);
  const [vendorSortDirection, setVendorSortDirection] = useState<SortDirection>(null);

  // Filter popover state
  const [showCustomerFilters, setShowCustomerFilters] = useState(false);
  const [showVendorFilters, setShowVendorFilters] = useState(false);

  // Form states
  const [customerForm, setCustomerForm] = useState<Partial<Customer>>({
    status: 'Active',
    customer_type: 'B2B',
    gst_type: 'Unregistered',
    payment_terms: 'Net 30',
    customer_group: 'Regular',
    opening_balance: 0,
    opening_balance_type: 'To Collect'
  });
  const [vendorForm, setVendorForm] = useState<Partial<Vendor>>({
    status: 'Active',
    vendor_type: 'Raw Material Supplier',
    gst_type: 'Unregistered',
    preferred_payment_mode: 'Bank Transfer',
    payment_terms: 'Net 30',
    opening_balance: 0,
    opening_balance_type: 'To Pay'
  });

  // Internal POC management
  const [internalPOCs, setInternalPOCs] = useState<string[]>(['Arun Mehta', 'Priya Gupta', 'Rahul Verma', 'Neha Sharma']);
  const [showAddPOC, setShowAddPOC] = useState(false);
  const [newPOCName, setNewPOCName] = useState('');

  // Helper functions
  const generateId = (type: 'customer' | 'vendor') => {
    const prefix = type === 'customer' ? 'CUST' : 'VEND';
    const existing = type === 'customer' ? customers : vendors;
    const nextNumber = existing.length + 1;
    return `${prefix}${nextNumber.toString().padStart(3, '0')}`;
  };
  const maskBankAccount = (accountNumber?: string) => {
    if (!accountNumber) return '';
    return '******' + accountNumber.slice(-4);
  };
  const validateGSTIN = (gstin: string): boolean => {
    if (!gstin) return true; // Optional field
    return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin);
  };
  const validatePAN = (pan: string): boolean => {
    if (!pan) return true; // Optional field
    return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan);
  };
  const validateIFSC = (ifsc: string): boolean => {
    if (!ifsc) return true; // Optional field
    return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);
  };

  // Derive State and PAN from GSTIN
  const deriveFromGSTIN = (gstin: string) => {
    if (!gstin || gstin.length < 15) return {
      state: '',
      pan: ''
    };
    const stateCode = gstin.substring(0, 2);
    const state = GST_STATE_CODES[stateCode] || '';
    const pan = gstin.substring(2, 12);
    return {
      state,
      pan
    };
  };

  // Handle GSTIN change with auto-derive
  const handleGSTINChange = (gstin: string) => {
    const upperGstin = gstin.toUpperCase();
    setCustomerForm(prev => {
      const newForm = {
        ...prev,
        gstin: upperGstin
      };
      if (upperGstin.length >= 12) {
        const {
          state,
          pan
        } = deriveFromGSTIN(upperGstin);
        if (state && !prev.state) {
          newForm.state = state;
        }
        if (pan && !prev.pan_number) {
          newForm.pan_number = pan;
        }
      }
      return newForm;
    });
  };

  // Calculate KPIs
  const customerKPIs = useMemo((): CustomerKPIs => {
    const filtered = customers.filter(c => {
      const matchesType = !customerFilters.customer_type || c.customer_type === customerFilters.customer_type;
      const matchesStatus = !customerFilters.status || c.status === customerFilters.status;
      const matchesState = !customerFilters.state || c.state === customerFilters.state;
      const matchesPaymentTerms = !customerFilters.payment_terms || c.payment_terms === customerFilters.payment_terms;
      const matchesSalesperson = !customerFilters.salesperson_id || c.salesperson_id === customerFilters.salesperson_id;
      const matchesSearch = !customerFilters.search || c.customer_name.toLowerCase().includes(customerFilters.search.toLowerCase()) || c.customer_id.toLowerCase().includes(customerFilters.search.toLowerCase()) || c.email?.toLowerCase().includes(customerFilters.search.toLowerCase()) || c.gstin?.toLowerCase().includes(customerFilters.search.toLowerCase()) || c.pan_number?.toLowerCase().includes(customerFilters.search.toLowerCase());
      return matchesType && matchesStatus && matchesState && matchesPaymentTerms && matchesSalesperson && matchesSearch;
    });
    const activeCustomers = filtered.filter(c => c.status === 'Active').length;
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const newThisMonth = filtered.filter(c => c.created_at && new Date(c.created_at) >= thisMonth).length;
    return {
      activeCustomers,
      overdueReceivables: null,
      // Placeholder for future AR integration
      newThisMonth,
      avgCustomerRating: 0 // Removed manual rating
    };
  }, [customers, customerFilters]);
  const vendorKPIs = useMemo((): VendorKPIs => {
    const filtered = vendors.filter(v => {
      const matchesType = !vendorFilters.vendor_type || v.vendor_type === vendorFilters.vendor_type;
      const matchesStatus = !vendorFilters.status || v.status === vendorFilters.status;
      const matchesState = !vendorFilters.state || v.state === vendorFilters.state;
      const matchesPaymentTerms = !vendorFilters.payment_terms || v.payment_terms === vendorFilters.payment_terms;
      const matchesSearch = !vendorFilters.search || v.vendor_name.toLowerCase().includes(vendorFilters.search.toLowerCase()) || v.vendor_id.toLowerCase().includes(vendorFilters.search.toLowerCase()) || v.email?.toLowerCase().includes(vendorFilters.search.toLowerCase()) || v.gstin?.toLowerCase().includes(vendorFilters.search.toLowerCase()) || v.pan_number?.toLowerCase().includes(vendorFilters.search.toLowerCase());
      return matchesType && matchesStatus && matchesState && matchesPaymentTerms && matchesSearch;
    });
    const activeVendors = filtered.filter(v => v.status === 'Active').length;
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const newThisMonth = filtered.filter(v => v.created_at && new Date(v.created_at) >= thisMonth).length;
    return {
      activeVendors,
      spendLast30Days: null,
      // Placeholder for future Bills/PO integration
      newThisMonth,
      avgVendorRating: 0 // Removed manual rating
    };
  }, [vendors, vendorFilters]);

  // Filter data based on current filters
  const filteredCustomers = useMemo(() => {
    let result = customers.filter(c => {
      const matchesType = !customerFilters.customer_type || c.customer_type === customerFilters.customer_type;
      const matchesStatus = !customerFilters.status || c.status === customerFilters.status;
      const matchesState = !customerFilters.state || c.state === customerFilters.state;
      const matchesPaymentTerms = !customerFilters.payment_terms || c.payment_terms === customerFilters.payment_terms;
      const matchesSalesperson = !customerFilters.salesperson_id || c.salesperson_id === customerFilters.salesperson_id;
      const matchesRating = !customerFilters.customer_rating || c.rating?.toString() === customerFilters.customer_rating;
      const matchesSearch = !customerFilters.search || c.customer_name.toLowerCase().includes(customerFilters.search.toLowerCase()) || c.customer_id.toLowerCase().includes(customerFilters.search.toLowerCase()) || c.email?.toLowerCase().includes(customerFilters.search.toLowerCase()) || c.gstin?.toLowerCase().includes(customerFilters.search.toLowerCase()) || c.pan_number?.toLowerCase().includes(customerFilters.search.toLowerCase());
      return matchesType && matchesStatus && matchesState && matchesPaymentTerms && matchesSalesperson && matchesRating && matchesSearch;
    });

    // Apply sorting
    if (customerSortField && customerSortDirection) {
      result = [...result].sort((a, b) => {
        let aVal: any, bVal: any;
        switch (customerSortField) {
          case 'customer_id':
            aVal = a.customer_id;
            bVal = b.customer_id;
            break;
          case 'customer_name':
            aVal = a.customer_name.toLowerCase();
            bVal = b.customer_name.toLowerCase();
            break;
          case 'customer_type':
            aVal = a.customer_type;
            bVal = b.customer_type;
            break;
          case 'status':
            aVal = a.status;
            bVal = b.status;
            break;
          case 'rating':
            aVal = a.rating || 0;
            bVal = b.rating || 0;
            break;
          case 'opening_balance':
            aVal = a.opening_balance || 0;
            bVal = b.opening_balance || 0;
            break;
          default:
            return 0;
        }
        if (aVal < bVal) return customerSortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return customerSortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [customers, customerFilters, customerSortField, customerSortDirection]);
  const filteredVendors = useMemo(() => {
    let result = vendors.filter(v => {
      const matchesType = !vendorFilters.vendor_type || v.vendor_type === vendorFilters.vendor_type;
      const matchesStatus = !vendorFilters.status || v.status === vendorFilters.status;
      const matchesState = !vendorFilters.state || v.state === vendorFilters.state;
      const matchesPaymentTerms = !vendorFilters.payment_terms || v.payment_terms === vendorFilters.payment_terms;
      const matchesRating = !vendorFilters.rating || v.rating?.toString() === vendorFilters.rating;
      const matchesSearch = !vendorFilters.search || v.vendor_name.toLowerCase().includes(vendorFilters.search.toLowerCase()) || v.vendor_id.toLowerCase().includes(vendorFilters.search.toLowerCase()) || v.email?.toLowerCase().includes(vendorFilters.search.toLowerCase()) || v.gstin?.toLowerCase().includes(vendorFilters.search.toLowerCase()) || v.pan_number?.toLowerCase().includes(vendorFilters.search.toLowerCase());
      return matchesType && matchesStatus && matchesState && matchesPaymentTerms && matchesRating && matchesSearch;
    });

    // Apply sorting
    if (vendorSortField && vendorSortDirection) {
      result = [...result].sort((a, b) => {
        let aVal: any, bVal: any;
        switch (vendorSortField) {
          case 'vendor_id':
            aVal = a.vendor_id;
            bVal = b.vendor_id;
            break;
          case 'vendor_name':
            aVal = a.vendor_name.toLowerCase();
            bVal = b.vendor_name.toLowerCase();
            break;
          case 'vendor_type':
            aVal = a.vendor_type;
            bVal = b.vendor_type;
            break;
          case 'status':
            aVal = a.status;
            bVal = b.status;
            break;
          case 'rating':
            aVal = a.rating || 0;
            bVal = b.rating || 0;
            break;
          case 'opening_balance':
            aVal = a.opening_balance || 0;
            bVal = b.opening_balance || 0;
            break;
          default:
            return 0;
        }
        if (aVal < bVal) return vendorSortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return vendorSortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [vendors, vendorFilters, vendorSortField, vendorSortDirection]);

  // Event handlers
  const handleAddNew = () => {
    setEditingItem(null);
    setIsViewOnly(false);
    if (activeView === 'customers') {
      setCustomerForm({
        status: 'Active',
        customer_type: 'B2B',
        gst_type: 'Unregistered',
        payment_terms: 'Net 30',
        customer_group: 'Regular',
        opening_balance: 0,
        opening_balance_type: 'To Collect'
      });
    } else {
      setVendorForm({
        status: 'Active',
        vendor_type: 'Raw Material Supplier',
        gst_type: 'Unregistered',
        preferred_payment_mode: 'Bank Transfer',
        payment_terms: 'Net 30',
        opening_balance: 0,
        opening_balance_type: 'To Pay'
      });
    }
    setShowForm(true);
  };
  const handleView = (item: Customer | Vendor) => {
    setEditingItem(item);
    setIsViewOnly(true);
    if (activeView === 'customers') {
      setCustomerForm(item as Customer);
    } else {
      setVendorForm(item as Vendor);
    }
    setShowForm(true);
  };
  const handleEdit = (item: Customer | Vendor) => {
    setEditingItem(item);
    setIsViewOnly(false);
    if (activeView === 'customers') {
      setCustomerForm(item as Customer);
    } else {
      setVendorForm(item as Vendor);
    }
    setShowForm(true);
  };
  const handleDeleteConfirm = (id: string) => {
    setItemToDelete(id);
    setDeleteDialogOpen(true);
  };
  const handleDelete = () => {
    if (!itemToDelete) return;
    if (activeView === 'customers') {
      const deletedCustomer = customers.find(c => c.customer_id === itemToDelete);
      setCustomers(prev => prev.filter(c => c.customer_id !== itemToDelete));
      toast({
        title: "Customer deleted",
        description: "Customer has been removed successfully",
        action: deletedCustomer ? <Button variant="outline" size="sm" onClick={() => {
          setCustomers(prev => [...prev, deletedCustomer]);
        }}>
            Undo (8s)
          </Button> : undefined
      });
    } else {
      const deletedVendor = vendors.find(v => v.vendor_id === itemToDelete);
      setVendors(prev => prev.filter(v => v.vendor_id !== itemToDelete));
      toast({
        title: "Vendor deleted",
        description: "Vendor has been removed successfully",
        action: deletedVendor ? <Button variant="outline" size="sm" onClick={() => {
          setVendors(prev => [...prev, deletedVendor]);
        }}>
            Undo (8s)
          </Button> : undefined
      });
    }
    setDeleteDialogOpen(false);
    setItemToDelete(null);
  };
  const handleCustomerSort = (field: CustomerSortField) => {
    if (customerSortField === field) {
      if (customerSortDirection === 'asc') {
        setCustomerSortDirection('desc');
      } else if (customerSortDirection === 'desc') {
        setCustomerSortField(null);
        setCustomerSortDirection(null);
      } else {
        setCustomerSortDirection('asc');
      }
    } else {
      setCustomerSortField(field);
      setCustomerSortDirection('asc');
    }
  };
  const handleVendorSort = (field: VendorSortField) => {
    if (vendorSortField === field) {
      if (vendorSortDirection === 'asc') {
        setVendorSortDirection('desc');
      } else if (vendorSortDirection === 'desc') {
        setVendorSortField(null);
        setVendorSortDirection(null);
      } else {
        setVendorSortDirection('asc');
      }
    } else {
      setVendorSortField(field);
      setVendorSortDirection('asc');
    }
  };
  const getCustomerSortIcon = (field: CustomerSortField) => {
    if (customerSortField !== field) return <ArrowUpDown className="h-4 w-4 ml-1" />;
    if (customerSortDirection === 'asc') return <ArrowUp className="h-4 w-4 ml-1" />;
    if (customerSortDirection === 'desc') return <ArrowDown className="h-4 w-4 ml-1" />;
    return <ArrowUpDown className="h-4 w-4 ml-1" />;
  };
  const getVendorSortIcon = (field: VendorSortField) => {
    if (vendorSortField !== field) return <ArrowUpDown className="h-4 w-4 ml-1" />;
    if (vendorSortDirection === 'asc') return <ArrowUp className="h-4 w-4 ml-1" />;
    if (vendorSortDirection === 'desc') return <ArrowDown className="h-4 w-4 ml-1" />;
    return <ArrowUpDown className="h-4 w-4 ml-1" />;
  };
  const clearCustomerFilters = () => {
    setCustomerFilters({});
  };
  const clearVendorFilters = () => {
    setVendorFilters({});
  };
  const activeCustomerFilterCount = Object.values(customerFilters).filter(v => v && v !== '').length;
  const activeVendorFilterCount = Object.values(vendorFilters).filter(v => v && v !== '').length;
  const handleSave = () => {
    if (activeView === 'customers') {
      // Validation
      if (!customerForm.customer_name || !customerForm.customer_type) {
        toast({
          title: "Validation Error",
          description: "Customer name and type are required",
          variant: "destructive"
        });
        return;
      }
      if (!customerForm.gst_type) {
        toast({
          title: "Validation Error",
          description: "GST Type is required",
          variant: "destructive"
        });
        return;
      }

      // Validate GSTIN if registered
      if (customerForm.gst_type !== 'Unregistered' && customerForm.gstin && !validateGSTIN(customerForm.gstin)) {
        toast({
          title: "Invalid GSTIN",
          description: "Please enter a valid 15-character GSTIN",
          variant: "destructive"
        });
        return;
      }
      if (customerForm.pan_number && !validatePAN(customerForm.pan_number)) {
        toast({
          title: "Invalid PAN",
          description: "Please enter a valid 10-character PAN",
          variant: "destructive"
        });
        return;
      }
      const customerData: Customer = {
        ...customerForm,
        customer_id: editingItem ? (editingItem as Customer).customer_id : generateId('customer'),
        customer_name: customerForm.customer_name!,
        customer_type: customerForm.customer_type!,
        gst_type: customerForm.gst_type!,
        status: customerForm.status!,
        opening_balance: customerForm.opening_balance || 0,
        opening_balance_type: customerForm.opening_balance_type || 'To Collect',
        created_at: editingItem ? (editingItem as Customer).created_at : new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      if (editingItem) {
        setCustomers(prev => prev.map(c => c.customer_id === customerData.customer_id ? customerData : c));
        toast({
          title: "Customer updated",
          description: "Customer information has been saved successfully"
        });
      } else {
        setCustomers(prev => [...prev, customerData]);
        toast({
          title: "Customer created",
          description: "New customer has been added successfully"
        });
      }
    } else {
      // Vendor validation
      if (!vendorForm.vendor_name || !vendorForm.vendor_type) {
        toast({
          title: "Validation Error",
          description: "Vendor name and type are required",
          variant: "destructive"
        });
        return;
      }
      if (!vendorForm.gst_type) {
        toast({
          title: "Validation Error",
          description: "GST Type is required",
          variant: "destructive"
        });
        return;
      }

      // Validate GSTIN if registered
      if (vendorForm.gst_type !== 'Unregistered' && vendorForm.gstin && !validateGSTIN(vendorForm.gstin)) {
        toast({
          title: "Invalid GSTIN",
          description: "Please enter a valid 15-character GSTIN",
          variant: "destructive"
        });
        return;
      }
      if (vendorForm.pan_number && !validatePAN(vendorForm.pan_number)) {
        toast({
          title: "Invalid PAN",
          description: "Please enter a valid 10-character PAN",
          variant: "destructive"
        });
        return;
      }
      if (vendorForm.bank_ifsc && !validateIFSC(vendorForm.bank_ifsc)) {
        toast({
          title: "Invalid IFSC",
          description: "Please enter a valid 11-character IFSC code",
          variant: "destructive"
        });
        return;
      }
      const vendorData: Vendor = {
        ...vendorForm,
        vendor_id: editingItem ? (editingItem as Vendor).vendor_id : generateId('vendor'),
        vendor_name: vendorForm.vendor_name!,
        vendor_type: vendorForm.vendor_type!,
        gst_type: vendorForm.gst_type!,
        status: vendorForm.status!,
        opening_balance: vendorForm.opening_balance || 0,
        opening_balance_type: vendorForm.opening_balance_type || 'To Pay',
        created_at: editingItem ? (editingItem as Vendor).created_at : new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      if (editingItem) {
        setVendors(prev => prev.map(v => v.vendor_id === vendorData.vendor_id ? vendorData : v));
        toast({
          title: "Vendor updated",
          description: "Vendor information has been saved successfully"
        });
      } else {
        setVendors(prev => [...prev, vendorData]);
        toast({
          title: "Vendor created",
          description: "New vendor has been added successfully"
        });
      }
    }
    setShowForm(false);
    setEditingItem(null);
  };
  const handleQuickView = (item: Customer | Vendor) => {
    if (activeView === 'vendors') {
      setSelectedVendor(item as Vendor);
      setShowVendorProfile(true);
    } else {
      setQuickViewItem(item);
      setShowQuickView(true);
    }
  };

  // Calculate display balance for form header
  const getDisplayBalance = () => {
    const amount = customerForm.opening_balance || 0;
    const type = customerForm.opening_balance_type || 'To Collect';
    if (amount === 0) return {
      text: '₹0',
      color: 'text-muted-foreground'
    };
    if (type === 'To Collect') {
      return {
        text: `₹${amount.toLocaleString()} To Collect`,
        color: 'text-green-600'
      };
    }
    return {
      text: `₹${amount.toLocaleString()} To Pay`,
      color: 'text-red-600'
    };
  };

  // Tooltip component for form fields
  const FieldTooltip = ({
    children,
    tooltip
  }: {
    children: React.ReactNode;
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

  // Render KPIs
  const renderKPIs = () => {
    if (activeView === 'customers') {
      return <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Customers</p>
                <p className="text-2xl font-bold text-primary">{customerKPIs.activeCustomers}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overdue Receivables</p>
                <p className="text-2xl font-bold text-destructive">
                  {customerKPIs.overdueReceivables !== null ? `₹${customerKPIs.overdueReceivables.toLocaleString()}` : '—'}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-destructive" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">New This Month</p>
                <p className="text-2xl font-bold text-green-600">{customerKPIs.newThisMonth}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </Card>
        </div>;
    } else {
      return <div className="grid grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Vendors</p>
                <p className="text-2xl font-bold text-primary">{vendorKPIs.activeVendors}</p>
              </div>
              <Building2 className="h-8 w-8 text-primary" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Spend (30 Days)</p>
                <p className="text-2xl font-bold text-orange-500">
                  {vendorKPIs.spendLast30Days !== null ? `₹${vendorKPIs.spendLast30Days.toLocaleString()}` : '—'}
                </p>
              </div>
              <CreditCard className="h-8 w-8 text-orange-500" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">New This Month</p>
                <p className="text-2xl font-bold text-green-600">{vendorKPIs.newThisMonth}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Vendor Rating</p>
                <p className="text-2xl font-bold text-primary">{vendorKPIs.avgVendorRating}</p>
              </div>
              <Star className="h-8 w-8 text-primary" />
            </div>
          </Card>
        </div>;
    }
  };

  // Render action bar
  const renderActionBar = () => <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder={`Search ${activeView}...`} className="pl-10 w-64" value={activeView === 'customers' ? customerFilters.search || '' : vendorFilters.search || ''} onChange={e => {
          if (activeView === 'customers') {
            setCustomerFilters(prev => ({
              ...prev,
              search: e.target.value
            }));
          } else {
            setVendorFilters(prev => ({
              ...prev,
              search: e.target.value
            }));
          }
        }} />
        </div>
        {activeView === 'vendors' ? <Popover open={showVendorFilters} onOpenChange={setShowVendorFilters}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="relative">
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {activeVendorFilterCount > 0 && <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs" variant="secondary">
                    {activeVendorFilterCount}
                  </Badge>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 bg-background border shadow-lg z-50" align="start">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Filter Vendors</h4>
                  {activeVendorFilterCount > 0 && <Button variant="ghost" size="sm" onClick={clearVendorFilters}>
                      Clear all
                    </Button>}
                </div>
                <div className="space-y-3">
                  <div>
                    <Label className="text-sm">Vendor Type</Label>
                    <Select value={vendorFilters.vendor_type || '__all__'} onValueChange={value => setVendorFilters(prev => ({
                  ...prev,
                  vendor_type: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All types" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        <SelectItem value="__all__">All types</SelectItem>
                        {VENDOR_TYPES.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">Status</Label>
                    <Select value={vendorFilters.status || '__all__'} onValueChange={value => setVendorFilters(prev => ({
                  ...prev,
                  status: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        <SelectItem value="__all__">All statuses</SelectItem>
                        {STATUS_OPTIONS.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">Rating</Label>
                    <Select value={vendorFilters.rating || '__all__'} onValueChange={value => setVendorFilters(prev => ({
                  ...prev,
                  rating: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All ratings" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        <SelectItem value="__all__">All ratings</SelectItem>
                        {[5, 4, 3, 2, 1].map(r => <SelectItem key={r} value={r.toString()}>
                            <div className="flex items-center gap-1">
                              {Array.from({
                          length: r
                        }).map((_, i) => <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />)}
                              {Array.from({
                          length: 5 - r
                        }).map((_, i) => <Star key={i} className="h-3 w-3 text-muted-foreground" />)}
                            </div>
                          </SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">State</Label>
                    <Select value={vendorFilters.state || '__all__'} onValueChange={value => setVendorFilters(prev => ({
                  ...prev,
                  state: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All states" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50 max-h-60">
                        <SelectItem value="__all__">All states</SelectItem>
                        {INDIAN_STATES.map(state => <SelectItem key={state} value={state}>{state}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">Payment Terms</Label>
                    <Select value={vendorFilters.payment_terms || '__all__'} onValueChange={value => setVendorFilters(prev => ({
                  ...prev,
                  payment_terms: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All terms" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        <SelectItem value="__all__">All terms</SelectItem>
                        {PAYMENT_TERMS.map(term => <SelectItem key={term} value={term}>{term}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover> : <Popover open={showCustomerFilters} onOpenChange={setShowCustomerFilters}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="relative">
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {activeCustomerFilterCount > 0 && <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs" variant="secondary">
                    {activeCustomerFilterCount}
                  </Badge>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 bg-background border shadow-lg z-50" align="start">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Filter Customers</h4>
                  {activeCustomerFilterCount > 0 && <Button variant="ghost" size="sm" onClick={clearCustomerFilters}>
                      Clear all
                    </Button>}
                </div>
                <div className="space-y-3">
                  <div>
                    <Label className="text-sm">Customer Type</Label>
                    <Select value={customerFilters.customer_type || '__all__'} onValueChange={value => setCustomerFilters(prev => ({
                  ...prev,
                  customer_type: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All types" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        <SelectItem value="__all__">All types</SelectItem>
                        {CUSTOMER_TYPES.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">Status</Label>
                    <Select value={customerFilters.status || '__all__'} onValueChange={value => setCustomerFilters(prev => ({
                  ...prev,
                  status: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        <SelectItem value="__all__">All statuses</SelectItem>
                        {STATUS_OPTIONS.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">Rating</Label>
                    <Select value={customerFilters.customer_rating || '__all__'} onValueChange={value => setCustomerFilters(prev => ({
                  ...prev,
                  customer_rating: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All ratings" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        <SelectItem value="__all__">All ratings</SelectItem>
                        {[5, 4, 3, 2, 1].map(r => <SelectItem key={r} value={r.toString()}>
                            <div className="flex items-center gap-1">
                              {Array.from({
                          length: r
                        }).map((_, i) => <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />)}
                              {Array.from({
                          length: 5 - r
                        }).map((_, i) => <Star key={i} className="h-3 w-3 text-muted-foreground" />)}
                            </div>
                          </SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">State</Label>
                    <Select value={customerFilters.state || '__all__'} onValueChange={value => setCustomerFilters(prev => ({
                  ...prev,
                  state: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All states" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50 max-h-60">
                        <SelectItem value="__all__">All states</SelectItem>
                        {INDIAN_STATES.map(state => <SelectItem key={state} value={state}>{state}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">Payment Terms</Label>
                    <Select value={customerFilters.payment_terms || '__all__'} onValueChange={value => setCustomerFilters(prev => ({
                  ...prev,
                  payment_terms: value === '__all__' ? undefined : value
                }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="All terms" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        <SelectItem value="__all__">All terms</SelectItem>
                        {CUSTOMER_PAYMENT_TERMS.map(term => <SelectItem key={term} value={term}>{term}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm">
          <Upload className="h-4 w-4 mr-2" />
          Import
        </Button>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
        <Button onClick={handleAddNew}>
          <Plus className="h-4 w-4 mr-2" />
          Add New
        </Button>
      </div>
    </div>;

  // Render star rating
  const renderStarRating = (rating: number | undefined) => {
    const r = rating || 0;
    return <div className="flex items-center gap-0.5">
        {Array.from({
        length: 5
      }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />)}
      </div>;
  };

  // Render table
  const renderTable = () => {
    if (activeView === 'customers') {
      return <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleCustomerSort('customer_id')}>
                  Customer ID {getCustomerSortIcon('customer_id')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleCustomerSort('customer_name')}>
                  Name {getCustomerSortIcon('customer_name')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleCustomerSort('customer_type')}>
                  Type {getCustomerSortIcon('customer_type')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleCustomerSort('status')}>
                  Status {getCustomerSortIcon('status')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleCustomerSort('rating')}>
                  Rating {getCustomerSortIcon('rating')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleCustomerSort('opening_balance')}>
                  Balance {getCustomerSortIcon('opening_balance')}
                </Button>
              </TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCustomers.map(customer => <TableRow key={customer.customer_id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleView(customer)}>
                <TableCell className="font-medium">{customer.customer_id}</TableCell>
                <TableCell>{customer.customer_name}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs">{customer.customer_type}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={customer.status === 'Active' ? 'default' : customer.status === 'Inactive' ? 'secondary' : 'destructive'}>
                    {customer.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {renderStarRating(customer.rating)}
                </TableCell>
                <TableCell>
                  <span className={customer.opening_balance_type === 'To Pay' ? 'text-destructive' : 'text-green-600'}>
                    ₹{(customer.opening_balance || 0).toLocaleString()}
                    {customer.opening_balance ? ` (${customer.opening_balance_type})` : ''}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleView(customer)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>View</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(customer)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Edit</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteConfirm(customer.customer_id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Delete</TooltipContent>
                    </Tooltip>
                  </div>
                </TableCell>
              </TableRow>)}
          </TableBody>
        </Table>;
    } else {
      return <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleVendorSort('vendor_id')}>
                  Vendor ID {getVendorSortIcon('vendor_id')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleVendorSort('vendor_name')}>
                  Name {getVendorSortIcon('vendor_name')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleVendorSort('vendor_type')}>
                  Type {getVendorSortIcon('vendor_type')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleVendorSort('status')}>
                  Status {getVendorSortIcon('status')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleVendorSort('rating')}>
                  Rating {getVendorSortIcon('rating')}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:bg-transparent" onClick={() => handleVendorSort('opening_balance')}>
                  Balance {getVendorSortIcon('opening_balance')}
                </Button>
              </TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredVendors.map(vendor => <TableRow key={vendor.vendor_id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleView(vendor)}>
                <TableCell className="font-medium">{vendor.vendor_id}</TableCell>
                <TableCell>{vendor.vendor_name}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs">{vendor.vendor_type}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={vendor.status === 'Active' ? 'default' : vendor.status === 'Inactive' ? 'secondary' : 'destructive'}>
                    {vendor.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {renderStarRating(vendor.rating)}
                </TableCell>
                <TableCell>
                  <span className={vendor.opening_balance_type === 'To Pay' ? 'text-destructive' : 'text-green-600'}>
                    ₹{(vendor.opening_balance || 0).toLocaleString()}
                    {vendor.opening_balance ? ` (${vendor.opening_balance_type})` : ''}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleView(vendor)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>View</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(vendor)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Edit</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteConfirm(vendor.vendor_id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Delete</TooltipContent>
                    </Tooltip>
                  </div>
                </TableCell>
              </TableRow>)}
          </TableBody>
        </Table>;
    }
  };

  // ... continue to next part
  return <div className="space-y-6">
      {renderKPIs()}
      {renderActionBar()}
      <Card>
        <CardContent className="p-6">
          {renderTable()}
        </CardContent>
      </Card>

      {/* Quick View Drawer */}
      <Drawer open={showQuickView} onOpenChange={setShowQuickView}>
        <DrawerContent className="max-h-[80vh]">
          <DrawerHeader>
            <DrawerTitle>
              {activeView === 'customers' ? 'Customer Details' : 'Vendor Details'}
            </DrawerTitle>
          </DrawerHeader>
          <div className="p-6 overflow-y-auto">
            {quickViewItem && <div className="space-y-4">
                {activeView === 'customers' ?
            // Customer quick view content
            <div className="grid grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold mb-2">Basic Information</h3>
                      <div className="space-y-2 text-sm">
                        <div><strong>Customer ID:</strong> {(quickViewItem as Customer).customer_id}</div>
                        <div><strong>Name:</strong> {(quickViewItem as Customer).customer_name}</div>
                        <div><strong>Type:</strong> {(quickViewItem as Customer).customer_type}</div>
                        {(quickViewItem as Customer).contact_person && <div><strong>Contact Person:</strong> {(quickViewItem as Customer).contact_person}</div>}
                        {(quickViewItem as Customer).email && <div><strong>Email:</strong> {(quickViewItem as Customer).email}</div>}
                        {(quickViewItem as Customer).phone_number && <div><strong>Phone:</strong> {(quickViewItem as Customer).phone_number}</div>}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">Business Details</h3>
                      <div className="space-y-2 text-sm">
                        <div><strong>Status:</strong> 
                          <Badge className="ml-2" variant={(quickViewItem as Customer).status === 'Active' ? 'default' : (quickViewItem as Customer).status === 'Inactive' ? 'secondary' : 'destructive'}>
                            {(quickViewItem as Customer).status}
                          </Badge>
                        </div>
                        <div><strong>GST Type:</strong> {(quickViewItem as Customer).gst_type}</div>
                        <div><strong>Opening Balance:</strong> 
                          <span className={(quickViewItem as Customer).opening_balance_type === 'To Pay' ? 'text-red-600 ml-2' : 'text-green-600 ml-2'}>
                            ₹{((quickViewItem as Customer).opening_balance || 0).toLocaleString()} ({(quickViewItem as Customer).opening_balance_type})
                          </span>
                        </div>
                        {(quickViewItem as Customer).credit_limit && <div><strong>Credit Limit:</strong> ₹{(quickViewItem as Customer).credit_limit.toLocaleString()}</div>}
                        {(quickViewItem as Customer).payment_terms && <div><strong>Payment Terms:</strong> {(quickViewItem as Customer).payment_terms}</div>}
                      </div>
                    </div>
                  </div> :
            // Vendor quick view content
            <div className="grid grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold mb-2">Basic Information</h3>
                      <div className="space-y-2 text-sm">
                        <div><strong>Vendor ID:</strong> {(quickViewItem as Vendor).vendor_id}</div>
                        <div><strong>Name:</strong> {(quickViewItem as Vendor).vendor_name}</div>
                        <div><strong>Type:</strong> {(quickViewItem as Vendor).vendor_type}</div>
                        {(quickViewItem as Vendor).contact_person && <div><strong>Contact Person:</strong> {(quickViewItem as Vendor).contact_person}</div>}
                        {(quickViewItem as Vendor).email && <div><strong>Email:</strong> {(quickViewItem as Vendor).email}</div>}
                        {(quickViewItem as Vendor).phone_number && <div><strong>Phone:</strong> {(quickViewItem as Vendor).phone_number}</div>}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">Business Details</h3>
                      <div className="space-y-2 text-sm">
                        <div><strong>Status:</strong> 
                          <Badge className="ml-2" variant={(quickViewItem as Vendor).status === 'Active' ? 'default' : (quickViewItem as Vendor).status === 'Inactive' ? 'secondary' : 'destructive'}>
                            {(quickViewItem as Vendor).status}
                          </Badge>
                        </div>
                        {(quickViewItem as Vendor).bank_account_number && <div><strong>Bank Account:</strong> {maskBankAccount((quickViewItem as Vendor).bank_account_number)}</div>}
                        {(quickViewItem as Vendor).payment_terms && <div><strong>Payment Terms:</strong> {(quickViewItem as Vendor).payment_terms}</div>}
                        {(quickViewItem as Vendor).gst_type && <div><strong>GST Type:</strong> {(quickViewItem as Vendor).gst_type}</div>}
                      </div>
                    </div>
                  </div>}
                <div className="flex justify-end gap-2 mt-6">
                  <Button variant="outline" onClick={() => setShowQuickView(false)}>
                    Close
                  </Button>
                  <Button onClick={() => {
                setShowQuickView(false);
                handleEdit(quickViewItem);
              }}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </div>}
          </div>
        </DrawerContent>
      </Drawer>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-background">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the {activeView === 'customers' ? 'customer' : 'vendor'} and remove their data from your records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Form Modal */}
      {showForm && <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
            <div className="sticky top-0 bg-background border-b p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h2 className="text-xl font-semibold">
                    {isViewOnly ? 'View' : editingItem ? 'Edit' : 'Add New'} {activeView === 'customers' ? 'Customer' : 'Vendor'}
                  </h2>
                  {/* Display balance prominently for customer form */}
                  {activeView === 'customers' && <div className={`flex items-center gap-2 px-3 py-1 rounded-full bg-muted ${getDisplayBalance().color}`}>
                      <IndianRupee className="h-4 w-4" />
                      <span className="font-medium">{getDisplayBalance().text}</span>
                    </div>}
                </div>
                <div className="flex items-center gap-3">
                  {/* Display balance prominently for vendor form */}
                  {activeView === 'vendors' && vendorForm.opening_balance !== undefined && vendorForm.opening_balance !== 0 && <div className={`px-3 py-2 rounded-lg border ${vendorForm.opening_balance_type === 'To Pay' ? 'bg-destructive/10 border-destructive/20' : 'bg-green-50 border-green-200'}`}>
                      <div className="text-xs text-muted-foreground">Opening Balance</div>
                      <div className={`text-lg font-bold flex items-center gap-1 ${vendorForm.opening_balance_type === 'To Pay' ? 'text-destructive' : 'text-green-600'}`}>
                        <IndianRupee className="h-4 w-4" />
                        {(vendorForm.opening_balance || 0).toLocaleString('en-IN')}
                        <span className="text-xs font-normal ml-1">({vendorForm.opening_balance_type})</span>
                      </div>
                    </div>}
                  <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="p-6">
              {activeView === 'customers' ?
          // Customer form
          <div className="space-y-8">
                  {/* Basic Info Section */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Basic Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <FieldTooltip tooltip="System-generated unique identifier; used on invoices">
                          <Label htmlFor="customer_id">Customer ID</Label>
                        </FieldTooltip>
                        <Input id="customer_id" value={customerForm.customer_id || generateId('customer')} disabled className="bg-muted" />
                      </div>
                      <div>
                        <FieldTooltip tooltip="Legal or display name on documents">
                          <Label htmlFor="customer_name">Customer Name *</Label>
                        </FieldTooltip>
                        <Input id="customer_name" value={customerForm.customer_name || ''} onChange={e => setCustomerForm(prev => ({
                    ...prev,
                    customer_name: e.target.value
                  }))} placeholder="Enter customer name" />
                      </div>
                      <div>
                        <FieldTooltip tooltip="Choose B2B, B2C, Distributor, Retailer">
                          <Label htmlFor="customer_type">Customer Type *</Label>
                        </FieldTooltip>
                        <Select value={customerForm.customer_type || ''} onValueChange={value => setCustomerForm(prev => ({
                    ...prev,
                    customer_type: value as any
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            {CUSTOMER_TYPES.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <FieldTooltip tooltip="Primary person to contact">
                          <Label htmlFor="contact_person">Contact Person</Label>
                        </FieldTooltip>
                        <Input id="contact_person" value={customerForm.contact_person || ''} onChange={e => setCustomerForm(prev => ({
                    ...prev,
                    contact_person: e.target.value
                  }))} placeholder="Enter contact person name" />
                      </div>
                      <div>
                        <FieldTooltip tooltip="Email for invoices and notifications">
                          <Label htmlFor="email">Email</Label>
                        </FieldTooltip>
                        <Input id="email" type="email" value={customerForm.email || ''} onChange={e => setCustomerForm(prev => ({
                    ...prev,
                    email: e.target.value
                  }))} placeholder="Enter email address" />
                      </div>
                      <div>
                        <FieldTooltip tooltip="With country code">
                          <Label htmlFor="phone_number">Phone Number</Label>
                        </FieldTooltip>
                        <Input id="phone_number" value={customerForm.phone_number || ''} onChange={e => setCustomerForm(prev => ({
                    ...prev,
                    phone_number: e.target.value
                  }))} placeholder="Enter phone number" />
                      </div>
                    </div>
                  </div>

                  {/* Addresses & Tax Section */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Addresses & Tax</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <FieldTooltip tooltip="Registered billing/GST address">
                          <Label htmlFor="billing_address">Billing Address</Label>
                        </FieldTooltip>
                        <Textarea id="billing_address" value={customerForm.billing_address || ''} onChange={e => setCustomerForm(prev => ({
                    ...prev,
                    billing_address: e.target.value
                  }))} placeholder="Enter billing address" rows={3} />
                      </div>
                      <div>
                        <FieldTooltip tooltip="Delivery address if different">
                          <Label htmlFor="shipping_address">Shipping Address</Label>
                        </FieldTooltip>
                        <Textarea id="shipping_address" value={customerForm.shipping_address || ''} onChange={e => setCustomerForm(prev => ({
                    ...prev,
                    shipping_address: e.target.value
                  }))} placeholder="Enter shipping address" rows={3} />
                      </div>
                      
                      {/* GST Type - Mandatory */}
                      <div className="col-span-2">
                        <FieldTooltip tooltip="Determines GST compliance and GSTIN requirement">
                          <Label htmlFor="gst_type">GST Type *</Label>
                        </FieldTooltip>
                        <Select value={customerForm.gst_type || ''} onValueChange={value => setCustomerForm(prev => ({
                    ...prev,
                    gst_type: value as GSTType,
                    // Clear GSTIN if switching to Unregistered
                    gstin: value === 'Unregistered' ? '' : prev.gstin
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select GST Type" />
                          </SelectTrigger>
                          <SelectContent>
                            {GST_TYPES.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Show GSTIN, State, PAN only if Registered */}
                      {customerForm.gst_type !== 'Unregistered' && <>
                          <div>
                            <FieldTooltip tooltip="15-char GSTIN; auto-derives State and PAN">
                              <Label htmlFor="gstin">GSTIN</Label>
                            </FieldTooltip>
                            <Input id="gstin" value={customerForm.gstin || ''} onChange={e => handleGSTINChange(e.target.value)} placeholder="Enter GSTIN (e.g., 29ABCDE1234F1Z5)" maxLength={15} className="uppercase" />
                          </div>
                          <div>
                            <FieldTooltip tooltip="Auto-derived from GSTIN but editable">
                              <Label htmlFor="state">State</Label>
                            </FieldTooltip>
                            <Select value={customerForm.state || ''} onValueChange={value => setCustomerForm(prev => ({
                      ...prev,
                      state: value
                    }))}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select state" />
                              </SelectTrigger>
                              <SelectContent>
                                {INDIAN_STATES.map(state => <SelectItem key={state} value={state}>{state}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <FieldTooltip tooltip="Auto-derived from GSTIN (read-only once derived)">
                              <Label htmlFor="pan_number">PAN Number</Label>
                            </FieldTooltip>
                            <Input id="pan_number" value={customerForm.pan_number || ''} onChange={e => setCustomerForm(prev => ({
                      ...prev,
                      pan_number: e.target.value.toUpperCase()
                    }))} placeholder="Enter PAN number" maxLength={10} className="uppercase" readOnly={!!(customerForm.gstin && customerForm.gstin.length >= 12 && customerForm.pan_number)} />
                          </div>
                        </>}

                      {/* State for Unregistered customers */}
                      {customerForm.gst_type === 'Unregistered' && <div>
                          <FieldTooltip tooltip="Needed for IGST vs CGST/SGST">
                            <Label htmlFor="state">State</Label>
                          </FieldTooltip>
                          <Select value={customerForm.state || ''} onValueChange={value => setCustomerForm(prev => ({
                    ...prev,
                    state: value
                  }))}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select state" />
                            </SelectTrigger>
                            <SelectContent>
                              {INDIAN_STATES.map(state => <SelectItem key={state} value={state}>{state}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>}
                    </div>
                  </div>

                  {/* Commerce & Credit Section */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Commerce & Credit</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <FieldTooltip tooltip="Used to compute invoice due date">
                          <Label htmlFor="payment_terms">Payment Terms</Label>
                        </FieldTooltip>
                        <Select value={customerForm.payment_terms || ''} onValueChange={value => setCustomerForm(prev => ({
                    ...prev,
                    payment_terms: value as any
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment terms" />
                          </SelectTrigger>
                          <SelectContent>
                            {CUSTOMER_PAYMENT_TERMS.map(term => <SelectItem key={term} value={term}>{term}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <FieldTooltip tooltip="Manual label for ops/priority">
                          <Label htmlFor="customer_group">Customer Group</Label>
                        </FieldTooltip>
                        <Select value={customerForm.customer_group || ''} onValueChange={value => setCustomerForm(prev => ({
                    ...prev,
                    customer_group: value as any
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select customer group" />
                          </SelectTrigger>
                          <SelectContent>
                            {CUSTOMER_GROUPS.map(group => <SelectItem key={group} value={group}>{group}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <FieldTooltip tooltip="Max allowed unpaid invoices">
                          <Label htmlFor="credit_limit">Credit Limit</Label>
                        </FieldTooltip>
                        <Input id="credit_limit" type="number" value={customerForm.credit_limit || ''} onChange={e => setCustomerForm(prev => ({
                    ...prev,
                    credit_limit: Number(e.target.value)
                  }))} placeholder="Enter credit limit" />
                      </div>
                      
                      {/* Opening Balance Section */}
                      <div className="col-span-2 p-4 border rounded-lg bg-muted/30">
                        <h4 className="font-medium mb-3">Opening Balance</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <FieldTooltip tooltip="Is the balance owed by customer or owed to customer?">
                              <Label htmlFor="opening_balance_type">Balance Type</Label>
                            </FieldTooltip>
                            <Select value={customerForm.opening_balance_type || 'To Collect'} onValueChange={value => setCustomerForm(prev => ({
                        ...prev,
                        opening_balance_type: value as 'To Collect' | 'To Pay'
                      }))}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="To Collect">To Collect (Customer owes you)</SelectItem>
                                <SelectItem value="To Pay">To Pay (You owe customer)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <FieldTooltip tooltip="Opening balance amount">
                              <Label htmlFor="opening_balance">Amount</Label>
                            </FieldTooltip>
                            <Input id="opening_balance" type="number" value={customerForm.opening_balance || ''} onChange={e => setCustomerForm(prev => ({
                        ...prev,
                        opening_balance: Number(e.target.value)
                      }))} placeholder="Enter opening balance" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Ownership & Status Section */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Ownership & Status</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <FieldTooltip tooltip="Assigned account owner">
                          <Label htmlFor="salesperson_id">Salesperson</Label>
                        </FieldTooltip>
                        <Select value={customerForm.salesperson_id || ''} onValueChange={value => setCustomerForm(prev => ({
                    ...prev,
                    salesperson_id: value
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select salesperson" />
                          </SelectTrigger>
                          <SelectContent>
                            {sampleSalespersons.filter(sp => sp.status === 'Active').map(sp => <SelectItem key={sp.id} value={sp.id}>{sp.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <FieldTooltip tooltip="Controls pickers: Active/Inactive/Blacklisted">
                          <Label htmlFor="status">Status *</Label>
                        </FieldTooltip>
                        <Select value={customerForm.status || ''} onValueChange={value => setCustomerForm(prev => ({
                    ...prev,
                    status: value as any
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUS_OPTIONS.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Notes Section */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Notes</h3>
                    <div>
                      <FieldTooltip tooltip="Flags, tags, remarks">
                        <Label htmlFor="notes">Notes</Label>
                      </FieldTooltip>
                      <Textarea id="notes" value={customerForm.notes || ''} onChange={e => setCustomerForm(prev => ({
                  ...prev,
                  notes: e.target.value
                }))} placeholder="Enter any additional notes" rows={4} />
                    </div>
                  </div>
                </div> :
          // Vendor form 
          <div className="space-y-8">
                  {/* Form Header with Balance Display */}
                  {/* Profile Section */}

                  {/* Profile Section - with Vendor Type */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Profile</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <FieldTooltip tooltip="System-generated unique identifier; used on POs/Bills">
                          <Label htmlFor="vendor_id">Vendor ID</Label>
                        </FieldTooltip>
                        <Input id="vendor_id" value={vendorForm.vendor_id || generateId('vendor')} disabled className="bg-muted" />
                      </div>
                      <div>
                        <FieldTooltip tooltip="Group for analytics/filters">
                          <Label htmlFor="vendor_type">Vendor Type *</Label>
                        </FieldTooltip>
                        <Select value={vendorForm.vendor_type || ''} onValueChange={value => setVendorForm(prev => ({
                    ...prev,
                    vendor_type: value as any
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select vendor type" />
                          </SelectTrigger>
                          <SelectContent>
                            {VENDOR_TYPES.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <FieldTooltip tooltip="Legal/brand name of supplier">
                          <Label htmlFor="vendor_name">Vendor Name *</Label>
                        </FieldTooltip>
                        <Input id="vendor_name" value={vendorForm.vendor_name || ''} onChange={e => setVendorForm(prev => ({
                    ...prev,
                    vendor_name: e.target.value
                  }))} placeholder="Enter vendor name" />
                      </div>
                      <div>
                        <FieldTooltip tooltip="Primary liaison">
                          <Label htmlFor="contact_person">Contact Person</Label>
                        </FieldTooltip>
                        <Input id="contact_person" value={vendorForm.contact_person || ''} onChange={e => setVendorForm(prev => ({
                    ...prev,
                    contact_person: e.target.value
                  }))} placeholder="Enter contact person name" />
                      </div>
                      <div>
                        <FieldTooltip tooltip="For POs/remittance">
                          <Label htmlFor="email">Email</Label>
                        </FieldTooltip>
                        <Input id="email" type="email" value={vendorForm.email || ''} onChange={e => setVendorForm(prev => ({
                    ...prev,
                    email: e.target.value
                  }))} placeholder="Enter email address" />
                      </div>
                      <div>
                        <FieldTooltip tooltip="With country code">
                          <Label htmlFor="phone_number">Phone Number</Label>
                        </FieldTooltip>
                        <Input id="phone_number" value={vendorForm.phone_number || ''} onChange={e => setVendorForm(prev => ({
                    ...prev,
                    phone_number: e.target.value
                  }))} placeholder="Enter phone number" />
                      </div>
                      <div className="col-span-2">
                        <FieldTooltip tooltip="Registered/billing address">
                          <Label htmlFor="address">Address</Label>
                        </FieldTooltip>
                        <Textarea id="address" value={vendorForm.address || ''} onChange={e => setVendorForm(prev => ({
                    ...prev,
                    address: e.target.value
                  }))} placeholder="Enter complete address" rows={2} />
                      </div>
                    </div>
                  </div>

                  {/* GST & Legal Section - with conditional logic */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">GST & Legal</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <FieldTooltip tooltip="Determines GST registration status and compliance requirements">
                          <Label htmlFor="gst_type">GST Type *</Label>
                        </FieldTooltip>
                        <Select value={vendorForm.gst_type || 'Unregistered'} onValueChange={value => setVendorForm(prev => ({
                    ...prev,
                    gst_type: value as any,
                    // Clear GSTIN if switching to Unregistered
                    gstin: value === 'Unregistered' ? undefined : prev.gstin
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select GST type" />
                          </SelectTrigger>
                          <SelectContent>
                            {GST_TYPES.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* State - always visible */}
                      <div>
                        <FieldTooltip tooltip="Determines intra/inter-state tax">
                          <Label htmlFor="state">State</Label>
                        </FieldTooltip>
                        <Select value={vendorForm.state || ''} onValueChange={value => setVendorForm(prev => ({
                    ...prev,
                    state: value
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select state" />
                          </SelectTrigger>
                          <SelectContent>
                            {INDIAN_STATES.map(state => <SelectItem key={state} value={state}>{state}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* GSTIN and PAN - only for Registered vendors */}
                      {vendorForm.gst_type !== 'Unregistered' && <>
                          <div>
                            <FieldTooltip tooltip="15-character GST Identification Number">
                              <Label htmlFor="gstin">GSTIN *</Label>
                            </FieldTooltip>
                            <Input id="gstin" value={vendorForm.gstin || ''} onChange={e => {
                      const upperGstin = e.target.value.toUpperCase();
                      setVendorForm(prev => {
                        const newForm = {
                          ...prev,
                          gstin: upperGstin
                        };
                        if (upperGstin.length >= 12) {
                          const {
                            state,
                            pan
                          } = deriveFromGSTIN(upperGstin);
                          if (state && !prev.state) {
                            newForm.state = state;
                          }
                          if (pan && !prev.pan_number) {
                            newForm.pan_number = pan;
                          }
                        }
                        return newForm;
                      });
                    }} placeholder="Enter GSTIN (e.g., 29ABCDE1234F1Z5)" maxLength={15} />
                          </div>
                          <div>
                            <FieldTooltip tooltip="Auto-derived from GSTIN, used for TDS flows">
                              <Label htmlFor="pan_number">PAN Number</Label>
                            </FieldTooltip>
                            <Input id="pan_number" value={vendorForm.pan_number || ''} onChange={e => setVendorForm(prev => ({
                      ...prev,
                      pan_number: e.target.value.toUpperCase()
                    }))} placeholder="Enter PAN number" maxLength={10} readOnly={!!vendorForm.gstin && vendorForm.gstin.length >= 12} className={vendorForm.gstin && vendorForm.gstin.length >= 12 ? 'bg-muted' : ''} />
                          </div>
                        </>}
                    </div>
                  </div>

                  {/* Opening Balance Section */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Opening Balance</h3>
                    <div className="p-4 border rounded-lg bg-muted/30">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <FieldTooltip tooltip="Is the balance owed by vendor or owed to vendor?">
                            <Label htmlFor="opening_balance_type">Balance Type</Label>
                          </FieldTooltip>
                          <Select value={vendorForm.opening_balance_type || 'To Pay'} onValueChange={value => setVendorForm(prev => ({
                      ...prev,
                      opening_balance_type: value as 'To Collect' | 'To Pay'
                    }))}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="To Pay">To Pay (You owe vendor)</SelectItem>
                              <SelectItem value="To Collect">To Collect (Vendor owes you)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <FieldTooltip tooltip="Opening balance amount">
                            <Label htmlFor="opening_balance">Amount</Label>
                          </FieldTooltip>
                          <Input id="opening_balance" type="number" value={vendorForm.opening_balance || ''} onChange={e => setVendorForm(prev => ({
                      ...prev,
                      opening_balance: Number(e.target.value)
                    }))} placeholder="Enter opening balance" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Preferences Section */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Payment Preferences</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <FieldTooltip tooltip="Default payout mode">
                          <Label htmlFor="preferred_payment_mode">Preferred Payment Mode</Label>
                        </FieldTooltip>
                        <Select value={vendorForm.preferred_payment_mode || ''} onValueChange={value => setVendorForm(prev => ({
                    ...prev,
                    preferred_payment_mode: value as any
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment mode" />
                          </SelectTrigger>
                          <SelectContent>
                            {VENDOR_PAYMENT_MODES.map(mode => <SelectItem key={mode} value={mode}>{mode}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <FieldTooltip tooltip="Default due on bills">
                          <Label htmlFor="payment_terms">Payment Terms</Label>
                        </FieldTooltip>
                        <Select value={vendorForm.payment_terms || ''} onValueChange={value => setVendorForm(prev => ({
                    ...prev,
                    payment_terms: value as any
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment terms" />
                          </SelectTrigger>
                          <SelectContent>
                            {PAYMENT_TERMS.map(term => <SelectItem key={term} value={term}>{term}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {/* UPI ID - only when UPI is selected */}
                      {vendorForm.preferred_payment_mode === 'UPI' && <div className="col-span-2">
                          <FieldTooltip tooltip="Vendor's UPI ID for payments">
                            <Label htmlFor="upi_id">UPI ID</Label>
                          </FieldTooltip>
                          <Input id="upi_id" value={vendorForm.upi_id || ''} onChange={e => setVendorForm(prev => ({
                    ...prev,
                    upi_id: e.target.value
                  }))} placeholder="Enter UPI ID (e.g., vendor@upi)" />
                        </div>}

                      {/* Bank details - only when Bank Transfer is selected */}
                      {vendorForm.preferred_payment_mode === 'Bank Transfer' && <>
                          <div>
                            <FieldTooltip tooltip="Masked in UI; stored encrypted">
                              <Label htmlFor="bank_account_number">Bank Account Number</Label>
                            </FieldTooltip>
                            <Input id="bank_account_number" value={vendorForm.bank_account_number || ''} onChange={e => setVendorForm(prev => ({
                      ...prev,
                      bank_account_number: e.target.value
                    }))} placeholder="Enter bank account number" />
                          </div>
                          <div>
                            <FieldTooltip tooltip="Validate format (IFSC regex)">
                              <Label htmlFor="bank_ifsc">Bank IFSC</Label>
                            </FieldTooltip>
                            <Input id="bank_ifsc" value={vendorForm.bank_ifsc || ''} onChange={e => setVendorForm(prev => ({
                      ...prev,
                      bank_ifsc: e.target.value.toUpperCase()
                    }))} placeholder="Enter IFSC code" maxLength={11} />
                          </div>
                        </>}
                    </div>
                  </div>

                  {/* Ownership & Status Section */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Ownership & Status</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <FieldTooltip tooltip="Internal team member responsible for this vendor">
                          <Label htmlFor="internal_poc">Internal Team POC</Label>
                        </FieldTooltip>
                        <div className="flex gap-2">
                          <Select value={vendorForm.internal_poc || ''} onValueChange={value => {
                      if (value === '__add_new__') {
                        setShowAddPOC(true);
                      } else {
                        setVendorForm(prev => ({
                          ...prev,
                          internal_poc: value
                        }));
                      }
                    }}>
                            <SelectTrigger className="flex-1">
                              <SelectValue placeholder="Select POC" />
                            </SelectTrigger>
                            <SelectContent>
                              {internalPOCs.map(poc => <SelectItem key={poc} value={poc}>{poc}</SelectItem>)}
                              <SelectItem value="__add_new__">+ Add Custom Name</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        {showAddPOC && <div className="flex gap-2 mt-2">
                            <Input value={newPOCName} onChange={e => setNewPOCName(e.target.value)} placeholder="Enter new POC name" />
                            <Button size="sm" onClick={() => {
                      if (newPOCName.trim()) {
                        setInternalPOCs(prev => [...prev, newPOCName.trim()]);
                        setVendorForm(prev => ({
                          ...prev,
                          internal_poc: newPOCName.trim()
                        }));
                        setNewPOCName('');
                        setShowAddPOC(false);
                      }
                    }}>
                              Add
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setShowAddPOC(false)}>
                              Cancel
                            </Button>
                          </div>}
                      </div>
                      <div>
                        <FieldTooltip tooltip="Controls pickers for POs/Bills">
                          <Label htmlFor="status">Status *</Label>
                        </FieldTooltip>
                        <Select value={vendorForm.status || ''} onValueChange={value => setVendorForm(prev => ({
                    ...prev,
                    status: value as any
                  }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUS_OPTIONS.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Notes Section */}
                  <div>
                    <h3 className="text-lg font-medium mb-4">Notes</h3>
                    <div>
                      <FieldTooltip tooltip="Flags, reminders">
                        <Label htmlFor="notes">Notes</Label>
                      </FieldTooltip>
                      <Textarea id="notes" value={vendorForm.notes || ''} onChange={e => setVendorForm(prev => ({
                  ...prev,
                  notes: e.target.value
                }))} placeholder="Enter any additional notes" rows={4} />
                    </div>
                  </div>
                </div>}

              {/* Form Actions */}
              <div className="mt-8 flex-col flex items-end justify-between">
                {/* Add as Customer/Vendor action */}
                {activeView === 'vendors' && !editingItem}
                {activeView === 'customers' && !editingItem}
                {editingItem && <div />}
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    {isViewOnly ? 'Close' : 'Cancel'}
                  </Button>
                  {!isViewOnly && <Button onClick={handleSave}>
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>}
                  {isViewOnly && <Button onClick={() => setIsViewOnly(false)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>}
                </div>
              </div>
            </div>
          </div>
        </div>}
      
      {/* Vendor Profile Dialog */}
      {showVendorProfile && selectedVendor && <VendorProfile vendor={selectedVendor} onClose={() => {
      setShowVendorProfile(false);
      setSelectedVendor(null);
    }} />}
    </div>;
};