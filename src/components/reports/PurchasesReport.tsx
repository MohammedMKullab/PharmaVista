import React from "react";
import { useTranslation } from "react-i18next";
import { DollarSign, FileText, Package } from "lucide-react";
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
import { PurchaseReportData } from "@/types/reportTypes";

interface PurchasesReportProps {
  purchaseData: {
    total?: number;
    count?: number;
  };
  purchases: PurchaseReportData[];
}

const PurchasesReport: React.FC<PurchasesReportProps> = ({
  purchaseData,
  purchases,
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.totalPurchases")}
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${purchaseData.total?.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">
              {purchaseData.count || 0} {t("reports.purchaseOrders")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.pendingOrders")}
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                purchases.filter(
                  (p: PurchaseReportData) => p.status === "pending"
                ).length
              }
            </div>
            <p className="text-xs text-muted-foreground">
              {t("reports.awaitingDelivery")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.outstandingAmount")}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              $
              {purchases
                .reduce(
                  (sum: number, p: PurchaseReportData) =>
                    sum + ((p.total || 0) - (p.paid || 0)),
                  0
                )
                .toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("reports.amountDue")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("reports.purchaseOrders")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.reference")}</TableHead>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("suppliers.title")}</TableHead>
                <TableHead>{t("common.status")}</TableHead>
                <TableHead className="text-end">{t("common.total")}</TableHead>
                <TableHead className="text-end">
                  {t("purchases.paid")}
                </TableHead>
                <TableHead className="text-end">{t("purchases.due")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchases.map((purchase: PurchaseReportData) => (
                <TableRow key={purchase.id}>
                  <TableCell className="font-medium">
                    {purchase.reference}
                  </TableCell>
                  <TableCell>{purchase.date}</TableCell>
                  <TableCell>{purchase.supplier}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        purchase.status === "received"
                          ? "bg-green-100 text-green-800"
                          : purchase.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {t(`purchases.${purchase.status}`)}
                    </span>
                  </TableCell>
                  <TableCell className="text-end">
                    ${purchase.total?.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-end">
                    ${purchase.paid?.toFixed(2) || "0.00"}
                  </TableCell>
                  <TableCell className="text-end">
                    ${((purchase.total || 0) - (purchase.paid || 0)).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default PurchasesReport; 