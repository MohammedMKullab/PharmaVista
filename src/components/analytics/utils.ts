import { AnalyticsData, DateRange } from "./types";
import { Sale, Product, ProductCategory } from "@/db/db";

export const getDateRangeFromSelection = (
  showCustomDate: boolean,
  customDateRange: DateRange,
  dateRange: string
) => {
  const now = new Date();
  if (showCustomDate && customDateRange.start && customDateRange.end) {
    return {
      start: new Date(customDateRange.start),
      end: new Date(customDateRange.end)
    };
  }
  return {
    start: new Date(now.getTime() - parseInt(dateRange) * 24 * 60 * 60 * 1000),
    end: now
  };
};

export const calculateAnalyticsData = (
  sales: Sale[],
  products: Product[],
  customers: any[],
  categories: ProductCategory[],
  dateRange: string,
  category: string,
  paymentMethod: string,
  customDateRange: DateRange,
  showCustomDate: boolean
): AnalyticsData => {
  const { start: rangeStart, end: rangeEnd } = getDateRangeFromSelection(
    showCustomDate,
    customDateRange,
    dateRange
  );

  // Filter sales by date range and other filters
  let filteredSales = sales.filter(sale => {
    const saleDate = new Date(sale.date);
    const dateMatch = saleDate >= rangeStart && saleDate <= rangeEnd;
    const paymentMatch = paymentMethod === "all" || sale.paymentMethod === paymentMethod;
    return dateMatch && paymentMatch;
  });

  // Category filter
  if (category !== "all") {
    filteredSales = filteredSales.filter(sale => {
      return sale.items?.some(item => {
        const product = products.find(p => p.id === item.id);
        return product?.category === category;
      });
    });
  }

  // Calculate totals
  const totalSales = filteredSales.reduce((sum, sale) => sum + (sale.total || 0), 0);
  const totalOrders = filteredSales.length;
  const productsSold = filteredSales.reduce((sum, sale) => 
    sum + (sale.items || []).reduce((itemSum, item) => itemSum + (item.quantity || 0), 0), 0
  );

  // Calculate payment method totals
  const cardSales = filteredSales
    .filter(sale => sale.paymentMethod === 'credit_card')
    .reduce((sum, sale) => sum + (sale.total || 0), 0);
  const ewalletSales = filteredSales
    .filter(sale => sale.paymentMethod === 'ewallet')
    .reduce((sum, sale) => sum + (sale.total || 0), 0);
  const cashSales = filteredSales
    .filter(sale => sale.paymentMethod === 'cash')
    .reduce((sum, sale) => sum + (sale.total || 0), 0);

  // Calculate new customers in date range
  const newCustomers = customers.filter(customer => {
    const createdDate = new Date(customer.createdAt || new Date());
    return createdDate >= rangeStart && createdDate <= rangeEnd;
  }).length;

  // Monthly sales data
  const monthlyData = [];
  for (let i = 5; i >= 0; i--) {
    const monthStart = new Date(rangeEnd.getFullYear(), rangeEnd.getMonth() - i, 1);
    const monthEnd = new Date(rangeEnd.getFullYear(), rangeEnd.getMonth() - i + 1, 0);
    const monthSales = sales.filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate >= monthStart && saleDate <= monthEnd;
    });
    
    const monthName = monthStart.toLocaleDateString('ar-EG', { month: 'long' });
    monthlyData.push({
      month: monthName,
      sales: monthSales.reduce((sum, sale) => sum + (sale.total || 0), 0),
      orders: monthSales.length,
      customers: new Set(monthSales.map(sale => sale.customer).filter(Boolean)).size
    });
  }

  // Category sales data
  const categoryMap = new Map();
  categories.forEach(cat => categoryMap.set(cat.id, cat.name));
  
  const categorySales = new Map();
  filteredSales.forEach(sale => {
    (sale.items || []).forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (product) {
        const categoryName = categoryMap.get(product.category) || 'أخرى';
        const current = categorySales.get(categoryName) || { value: 0, sales: 0 };
        current.value += item.quantity || 0;
        current.sales += (item.price || 0) * (item.quantity || 0);
        categorySales.set(categoryName, current);
      }
    });
  });

  const categoryData = Array.from(categorySales.entries()).map(([name, data]) => ({
    name,
    value: Math.round((data.value / Math.max(productsSold, 1)) * 100) || 0,
    sales: data.sales
  }));

  // Daily sales for last 7 days
  const dailyData = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(rangeEnd.getTime() - i * 24 * 60 * 60 * 1000);
    const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
    const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
    
    const daySales = sales.filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate >= dayStart && saleDate < dayEnd;
    });
    
    const dayName = day.toLocaleDateString('ar-EG', { weekday: 'long' });
    const salesTotal = daySales.reduce((sum, sale) => sum + (sale.total || 0), 0);
    
    dailyData.push({
      day: dayName,
      sales: salesTotal,
      profit: salesTotal * 0.3 // Assuming 30% profit margin
    });
  }

  // Top products
  const productSales = new Map();
  filteredSales.forEach(sale => {
    (sale.items || []).forEach(item => {
      const current = productSales.get(item.id) || { sales: 0, revenue: 0, name: '' };
      current.sales += item.quantity || 0;
      current.revenue += (item.price || 0) * (item.quantity || 0);
      
      const product = products.find(p => p.id === item.id);
      current.name = product?.name || `Product ${item.id}`;
      
      productSales.set(item.id, current);
    });
  });

  const topProducts = Array.from(productSales.values())
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  return {
    totalSales,
    totalOrders,
    newCustomers,
    productsSold,
    monthlySales: monthlyData,
    categorySales: categoryData,
    dailySales: dailyData,
    topProducts,
    cardSales,
    ewalletSales,
    cashSales
  };
}; 