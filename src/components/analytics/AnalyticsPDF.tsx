import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { AnalyticsData } from "./types";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

interface AnalyticsPDFProps {
  analyticsData: AnalyticsData;
  salesGrowth: number;
  ordersGrowth: number;
  products: any[];
  dateRange: string;
  category: string;
  paymentMethod: string;
}

const AnalyticsPDF: React.FC<AnalyticsPDFProps> = ({
  analyticsData,
  salesGrowth,
  ordersGrowth,
  products,
  dateRange,
  category,
  paymentMethod,
}) => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let yPos = 20;

    // Title
    doc.setFontSize(20);
    doc.text(t("reports.analyticsReport"), pageWidth / 2, yPos, {
      align: "center",
    });
    yPos += 20;

    // Date Range and Filters
    doc.setFontSize(12);
    doc.text(`${t("reports.dateRange")}: ${dateRange}`, margin, yPos);
    yPos += 10;
    if (category !== "all") {
      doc.text(`${t("reports.category")}: ${category}`, margin, yPos);
      yPos += 10;
    }
    if (paymentMethod !== "all") {
      doc.text(`${t("reports.paymentMethod")}: ${paymentMethod}`, margin, yPos);
      yPos += 10;
    }
    yPos += 10;

    // Summary Statistics
    doc.setFontSize(14);
    doc.text(t("reports.summary"), margin, yPos);
    yPos += 10;

    const summaryData = [
      [t("reports.totalSales"), formatPrice(analyticsData.totalSales)],
      [t("reports.totalOrders"), analyticsData.totalOrders.toString()],
      [t("reports.totalProductsSold"), analyticsData.productsSold.toString()],
      [
        t("reports.salesGrowth"),
        `${salesGrowth >= 0 ? "+" : ""}${salesGrowth.toFixed(1)}%`,
      ],
      [
        t("reports.ordersGrowth"),
        `${ordersGrowth >= 0 ? "+" : ""}${ordersGrowth.toFixed(1)}%`,
      ],
    ];

    (doc as any).autoTable({
      startY: yPos,
      head: [[t("reports.metric"), t("reports.value")]],
      body: summaryData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    });

    yPos = (doc as any).lastAutoTable.finalY + 10;

    // Payment Methods
    doc.setFontSize(14);
    doc.text(t("reports.paymentMethods"), margin, yPos);
    yPos += 10;

    const paymentData = [
      ["Cash", formatPrice(analyticsData.cashSales)],
      ["Card", formatPrice(analyticsData.cardSales)],
      ["E-Wallet", formatPrice(analyticsData.ewalletSales)],
    ];

    (doc as any).autoTable({
      startY: yPos,
      head: [[t("reports.method"), t("reports.amount")]],
      body: paymentData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    });

    yPos = (doc as any).lastAutoTable.finalY + 10;

    // Top Products
    doc.setFontSize(14);
    doc.text(t("reports.topProducts"), margin, yPos);
    yPos += 10;

    const topProductsData = analyticsData.topProducts.map((product) => [
      product.name,
      product.sales.toString(),
      formatPrice(product.revenue),
    ]);

    (doc as any).autoTable({
      startY: yPos,
      head: [[t("products.name"), t("reports.quantity"), t("reports.revenue")]],
      body: topProductsData,
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    });

    // Save the PDF
    doc.save("analytics-report.pdf");
  };

  return (
    <Button onClick={generatePDF} className="w-full">
      <FileDown className="mr-2 h-4 w-4" />
      {t("reports.downloadPDF")}
    </Button>
  );
};

export default AnalyticsPDF;
