
import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { useOfflineData } from "@/hooks/useOfflineData";
import { Sale, Purchase, Audit } from "@/db/db";
import { Download, Printer } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Define the Movement type
export interface Movement {
  id: number;
  date: string;
  type: "in" | "out" | "adjustment";
  quantity: number;
  reference: string;
  notes: string;
}

interface ProductMovementProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: number;
  productName: string;
}

const ProductMovement: React.FC<ProductMovementProps> = ({
  open,
  onOpenChange,
  productId,
  productName,
}) => {
  const { t } = useTranslation();
  const printRef = useRef<HTMLDivElement>(null);
  const [movementType, setMovementType] = useState<string>("all");
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: format(
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      "yyyy-MM-dd"
    ),
    end: format(new Date(), "yyyy-MM-dd"),
  });

  // Fetch real data with proper typing
  const { data: salesData } = useOfflineData<Sale>("sales", "/api/sales");
  const { data: purchasesData } = useOfflineData<Purchase>("purchases", "/api/purchases");
  const { data: auditsData } = useOfflineData<Audit>("audits", "/api/audits");

  // Cast to proper types
  const sales = salesData as Sale[] || [];
  const purchases = purchasesData as Purchase[] || [];
  const audits = auditsData as Audit[] || [];

  const [movements, setMovements] = useState<Movement[]>([]);

  useEffect(() => {
    if (sales && purchases && audits && productId) {
      const allMovements: Movement[] = [];

      // Add movements from sales (out)
      sales.forEach(sale => {
        if (sale.items && Array.isArray(sale.items)) {
          sale.items.forEach(item => {
            if (item.id === productId) {
              allMovements.push({
                id: parseInt(`${sale.id}${item.id}`),
                date: sale.date,
                type: "out",
                quantity: item.quantity,
                reference: `SO-${sale.id}`,
                notes: `بيع للعميل - ${sale.customer || 'عميل مجهول'}`
              });
            }
          });
        }
      });

      // Add movements from purchases (in)
      purchases.forEach(purchase => {
        if (purchase.items && Array.isArray(purchase.items)) {
          purchase.items.forEach(item => {
            if (item.productId === productId) {
              allMovements.push({
                id: parseInt(`${purchase.id}${item.productId}`),
                date: purchase.date,
                type: "in",
                quantity: item.quantity,
                reference: `PO-${purchase.id}`,
                notes: `شراء من المورد - ${purchase.supplier || 'مورد مجهول'}`
              });
            }
          });
        }
      });

      // Add movements from audits (adjustments)
      audits.forEach(audit => {
        if (audit.product === productName && audit.difference !== 0) {
          allMovements.push({
            id: audit.id!,
            date: audit.date,
            type: "adjustment",
            quantity: audit.difference,
            reference: `ADJ-${audit.id}`,
            notes: audit.notes || `تعديل جرد - الفارق: ${audit.difference}`
          });
        }
      });

      // Sort by date (newest first)
      allMovements.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      setMovements(allMovements);
    }
  }, [sales, purchases, audits, productId, productName]);

  // Filter movements based on type and date range
  const filteredMovements = movements.filter((movement) => {
    if (movementType !== "all" && movement.type !== movementType) return false;

    const movementDate = new Date(movement.date);
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    endDate.setDate(endDate.getDate() + 1); // Include the end date

    return movementDate >= startDate && movementDate < endDate;
  });

  // Print functionality
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `product-movement-${productName}-${new Date().toISOString().split('T')[0]}`,
  });

  // Export to PDF
  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(20);
    doc.text(`حركات المنتج - ${productName}`, 105, 20, { align: 'center' });
    
    // Add date range
    doc.setFontSize(12);
    doc.text(`الفترة: ${dateRange.start} - ${dateRange.end}`, 105, 30, { align: 'center' });
    
    // Add summary
    let yPos = 50;
    doc.setFontSize(14);
    doc.text('ملخص الحركات:', 20, yPos);
    
    yPos += 10;
    doc.setFontSize(10);
    const totalIn = filteredMovements.filter(m => m.type === 'in').reduce((sum, m) => sum + m.quantity, 0);
    const totalOut = filteredMovements.filter(m => m.type === 'out').reduce((sum, m) => sum + m.quantity, 0);
    const netMovement = filteredMovements.reduce((sum, m) => {
      if (m.type === 'in') return sum + m.quantity;
      if (m.type === 'out') return sum - m.quantity;
      return sum + m.quantity;
    }, 0);
    
    doc.text(`إجمالي الوارد: ${totalIn}`, 20, yPos);
    yPos += 8;
    doc.text(`إجمالي الصادر: ${totalOut}`, 20, yPos);
    yPos += 8;
    doc.text(`صافي الحركة: ${netMovement}`, 20, yPos);
    
    // Add movements table
    if (filteredMovements.length > 0) {
      const tableData = filteredMovements.map((movement) => [
        new Date(movement.date).toLocaleDateString('ar-EG'),
        getMovementTypeLabel(movement.type),
        formatQuantityForPDF(movement.quantity, movement.type),
        movement.reference,
        movement.notes
      ]);
      
      (doc as any).autoTable({
        startY: yPos + 10,
        head: [['التاريخ', 'نوع الحركة', 'الكمية', 'المرجع', 'ملاحظات']],
        body: tableData,
        styles: { fontSize: 8, textColor: [0, 0, 0] },
        headStyles: { fillColor: [220, 220, 220] }
      });
    }
    
    doc.save(`product-movement-${productName}-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const getMovementTypeLabel = (type: string) => {
    switch (type) {
      case "in": return "وارد";
      case "out": return "صادر";
      case "adjustment": return "تعديل";
      default: return type;
    }
  };

  const getMovementTypeBadge = (type: string) => {
    switch (type) {
      case "in":
        return <Badge className="bg-green-100 text-green-800">وارد</Badge>;
      case "out":
        return <Badge className="bg-red-100 text-red-800">صادر</Badge>;
      case "adjustment":
        return <Badge className="bg-yellow-100 text-yellow-800">تعديل</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  const formatQuantity = (quantity: number, type: string) => {
    if (type === "in") {
      return <span className="text-green-600 font-medium">+{quantity}</span>;
    } else if (type === "out") {
      return <span className="text-red-600 font-medium">-{quantity}</span>;
    } else {
      return (
        <span className={quantity >= 0 ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
          {quantity >= 0 ? `+${quantity}` : quantity}
        </span>
      );
    }
  };

  const formatQuantityForPDF = (quantity: number, type: string) => {
    if (type === "in") {
      return `+${quantity}`;
    } else if (type === "out") {
      return `-${quantity}`;
    } else {
      return quantity >= 0 ? `+${quantity}` : quantity.toString();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            حركات المنتج - {productName}
            <div className="flex gap-2">
              <Button onClick={handlePrint} variant="outline" size="sm">
                <Printer className="mr-2 h-4 w-4" />
                طباعة
              </Button>
              <Button onClick={handleExportPDF} variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                تصدير PDF
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div ref={printRef}>
          {/* Print header - only visible when printing */}
          <div className="hidden print:block mb-8 text-center">
            <h1 className="text-2xl font-bold">تقرير حركات المنتج</h1>
            <h2 className="text-xl">{productName}</h2>
            <p className="text-sm text-muted-foreground">
              الفترة: {dateRange.start} إلى {dateRange.end}
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap justify-between gap-4 mb-4 print:hidden">
                <div className="w-full sm:w-auto">
                  <Select value={movementType} onValueChange={setMovementType}>
                    <SelectTrigger className="w-full sm:w-[200px]">
                      <SelectValue placeholder="نوع الحركة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع الحركات</SelectItem>
                      <SelectItem value="in">وارد</SelectItem>
                      <SelectItem value="out">صادر</SelectItem>
                      <SelectItem value="adjustment">تعديل</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                  <div>
                    <Input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) =>
                        setDateRange((prev) => ({
                          ...prev,
                          start: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <span className="self-center">إلى</span>
                  <div>
                    <Input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) =>
                        setDateRange((prev) => ({ ...prev, end: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">التاريخ</TableHead>
                      <TableHead className="text-right">نوع الحركة</TableHead>
                      <TableHead className="text-right">الكمية</TableHead>
                      <TableHead className="text-right">المرجع</TableHead>
                      <TableHead className="text-right">ملاحظات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMovements.length > 0 ? (
                      filteredMovements.map((movement) => (
                        <TableRow key={movement.id}>
                          <TableCell className="text-right">
                            {new Date(movement.date).toLocaleDateString('ar-EG')}
                          </TableCell>
                          <TableCell className="text-right">
                            {getMovementTypeBadge(movement.type)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatQuantity(movement.quantity, movement.type)}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {movement.reference}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {movement.notes}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          لا توجد حركات للفترة المحددة
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {filteredMovements.length > 0 && (
                <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">إجمالي الحركات: </span>
                      <span className="font-medium">{filteredMovements.length}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">إجمالي الوارد: </span>
                      <span className="font-medium text-green-600">
                        +{filteredMovements.filter(m => m.type === 'in').reduce((sum, m) => sum + m.quantity, 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">إجمالي الصادر: </span>
                      <span className="font-medium text-red-600">
                        -{filteredMovements.filter(m => m.type === 'out').reduce((sum, m) => sum + m.quantity, 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">صافي الحركة: </span>
                      <span className="font-medium">
                        {filteredMovements.reduce((sum, m) => {
                          if (m.type === 'in') return sum + m.quantity;
                          if (m.type === 'out') return sum - m.quantity;
                          return sum + m.quantity;
                        }, 0)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductMovement;
