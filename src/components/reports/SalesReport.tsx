import React from "react";
import { useTranslation } from "react-i18next";
import { DollarSign, FileText, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface SalesReportProps {
  salesData: {
    total?: number;
    growth?: number;
    count?: number;
    processed?: any[];
  };
}

const SalesReport: React.FC<SalesReportProps> = ({ salesData }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.totalSales")}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${salesData.total?.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">
              +{salesData.growth?.toFixed(1) || "0"}%{" "}
              {t("reports.fromLastMonth")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.totalTransactions")}
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{salesData.count || 0}</div>
            <p className="text-xs text-muted-foreground">
              {t("reports.totalTransactions")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.averageSale")}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              $
              {salesData.count > 0
                ? (salesData.total! / salesData.count).toFixed(2)
                : "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("reports.perTransaction")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("reports.salesTransactions")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("customers.title")}</TableHead>
                <TableHead>{t("products.title")}</TableHead>
                <TableHead>{t("pos.paymentMethod")}</TableHead>
                <TableHead className="text-end">{t("common.amount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesData.processed?.length > 0 ? (
                salesData.processed.map((sale: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell>{sale.date}</TableCell>
                    <TableCell>{sale.customer || t("pos.walkIn")}</TableCell>
                    <TableCell>{sale.items?.length || 0}</TableCell>
                    <TableCell className="capitalize">
                      {sale.paymentMethod}
                    </TableCell>
                    <TableCell className="text-end">
                      ${sale.total?.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground"
                  >
                    {t("reports.noDataForPeriod")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default SalesReport; 