
import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Printer, FileText } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { CashierShift } from "@/db/db";
import { useCurrency } from "@/contexts/CurrencyContext";

interface ShiftPrintActionsProps {
  shifts: CashierShift[];
}

const ShiftPrintActions: React.FC<ShiftPrintActionsProps> = ({ shifts }) => {
  const { formatPrice } = useCurrency();

  // Updated to calculate difference based on cash sales only
  const calculateDifference = (startingCash: number, endingCash?: number, cashSales?: number) => {
    if (!endingCash) return 0;
    const expectedCash = startingCash + (cashSales || 0);
    return endingCash - expectedCash;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape orientation for better table layout
    
    // Add Arabic font support
    pdf.setLanguage('ar');
    
    // Company header
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('PharmaVista', 20, 20);
    
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'normal');
    pdf.text('تقرير ورديات الصندوق', 20, 30);
    
    pdf.setFontSize(10);
    pdf.text(`تاريخ التقرير: ${new Date().toLocaleDateString('ar-EG')}`, 20, 40);
    
    // Prepare table data with updated payment method columns
    const tableData = shifts.map(shift => {
      const difference = calculateDifference(shift.startingCash, shift.endingCash, shift.cashSales);
      return [
        shift.cashierName,
        new Date(shift.startDate).toLocaleDateString('ar-EG'),
        shift.endDate ? new Date(shift.endDate).toLocaleDateString('ar-EG') : '-',
        formatPrice(shift.startingCash),
        shift.endingCash ? formatPrice(shift.endingCash) : '-',
        formatPrice(shift.cashSales || 0),
        formatPrice(shift.cardSales || 0),
        formatPrice(shift.ewalletSales || 0),
        formatPrice(shift.totalSales),
        `${difference >= 0 ? '+' : ''}${formatPrice(difference)}`,
        shift.status === 'open' ? 'مفتوحة' : 'مغلقة'
      ];
    });

    // Add table with updated headers
    autoTable(pdf, {
      head: [['الكاشير', 'تاريخ البداية', 'تاريخ النهاية', 'رصيد البداية', 'رصيد النهاية', 'المبيعات النقدية', 'مبيعات البطاقة', 'المحافظ الإلكترونية', 'إجمالي المبيعات', 'الفارق', 'الحالة']],
      body: tableData,
      startY: 50,
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: 'bold',
      },
      columnStyles: {
        9: { // Difference column
          cellPadding: 2,
        }
      },
      didParseCell: function(data) {
        // Color the difference column based on positive/negative values
        if (data.column.index === 9 && data.section === 'body') {
          const value = data.cell.text[0];
          if (value.startsWith('+') || (!value.startsWith('-') && value !== '-')) {
            data.cell.styles.textColor = [34, 139, 34]; // Green for positive
          } else if (value.startsWith('-')) {
            data.cell.styles.textColor = [220, 20, 60]; // Red for negative
          }
        }
      }
    });

    // Add summary if there are shifts
    if (shifts.length > 0) {
      const totalCashSales = shifts.reduce((sum, shift) => sum + (shift.cashSales || 0), 0);
      const totalCardSales = shifts.reduce((sum, shift) => sum + (shift.cardSales || 0), 0);
      const totalEwalletSales = shifts.reduce((sum, shift) => sum + (shift.ewalletSales || 0), 0);
      const totalSales = shifts.reduce((sum, shift) => sum + shift.totalSales, 0);
      const totalDifference = shifts.reduce((sum, shift) => {
        return sum + calculateDifference(shift.startingCash, shift.endingCash, shift.cashSales);
      }, 0);

      const finalY = (pdf as any).lastAutoTable.finalY + 20;
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('ملخص التقرير:', 20, finalY);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`عدد الورديات: ${shifts.length}`, 20, finalY + 10);
      pdf.text(`إجمالي المبيعات النقدية: ${formatPrice(totalCashSales)}`, 20, finalY + 20);
      pdf.text(`إجمالي مبيعات البطاقة: ${formatPrice(totalCardSales)}`, 20, finalY + 30);
      pdf.text(`إجمالي المحافظ الإلكترونية: ${formatPrice(totalEwalletSales)}`, 20, finalY + 40);
      pdf.text(`إجمالي المبيعات: ${formatPrice(totalSales)}`, 20, finalY + 50);
      pdf.text(`إجمالي الفارق: ${totalDifference >= 0 ? '+' : ''}${formatPrice(totalDifference)}`, 20, finalY + 60);
    }

    // Add footer
    const pageCount = pdf.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.text(`صفحة ${i} من ${pageCount}`, pdf.internal.pageSize.width - 30, pdf.internal.pageSize.height - 10);
      pdf.text('© PharmaVista - نظام إدارة الصيدليات', 20, pdf.internal.pageSize.height - 10);
    }

    // Save the PDF
    pdf.save(`تقرير-ورديات-الصندوق-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrint}
        className="flex items-center gap-2"
      >
        <Printer className="h-4 w-4" />
        طباعة
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleExportPDF}
        className="flex items-center gap-2"
      >
        <FileText className="h-4 w-4" />
        تصدير PDF
      </Button>
    </div>
  );
};

export default ShiftPrintActions;
