import React from "react";
import { useTranslation } from "react-i18next";
import { DollarSign, TrendingUp } from "lucide-react";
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
import { PaymentReportData } from "@/types/reportTypes";

interface PaymentsReportProps {
  payments: PaymentReportData[];
}

const PaymentsReport: React.FC<PaymentsReportProps> = ({ payments }) => {
  const { t } = useTranslation();

  const totalIncoming = payments
    .filter((p) => p.type === "incoming")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const totalOutgoing = payments
    .filter((p) => p.type === "outgoing")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const netCashFlow = totalIncoming - totalOutgoing;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.totalIncoming")}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              +${totalIncoming.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.totalOutgoing")}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              -${totalOutgoing.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.netCashFlow")}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${netCashFlow.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("reports.paymentTransactions")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("common.reference")}</TableHead>
                <TableHead>{t("common.type")}</TableHead>
                <TableHead>{t("payments.relatedTo")}</TableHead>
                <TableHead className="text-end">{t("common.amount")}</TableHead>
                <TableHead>{t("common.notes")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment: PaymentReportData) => (
                <TableRow key={payment.id}>
                  <TableCell>{payment.date}</TableCell>
                  <TableCell className="font-medium">
                    {payment.reference}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        payment.type === "incoming"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {t(`payments.${payment.type}`)}
                    </span>
                  </TableCell>
                  <TableCell>{payment.relatedTo}</TableCell>
                  <TableCell
                    className={`text-end font-medium ${
                      payment.type === "incoming"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {payment.type === "incoming" ? "+" : "-"}$
                    {payment.amount?.toFixed(2)}
                  </TableCell>
                  <TableCell>{payment.notes}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentsReport; 