import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { AnalyticsData } from "./types";

interface AnalyticsSummaryProps {
  analyticsData: AnalyticsData;
  salesGrowth: number;
  ordersGrowth: number;
  products: any[];
}

const AnalyticsSummary: React.FC<AnalyticsSummaryProps> = ({
  analyticsData,
  salesGrowth,
  ordersGrowth,
  products,
}) => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("reports.growthRate")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span>{t("reports.sales")}</span>
              <div className="flex items-center">
                {salesGrowth >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                )}
                <span className={salesGrowth >= 0 ? "text-green-500 font-medium" : "text-red-500 font-medium"}>
                  {salesGrowth >= 0 ? "+" : ""}{salesGrowth.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span>{t("customers.title")}</span>
              <div className="flex items-center">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-green-500 font-medium">{t("common.new")}</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span>{t("reports.orders")}</span>
              <div className="flex items-center">
                {ordersGrowth >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                )}
                <span className={ordersGrowth >= 0 ? "text-green-500 font-medium" : "text-red-500 font-medium"}>
                  {ordersGrowth >= 0 ? "+" : ""}{ordersGrowth.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("reports.monthlyGoals")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span>{t("reports.sales")}</span>
                <span>85%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span>{t("customers.newCustomer")}</span>
                <span>72%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '72%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span>{t("reports.profit")}</span>
                <span>91%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full" style={{ width: '91%' }}></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("reports.quickStats")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("reports.averageOrder")}</span>
              <span className="font-medium">
                {formatPrice(analyticsData.totalOrders > 0 ? analyticsData.totalSales / analyticsData.totalOrders : 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("reports.conversionRate")}</span>
              <span className="font-medium">3.2%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("reports.totalProducts")}</span>
              <span className="font-medium">{products?.length || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("products.lowStock")}</span>
              <span className="font-medium text-red-500">
                {products?.filter(p => (p.stock || 0) < 10).length || 0}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsSummary; 