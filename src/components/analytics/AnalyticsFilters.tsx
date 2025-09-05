import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Filter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ProductCategory } from "@/db/db";
import { DateRange } from "./types";

interface AnalyticsFiltersProps {
  dateRange: string;
  setDateRange: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  paymentMethod: string;
  setPaymentMethod: (value: string) => void;
  customDateRange: DateRange;
  setCustomDateRange: (value: DateRange | ((prev: DateRange) => DateRange)) => void;
  showCustomDate: boolean;
  setShowCustomDate: (value: boolean) => void;
  categories: ProductCategory[];
}

const AnalyticsFilters: React.FC<AnalyticsFiltersProps> = ({
  dateRange,
  setDateRange,
  category,
  setCategory,
  paymentMethod,
  setPaymentMethod,
  customDateRange,
  setCustomDateRange,
  showCustomDate,
  setShowCustomDate,
  categories,
}) => {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          {t("reports.filters")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">{t("common.period")}</label>
            <Select 
              value={showCustomDate ? "custom" : dateRange} 
              onValueChange={(value) => {
                if (value === "custom") {
                  setShowCustomDate(true);
                } else {
                  setShowCustomDate(false);
                  setDateRange(value);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">{t("reports.last7Days")}</SelectItem>
                <SelectItem value="30">{t("reports.last30Days")}</SelectItem>
                <SelectItem value="90">{t("reports.last3Months")}</SelectItem>
                <SelectItem value="365">{t("reports.lastYear")}</SelectItem>
                <SelectItem value="custom">{t("reports.customPeriod")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {showCustomDate && (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">{t("reports.startDate")}</label>
                <Input
                  type="date"
                  value={customDateRange.start}
                  onChange={(e) => setCustomDateRange(prev => ({ ...prev, start: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">{t("reports.endDate")}</label>
                <Input
                  type="date"
                  value={customDateRange.end}
                  onChange={(e) => setCustomDateRange(prev => ({ ...prev, end: e.target.value }))}
                />
              </div>
            </>
          )}
          
          <div>
            <label className="text-sm font-medium mb-2 block">{t("products.category")}</label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("common.all")}</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">{t("pos.paymentMethod")}</label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("common.all")}</SelectItem>
                <SelectItem value="cash">{t("pos.cash")}</SelectItem>
                <SelectItem value="credit_card">{t("pos.card")}</SelectItem>
                <SelectItem value="ewallet">{t("pos.ewallet")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AnalyticsFilters; 