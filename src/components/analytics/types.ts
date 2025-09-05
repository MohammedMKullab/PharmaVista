import { Product, Sale, Customer, Purchase, ProductCategory } from "@/db/db";

export interface AnalyticsData {
  totalSales: number;
  totalOrders: number;
  newCustomers: number;
  productsSold: number;
  monthlySales: MonthlySalesData[];
  categorySales: CategorySalesData[];
  dailySales: DailySalesData[];
  topProducts: TopProductData[];
  cardSales: number;
  ewalletSales: number;
  cashSales: number;
}

export interface MonthlySalesData {
  month: string;
  sales: number;
  orders: number;
  customers: number;
}

export interface CategorySalesData {
  name: string;
  value: number;
  sales: number;
}

export interface DailySalesData {
  day: string;
  sales: number;
  profit: number;
}

export interface TopProductData {
  name: string;
  sales: number;
  revenue: number;
}

export interface DateRange {
  start: string;
  end: string;
} 