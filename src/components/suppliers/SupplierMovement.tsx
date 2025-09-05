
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
import { Purchase, Payment } from "@/db/db";
import { Download, Printer } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { useCurrency } from "@/contexts/CurrencyContext";
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export interface SupplierMovement {
  id: number;
  date: string;
  type: "purchase" | "payment";
  amount: number;
  reference: string;
  notes: string;
}

interface SupplierMovementProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplierId: number;
  supplierName: string;
}

const SupplierMovement: React.FC<SupplierMovementProps> = ({
  open,
  onOpenChange,
  supplierId,
  supplierName,
}) => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();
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
  const { data: purchasesData } = useOfflineData<Purchase>("purchases", "/api/purchases");
  const { data: paymentsData } = useOfflineData<Payment>("payments", "/api/payments");

  // Cast to proper types
  const purchases = purchasesData as Purchase[] || [];
  const payments = paymentsData as Payment[] || [];

  const [movements, setMovements] = useState<SupplierMovement[]>([]);

  useEffect(() => {
    if (purchases && payments && supplierName) {
      const allMovements: SupplierMovement[] = [];

      // Add movements from purchases
      purchases.forEach(purchase => {
        if (purchase.supplier === supplierName) {
          allMovements.push({
            id: purchase.id,
            date: purchase.date,
            type: "purchase",
            amount: purchase.total,
            reference: purchase.reference,
            notes: `شراء - حالة: ${purchase.status} - ${purchase.items?.length || 0} منتج`
          });
        }
      });

      // Add movements from payments
      payments.forEach(payment => {
        if (payment.relatedTo === supplierName && payment.type === "outgoing") {
          allMovements.push({
            id: payment.id,
            date: payment.date,
            type: "payment",
            amount: payment.amount,
            reference: payment.reference,
            notes: payment.notes || "دفعة للمورد"
          });
        }
      });

      // Sort by date (newest first)
      allMovements.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      setMovements(allMovements);
    }
  }, [purchases, payments, supplierName]);

  // Filter movements based on type and date range
  const filteredMovements = movements.filter((movement) => {
    if (movementType !== "all" && movement.type !== movementType) return false;

    const movementDate = new Date(movement.date);
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    endDate.setDate(endDate.getDate() + 1);

    return movementDate >= startDate && movementDate < endDate;
  });

  // Print functionality
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `supplier-movement-${supplierName}-${new Date().toISOString().split('T')[0]}`,
  });

  // Export to PDF
  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text(`حركات المورد - ${supplierName}`, 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`الفترة: ${dateRange.start} - ${dateRange.end}`, 105, 30, { align: 'center' });
    
    let yPos = 50;
    doc.setFontSize(14);
    doc.text('ملخص الحركات:', 20, yPos);
    
    yPos += 10;
    doc.setFontSize(10);
    const totalPurchases = filteredMovements.filter(m => m.type === 'purchase').reduce((sum, m) => sum + m.amount, 0);
    const totalPayments = filteredMovements.filter(m => m.type === 'payment').reduce((sum, m) => sum + m.amount, 0);
    
    doc.text(`إجمالي المشتريات: ${formatPrice(totalPurchases)}`, 20, yPos);
    yPos += 8;
    doc.text(`إجمالي المدفوعات: ${formatPrice(totalPayments)}`, 20, yPos);
    yPos += 8;
    doc.text(`الرصيد المستحق: ${formatPrice(totalPurchases - totalPayments)}`, 20, yPos);
    
    if (filteredMovements.length > 0) {
      const tableData = filteredMovements.map((movement) => [
        new Date(movement.date).toLocaleDateString('ar-EG'),
        movement.type === 'purchase' ? 'مشتريات' : 'مدفوعات',
        formatPrice(movement.amount),
        movement.reference,
        movement.notes
      ]);
      
      (doc as any).autoTable({
        startY: yPos + 10,
        head: [['التاريخ', 'النوع', 'المبلغ', 'المرجع', 'ملاحظات']],
        body: tableData,
        styles: { fontSize: 8, textColor: [0, 0, 0] },
        headStyles: { fillColor: [220, 220, 220] }
      });
    }
    
    doc.save(`supplier-movement-${supplierName}-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const getMovementTypeBadge = (type: string) => {
    switch (type) {
      case "purchase":
        return <Badge className="bg-blue-100 text-blue-800">مشتريات</Badge>;
      case "payment":
        return <Badge className="bg-red-100 text-red-800">مدفوعات</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            حركات المورد - {supplierName}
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
          <div className="hidden print:block mb-8 text-center">
            <h1 className="text-2xl font-bold">تقرير حركات المورد</h1>
            <h2 className="text-xl">{supplierName}</h2>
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
                      <SelectItem value="purchase">مشتريات</SelectItem>
                      <SelectItem value="payment">مدفوعات</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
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
                  <span className="self-center">إلى</span>
                  <Input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) =>
                      setDateRange((prev) => ({ ...prev, end: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">التاريخ</TableHead>
                      <TableHead className="text-right">النوع</TableHead>
                      <TableHead className="text-right">المبلغ</TableHead>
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
                          <TableCell className="text-right font-medium">
                            {formatPrice(movement.amount)}
                          </TableCell>
                          <TableCell className="text-right">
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
                      <span className="text-muted-foreground">إجمالي المشتريات: </span>
                      <span className="font-medium text-blue-600">
                        {formatPrice(filteredMovements.filter(m => m.type === 'purchase').reduce((sum, m) => sum + m.amount, 0))}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">إجمالي المدفوعات: </span>
                      <span className="font-medium text-red-600">
                        {formatPrice(filteredMovements.filter(m => m.type === 'payment').reduce((sum, m) => sum + m.amount, 0))}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">الرصيد المستحق: </span>
                      <span className="font-medium text-orange-600">
                        {formatPrice(
                          filteredMovements.filter(m => m.type === 'purchase').reduce((sum, m) => sum + m.amount, 0) -
                          filteredMovements.filter(m => m.type === 'payment').reduce((sum, m) => sum + m.amount, 0)
                        )}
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

export default SupplierMovement;
