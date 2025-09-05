import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { DateRange } from "@/components/analytics/types";
import {
  calculateAnalyticsData,
  getDateRangeFromSelection,
} from "@/components/analytics/utils";
import AnalyticsMetrics from "@/components/analytics/AnalyticsMetrics";
import AnalyticsCharts from "@/components/analytics/AnalyticsCharts";
import AnalyticsSummary from "@/components/analytics/AnalyticsSummary";
import AnalyticsPDF from "@/components/analytics/AnalyticsPDF";
import { useOfflineData } from "@/hooks/useOfflineData";
import { Product, Sale, Customer, Purchase, ProductCategory } from "@/db/db";
import AnalyticsFilters from "@/components/analytics/AnalyticsFilters";
import PageHeader from "@/components/ui/PageHeader";

const Analytics: React.FC = () => {
  const { t } = useTranslation();
  const [dateRange, setDateRange] = useState("7");
  const [category, setCategory] = useState("all");
  const [paymentMethod, setPaymentMethod] = useState("all");
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [customDateRange, setCustomDateRange] = useState<DateRange>({
    start: new Date().toISOString().split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });
  const { data: products } = useOfflineData<Product>(
    "products",
    "/api/products"
  );
  const { data: sales } = useOfflineData<Sale>("sales", "/api/sales");
  const { data: customers } = useOfflineData<Customer>(
    "customers",
    "/api/customers"
  );
  const { data: purchases } = useOfflineData<Purchase>(
    "purchases",
    "/api/purchases"
  );
  const { data: categories } = useOfflineData<ProductCategory>(
    "categories",
    "/api/categories"
  );

  const [analyticsData, setAnalyticsData] = useState(() =>
    calculateAnalyticsData(
      sales,
      products,
      customers,
      categories,
      dateRange,
      category,
      paymentMethod,
      customDateRange,
      showCustomDate
    )
  );

  const [salesGrowth, setSalesGrowth] = useState(0);
  const [ordersGrowth, setOrdersGrowth] = useState(0);

  useEffect(() => {
    const newData = calculateAnalyticsData(
      sales,
      products,
      customers,
      categories,
      dateRange,
      category,
      paymentMethod,
      customDateRange,
      showCustomDate
    );
    setAnalyticsData(newData);

    // Calculate growth rates
    const { start: currentStart, end: currentEnd } = getDateRangeFromSelection(
      showCustomDate,
      customDateRange,
      dateRange
    );

    const previousDateRange = {
      start:
        new Date(currentStart).getTime() -
        (new Date(currentEnd).getTime() - new Date(currentStart).getTime()),
      end: new Date(currentStart).getTime() - 86400000, // One day before current start
    };

    const previousData = calculateAnalyticsData(
      sales,
      products,
      customers,
      categories,
      dateRange,
      category,
      paymentMethod,
      {
        start: new Date(previousDateRange.start).toISOString().split("T")[0],
        end: new Date(previousDateRange.end).toISOString().split("T")[0],
      },
      true
    );

    const salesGrowthRate =
      previousData.totalSales === 0
        ? 100
        : ((newData.totalSales - previousData.totalSales) /
            previousData.totalSales) *
          100;
    const ordersGrowthRate =
      previousData.totalOrders === 0
        ? 100
        : ((newData.totalOrders - previousData.totalOrders) /
            previousData.totalOrders) *
          100;

    setSalesGrowth(salesGrowthRate);
    setOrdersGrowth(ordersGrowthRate);
  }, [
    sales,
    products,
    customers,
    categories,
    dateRange,
    category,
    paymentMethod,
    customDateRange,
    showCustomDate,
  ]);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <PageHeader
        title={t("reports.analytics")}
        subtitle={t("reports.analyticsReport")}
        actions={
          <AnalyticsPDF
            analyticsData={analyticsData}
            salesGrowth={salesGrowth}
            ordersGrowth={ordersGrowth}
            products={products}
            dateRange={dateRange}
            category={category}
            paymentMethod={paymentMethod}
          />
        }
      />

      <AnalyticsFilters
        dateRange={dateRange}
        setDateRange={setDateRange}
        category={category}
        setCategory={setCategory}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        showCustomDate={showCustomDate}
        setShowCustomDate={setShowCustomDate}
        customDateRange={customDateRange}
        setCustomDateRange={setCustomDateRange}
        categories={categories}
      />

      <AnalyticsMetrics
        analyticsData={analyticsData}
        salesGrowth={salesGrowth}
      />

      <AnalyticsSummary
        analyticsData={analyticsData}
        salesGrowth={salesGrowth}
        ordersGrowth={ordersGrowth}
        products={products}
      />

      <AnalyticsCharts analyticsData={analyticsData} />
    </div>
  );
};

export default Analytics;
