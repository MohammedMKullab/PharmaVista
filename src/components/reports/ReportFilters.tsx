import React from "react";
import { useTranslation } from "react-i18next";
import { Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CustomerReportData } from "@/types/reportTypes";

interface ReportFiltersProps {
  dateRange: {
    start: string;
    end: string;
  };
  reportFilters: {
    status: string;
    category: string;
    supplier: string;
    customer: string;
  };
  customers: CustomerReportData[];
  onDateRangeChange: (newDateRange: { start: string; end: string }) => void;
  onFilterChange: (newFilters: {
    status: string;
    category: string;
    supplier: string;
    customer: string;
  }) => void;
}

const ReportFilters: React.FC<ReportFiltersProps> = ({
  dateRange,
  reportFilters,
  customers,
  onDateRangeChange,
  onFilterChange,
}) => {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Calendar className="me-2 h-5 w-5" />
          {t("reports.filters")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              {t("reports.startDate")}
            </label>
            <Input
              type="date"
              value={dateRange.start}
              onChange={(e) =>
                onDateRangeChange({ ...dateRange, start: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              {t("reports.endDate")}
            </label>
            <Input
              type="date"
              value={dateRange.end}
              onChange={(e) =>
                onDateRangeChange({ ...dateRange, end: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              {t("common.status")}
            </label>
            <Select
              value={reportFilters.status}
              onValueChange={(value) =>
                onFilterChange({ ...reportFilters, status: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("common.all")}</SelectItem>
                <SelectItem value="completed">
                  {t("common.completed")}
                </SelectItem>
                <SelectItem value="pending">{t("common.pending")}</SelectItem>
                <SelectItem value="cancelled">
                  {t("common.cancelled")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              {t("customers.title")}
            </label>
            <Select
              value={reportFilters.customer}
              onValueChange={(value) =>
                onFilterChange({ ...reportFilters, customer: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("customers.all")}</SelectItem>
                {customers.map((customer: CustomerReportData) => (
                  <SelectItem key={customer.id} value={customer.name}>
                    {customer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportFilters; 