
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { format } from "date-fns";

interface ReportSummary {
  total: number;
  count: number;
  growth: number;
}

interface CompanyInfo {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
}

interface ReportPDFProps {
  title: string;
  subtitle?: string;
  columns: { key: string; label: string }[];
  data: Record<string, any>[];
  summary?: ReportSummary;
  companyInfo?: CompanyInfo;
}

export const processReportData = (
  data: any[], 
  reportType: string, 
  dateRange: { start: string; end: string }, 
  filters: any
) => {
  if (!data || !Array.isArray(data)) {
    return {
      processed: [],
      total: 0,
      count: 0,
      growth: 0,
    };
  }

  // Filter data by date range
  const filteredData = data.filter((item: any) => {
    if (!item.date) return true;
    const itemDate = new Date(item.date);
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    return itemDate >= startDate && itemDate <= endDate;
  });

  // Apply additional filters based on report type
  const processedData = filteredData.filter((item: any) => {
    if (filters.status !== 'all' && item.status !== filters.status) return false;
    if (filters.supplier !== 'all' && item.supplier !== filters.supplier) return false;
    if (filters.customer !== 'all' && item.customer !== filters.customer) return false;
    return true;
  });

  // Calculate totals
  const total = processedData.reduce((sum: number, item: any) => {
    return sum + (item.total || item.amount || 0);
  }, 0);

  const count = processedData.length;
  
  // Simple growth calculation (mock for now)
  const growth = Math.random() * 20 - 10; // Random growth between -10% and +10%

  return {
    processed: processedData,
    total,
    count,
    growth,
  };
};

export const generateReportPDF = ({
  title,
  subtitle,
  columns,
  data,
  summary,
  companyInfo,
}: ReportPDFProps): void => {
  // Create PDF document
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let yOffset = margin;

  // Add company info header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(companyInfo?.name || "PharmaVista", margin, yOffset);
  yOffset += 8;

  // Add company details
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  if (companyInfo?.address) {
    doc.text(companyInfo.address, margin, yOffset);
    yOffset += 5;
  }
  if (companyInfo?.phone) {
    doc.text(`Phone: ${companyInfo.phone}`, margin, yOffset);
    yOffset += 5;
  }
  if (companyInfo?.email) {
    doc.text(`Email: ${companyInfo.email}`, margin, yOffset);
    yOffset += 5;
  }
  
  // Add report title
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(title, pageWidth - margin, yOffset - 5, { align: "right" });
  
  // Add report subtitle if provided
  if (subtitle) {
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(subtitle, pageWidth - margin, yOffset, { align: "right" });
  }
  
  // Add generation date
  doc.setFontSize(10);
  doc.text(`Generated: ${format(new Date(), "PPP")}`, pageWidth - margin, yOffset + 5, { align: "right" });
  
  yOffset += 15;
  
  // Add horizontal separator line
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, yOffset, pageWidth - margin, yOffset);
  yOffset += 10;
  
  // Add summary boxes if available
  if (summary) {
    const boxWidth = (pageWidth - (margin * 2) - 10) / 3;
    const boxHeight = 25;
    
    // Box 1: Total
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(margin, yOffset, boxWidth, boxHeight, 2, 2, "F");
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    
    const totalText = summary.total ? `$${summary.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : `${summary.count}`;
    doc.text(totalText, margin + (boxWidth / 2), yOffset + 10, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    doc.text("Total", margin + (boxWidth / 2), yOffset + 18, { align: "center" });
    
    // Box 2: Count
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(margin + boxWidth + 5, yOffset, boxWidth, boxHeight, 2, 2, "F");
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.text(`${summary.count}`, margin + boxWidth + 5 + (boxWidth / 2), yOffset + 10, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    doc.text("Transactions", margin + boxWidth + 5 + (boxWidth / 2), yOffset + 18, { align: "center" });
    
    // Box 3: Growth
    doc.setFillColor(248, 249, 250);
    doc.roundedRect(margin + (boxWidth * 2) + 10, yOffset, boxWidth, boxHeight, 2, 2, "F");
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.text(`${summary.growth > 0 ? '+' : ''}${summary.growth}%`, margin + (boxWidth * 2) + 10 + (boxWidth / 2), yOffset + 10, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    doc.text("Growth", margin + (boxWidth * 2) + 10 + (boxWidth / 2), yOffset + 18, { align: "center" });
    
    yOffset += boxHeight + 10;
  }
  
  // Add table with data
  if (data && data.length > 0) {
    // Format headers and data for the table
    const headers = columns.map(col => col.label);
    const rows = data.map(row => columns.map(col => {
      const value = row[col.key];
      return value !== undefined && value !== null ? String(value) : '';
    }));
    
    // Add the table
    (doc as any).autoTable({
      head: [headers],
      body: rows,
      startY: yOffset,
      margin: { top: yOffset },
      headStyles: {
        fillColor: [52, 152, 219],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [248, 249, 250],
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
    });
    
    // Update the Y offset to be after the table
    yOffset = (doc as any).lastAutoTable.finalY + 10;
  }
  
  // Add the stamp at the bottom
  const stampSize = 30;
  const stampY = pageHeight - margin - stampSize;
  
  // Create a circular stamp
  doc.setDrawColor(0, 123, 255);
  doc.setLineWidth(0.5);
  doc.circle(pageWidth - margin - (stampSize / 2), stampY + (stampSize / 2), stampSize / 2);
  
  // Add text to stamp
  doc.setFontSize(6);
  doc.setTextColor(0, 123, 255);
  doc.text("OFFICIAL", pageWidth - margin - (stampSize / 2), stampY + (stampSize / 2) - 3, { align: "center" });
  doc.text("DOCUMENT", pageWidth - margin - (stampSize / 2), stampY + (stampSize / 2) + 3, { align: "center" });
  
  // Add footer
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(`© ${new Date().getFullYear()} ${companyInfo?.name || "PharmaVista"}. All rights reserved.`, 
    pageWidth / 2, pageHeight - margin, { align: "center" });
  
  // Save PDF with formatted name
  const safeTitleForFilename = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  doc.save(`${safeTitleForFilename}_report_${format(new Date(), "yyyy-MM-dd")}.pdf`);
};
