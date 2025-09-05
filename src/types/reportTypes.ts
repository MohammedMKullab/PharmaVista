
// Define types for the data structures used in reports
export interface Purchase {
  id?: number;
  date: string;
  reference: string;
  supplier: string;
  status: string;
  total: number;
  cost?: number;
  due: number;
  paid?: number;
}

export interface Expense {
  id?: number;
  date: string;
  category: string;
  description: string;
  amount: number;
}

export interface Payment {
  id?: number;
  date: string;
  type: string;
  reference: string;
  relatedTo: string;
  amount: number;
  notes?: string;
}

export interface Audit {
  id?: number;
  date: string;
  product: string;
  systemQuantity: number;
  actualQuantity: number;
  difference: number;
}

export interface ReportSummary {
  total: number;
  count: number;
  growth: number;
}

export interface ReportResult {
  processed: any[];
  total: number;
  count: number;
  growth: number;
}

// Additional report data types
export interface ProductReportData {
  id?: number;
  name: string;
  category?: string;
  price?: number;
  stock?: number;
}

export interface CustomerReportData {
  id?: number;
  name: string;
  email?: string;
  phone?: string;
}

export interface SupplierReportData {
  id?: number;
  name: string;
  email?: string;
  phone?: string;
}

export interface SalesReportData {
  id?: number;
  date: string;
  customer?: string;
  items?: any[];
  paymentMethod: string;
  total: number;
}

export interface PurchaseReportData {
  id?: number;
  date: string;
  reference: string;
  supplier: string;
  status: string;
  total: number;
  paid?: number;
  due?: number;
}

export interface PaymentReportData {
  id?: number;
  date: string;
  type: string;
  reference: string;
  relatedTo: string;
  amount: number;
  notes?: string;
}
