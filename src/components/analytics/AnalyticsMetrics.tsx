import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { AnalyticsData } from "./types";

interface AnalyticsMetricsProps {
  analyticsData: AnalyticsData;
  salesGrowth: number;
}

const AnalyticsMetrics: React.FC<AnalyticsMetricsProps> = ({
  analyticsData,
  salesGrowth,
}) => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("reports.totalSales")}</p>
              <p className="text-2xl font-bold">{formatPrice(analyticsData.totalSales)}</p>
              <div className="flex items-center mt-1">
                {salesGrowth >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                )}
                <span className={salesGrowth >= 0 ? "text-green-500 text-sm" : "text-red-500 text-sm"}>
                  {salesGrowth >= 0 ? "+" : ""}{salesGrowth.toFixed(1)}%
                </span>
              </div>
            </div>
            <DollarSign className="h-8 w-8 text-blue-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("pos.cash")}</p>
              <p className="text-2xl font-bold">{formatPrice(analyticsData.cashSales)}</p>
              <div className="flex items-center mt-1">
                <span className="text-muted-foreground text-sm">
                  {analyticsData.totalSales > 0 ? ((analyticsData.cashSales / analyticsData.totalSales) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("pos.card")}</p>
              <p className="text-2xl font-bold">{formatPrice(analyticsData.cardSales)}</p>
              <div className="flex items-center mt-1">
                <span className="text-muted-foreground text-sm">
                  {analyticsData.totalSales > 0 ? ((analyticsData.cardSales / analyticsData.totalSales) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
            <ShoppingCart className="h-8 w-8 text-blue-500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("pos.ewallet")}</p>
              <p className="text-2xl font-bold">{formatPrice(analyticsData.ewalletSales)}</p>
              <div className="flex items-center mt-1">
                <span className="text-muted-foreground text-sm">
                  {analyticsData.totalSales > 0 ? ((analyticsData.ewalletSales / analyticsData.totalSales) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
            <Users className="h-8 w-8 text-purple-500" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsMetrics; 