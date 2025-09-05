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
import { ProductReportData } from "@/types/reportTypes";

interface InventoryReportProps {
  products: ProductReportData[];
  audits: any[];
}

const InventoryReport: React.FC<InventoryReportProps> = ({
  products,
  audits,
}) => {
  const { t } = useTranslation();

  const totalStockValue = products.reduce(
    (sum, p) => sum + (p.stock || 0) * (p.price || 0),
    0
  );

  const lowStockItems = products.filter((p) => (p.stock || 0) < 10).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.totalProducts")}
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.lowStockItems")}
            </CardTitle>
            <Package className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {lowStockItems}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.totalStockValue")}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalStockValue.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("reports.auditCount")}
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{audits.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("reports.productInventory")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("products.name")}</TableHead>
                <TableHead>{t("products.category")}</TableHead>
                <TableHead className="text-end">
                  {t("products.price")}
                </TableHead>
                <TableHead className="text-end">
                  {t("products.stock")}
                </TableHead>
                <TableHead className="text-end">{t("reports.value")}</TableHead>
                <TableHead>{t("common.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product: ProductReportData) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    {product.category || t("products.general")}
                  </TableCell>
                  <TableCell className="text-end">
                    ${product.price?.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-end">
                    {product.stock || 0}
                  </TableCell>
                  <TableCell className="text-end">
                    ${((product.stock || 0) * (product.price || 0)).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        (product.stock || 0) < 10
                          ? "bg-red-100 text-red-800"
                          : (product.stock || 0) < 25
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {(product.stock || 0) < 10
                        ? t("products.lowStock")
                        : (product.stock || 0) < 25
                        ? t("products.mediumStock")
                        : t("products.inStock")}
                    </span>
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

export default InventoryReport; 