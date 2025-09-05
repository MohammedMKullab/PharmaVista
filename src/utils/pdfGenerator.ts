
import { generateReportPDF } from './reportUtils';

export const generatePDF = (reportData: any, reportType: string, dateRange: { start: string; end: string }) => {
  const columns = getColumnsForReportType(reportType);
  const title = `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`;
  const subtitle = `Period: ${dateRange.start} to ${dateRange.end}`;
  
  generateReportPDF({
    title,
    subtitle,
    columns,
    data: reportData.processed || [],
    summary: {
      total: reportData.total || 0,
      count: reportData.count || 0,
      growth: reportData.growth || 0,
    },
    companyInfo: {
      name: "PharmaVista",
      address: "123 Pharmacy Street, Medical District",
      phone: "+1 (555) 123-4567",
      email: "info@pharmavista.com",
    },
  });
};

const getColumnsForReportType = (reportType: string) => {
  switch (reportType) {
    case 'sales':
      return [
        { key: 'date', label: 'Date' },
        { key: 'customer', label: 'Customer' },
        { key: 'items', label: 'Items' },
        { key: 'paymentMethod', label: 'Payment Method' },
        { key: 'total', label: 'Amount' },
      ];
    case 'purchases':
      return [
        { key: 'reference', label: 'Reference' },
        { key: 'date', label: 'Date' },
        { key: 'supplier', label: 'Supplier' },
        { key: 'status', label: 'Status' },
        { key: 'total', label: 'Total' },
        { key: 'due', label: 'Due' },
      ];
    case 'payments':
      return [
        { key: 'date', label: 'Date' },
        { key: 'reference', label: 'Reference' },
        { key: 'type', label: 'Type' },
        { key: 'relatedTo', label: 'Related To' },
        { key: 'amount', label: 'Amount' },
      ];
    case 'inventory':
      return [
        { key: 'name', label: 'Product Name' },
        { key: 'category', label: 'Category' },
        { key: 'price', label: 'Price' },
        { key: 'stock', label: 'Stock' },
        { key: 'value', label: 'Value' },
      ];
    default:
      return [];
  }
};
