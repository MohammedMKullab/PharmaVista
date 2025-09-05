import React, { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useReactToPrint } from "react-to-print";
import PageHeader from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Printer } from "lucide-react";
import { useOfflineData } from "@/hooks/useOfflineData";
import PageLoading from "@/components/ui/PageLoading";
import { generatePDF } from "@/utils/pdfGenerator";
import { processReportData } from "@/utils/reportUtils";
import {
  ProductReportData,
  CustomerReportData,
  SupplierReportData,
  SalesReportData,
  PurchaseReportData,
  PaymentReportData,
} from "@/types/reportTypes";
import ReportFilters from "@/components/reports/ReportFilters";
import SalesReport from "@/components/reports/SalesReport";
import PurchasesReport from "@/components/reports/PurchasesReport";
import PaymentsReport from "@/components/reports/PaymentsReport";
import InventoryReport from "@/components/reports/InventoryReport";

const Reports: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState("sales");
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });
  const [reportFilters, setReportFilters] = useState({
    status: "all",
    category: "all",
    supplier: "all",
    customer: "all",
  });

  const printRef = useRef<HTMLDivElement>(null);

  // Fetch data from IndexedDB including sales
  const { data: products, loading: loadingProducts } =
    useOfflineData<ProductReportData>("products", "/api/products");
  const { data: customers, loading: loadingCustomers } =
    useOfflineData<CustomerReportData>("customers", "/api/customers");
  const { data: suppliers, loading: loadingSuppliers } =
    useOfflineData<SupplierReportData>("suppliers", "/api/suppliers");
  const { data: purchases, loading: loadingPurchases } =
    useOfflineData<PurchaseReportData>("purchases", "/api/purchases");
  const { data: payments, loading: loadingPayments } =
    useOfflineData<PaymentReportData>("payments", "/api/payments");
  const { data: audits, loading: loadingAudits } = useOfflineData(
    "audits",
    "/api/audits"
  );
  const { data: sales, loading: loadingSales } =
    useOfflineData<SalesReportData>("sales", "/api/sales");

  // Process data for reports with real sales data
  const salesData = processReportData(sales, "sales", dateRange, reportFilters);
  const purchaseData = processReportData(
    purchases,
    "purchases",
    dateRange,
    reportFilters
  );
  const paymentData = processReportData(
    payments,
    "payments",
    dateRange,
    reportFilters
  );
  const inventoryData = processReportData(
    products,
    "inventory",
    dateRange,
    reportFilters
  );

  // Print functionality
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${activeTab}_report_${
      new Date().toISOString().split("T")[0]
    }`,
  });

  // Export to PDF
  const handleExportPDF = () => {
    const reportData = getActiveReportData();
    generatePDF(reportData, activeTab, dateRange);
  };

  const getActiveReportData = () => {
    switch (activeTab) {
      case "sales":
        return salesData;
      case "purchases":
        return purchaseData;
      case "payments":
        return paymentData;
      case "inventory":
        return inventoryData;
      default:
        return salesData;
    }
  };

  if (
    loadingProducts ||
    loadingCustomers ||
    loadingSuppliers ||
    loadingPurchases ||
    loadingPayments ||
    loadingAudits ||
    loadingSales
  ) {
    return <PageLoading message={t("common.loading")} />;
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("reports.title")}
        subtitle={t("reports.subtitle")}
        actions={
          <div className="flex gap-x-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="me-2 h-4 w-4" />
              {t("common.print")}
            </Button>
            <Button onClick={handleExportPDF}>
              <Download className="me-2 h-4 w-4" />
              {t("reports.exportPdf")}
            </Button>
          </div>
        }
      />

      <ReportFilters
        dateRange={dateRange}
        reportFilters={reportFilters}
        customers={customers}
        onDateRangeChange={setDateRange}
        onFilterChange={setReportFilters}
      />

      {/* Printable Content */}
      <div ref={printRef} className="print:p-8">
        <div className="hidden print:block mb-8 text-center">
          <h1 className="text-2xl font-bold">{t("common.pharmacySystem")}</h1>
          <h2 className="text-xl capitalize">
            {t(`reports.${activeTab}Report`)}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("reports.generatedOn")} {new Date().toLocaleDateString()} |
            {t("reports.period")}: {dateRange.start} {t("common.to")}{" "}
            {dateRange.end}
          </p>
          <div className="w-16 h-16 mx-auto mt-4 border-2 border-blue-600 rounded-full flex items-center justify-center">
            <span className="text-blue-600 font-bold text-xs">
              {t("common.official")}
            </span>
          </div>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          dir={i18n.language === "ar" ? "rtl" : "ltr"}
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="sales">{t("reports.sales")}</TabsTrigger>
            <TabsTrigger value="purchases">
              {t("reports.purchases")}
            </TabsTrigger>
            <TabsTrigger value="payments">{t("reports.payments")}</TabsTrigger>
            <TabsTrigger value="inventory">
              {t("reports.inventory")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sales" className="space-y-6">
            <SalesReport salesData={salesData} />
          </TabsContent>

          <TabsContent value="purchases" className="space-y-6">
            <PurchasesReport
              purchaseData={purchaseData}
              purchases={purchases}
            />
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <PaymentsReport payments={payments} />
          </TabsContent>

          <TabsContent value="inventory" className="space-y-6">
            <InventoryReport products={products} audits={audits} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Reports;
