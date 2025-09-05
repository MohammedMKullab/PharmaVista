
import React from "react";
import { format } from "date-fns";

interface PrintableContentProps {
  title: string;
  subtitle?: string;
  columns: { key: string; label: string }[];
  data: Record<string, any>[];
  companyInfo?: {
    name: string;
    address?: string;
    phone?: string;
    email?: string;
    logo?: string;
  };
}

const PrintableContent = React.forwardRef<HTMLDivElement, PrintableContentProps>(
  ({ title, subtitle, columns, data, companyInfo }, ref) => {
    const currentDate = format(new Date(), "PPP");
    
    return (
      <div ref={ref} className="p-8 bg-white text-black print:block">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b pb-4">
          <div>
            {companyInfo?.logo && (
              <img 
                src={companyInfo.logo} 
                alt="Company Logo" 
                className="h-16 mb-2" 
              />
            )}
            <h1 className="text-2xl font-bold">{companyInfo?.name || "PharmaVista"}</h1>
            {companyInfo?.address && <p className="text-sm">{companyInfo.address}</p>}
            <div className="flex flex-col md:flex-row md:space-x-4">
              {companyInfo?.phone && <p className="text-sm">Phone: {companyInfo.phone}</p>}
              {companyInfo?.email && <p className="text-sm">Email: {companyInfo.email}</p>}
            </div>
          </div>
          <div className="text-right mt-4 md:mt-0">
            <h2 className="text-xl font-bold">{title}</h2>
            {subtitle && <p className="text-gray-600">{subtitle}</p>}
            <p className="text-sm mt-1">Generated: {currentDate}</p>
          </div>
        </div>
        
        {/* Table */}
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              {columns.map((column) => (
                <th key={column.key} className="border p-2 text-left">{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b">
                  {columns.map((column) => (
                    <td key={`${rowIndex}-${column.key}`} className="border p-2">
                      {row[column.key] !== undefined ? 
                        typeof row[column.key] === 'object' ? 
                          JSON.stringify(row[column.key]) : 
                          String(row[column.key])
                        : ''}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="text-center p-4">
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        {/* Official Stamp */}
        <div className="mt-12 flex flex-col items-center">
          <div className="relative w-32 h-32">
            <div className="absolute inset-0 border-4 border-blue-600 rounded-full opacity-50"></div>
            <div className="absolute inset-5 border-2 border-blue-600 rounded-full"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="font-bold text-blue-800">PHARMAVISTA</p>
              <p className="text-xs text-blue-800">OFFICIAL REPORT</p>
              <p className="text-xs mt-1">{format(new Date(), "yyyy-MM-dd")}</p>
            </div>
          </div>
          
          {/* Footer */}
          <div className="mt-6 pt-4 border-t text-center text-sm text-gray-500 w-full">
            <p>© {new Date().getFullYear()} PharmaVista. All rights reserved.</p>
            <p className="mt-1">This document is computer generated and does not require a signature.</p>
          </div>
        </div>
      </div>
    );
  }
);

PrintableContent.displayName = "PrintableContent";

export default PrintableContent;
