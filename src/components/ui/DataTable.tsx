import React, { useState, useRef } from "react";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { useReactToPrint } from "react-to-print";
import { useTranslation } from "react-i18next";
import { Button } from "./button";
import { Input } from "./input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import {
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  ColumnDef,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Printer,
  SlidersHorizontal,
} from "lucide-react";
import { ScrollArea } from "./scroll-area";
import { generateReportPDF } from "@/utils/reportUtils";

interface DataTableProps {
  data: any[];
  columns: any[];
  title?: string;
  exportable?: boolean;
  printable?: boolean;
  pageSize?: number;
}

const DataTable: React.FC<DataTableProps> = ({
  data,
  columns,
  title = "",
  exportable = false,
  printable = false,
  pageSize = 10,
}) => {
  const { t } = useTranslation();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState({});
  const [searchText, setSearchText] = useState("");

  const printableRef = useRef<HTMLDivElement>(null);

  const tableColumns: ColumnDef<any>[] = columns.map((col: any) => {
    // Skip the actions column in exports/prints
    if (col.key === "actions") {
      return {
        accessorKey: col.key,
        header: col.label,
        cell: ({ row }) => {
          const item = row.original;
          return col.render ? col.render(item) : item[col.key];
        },
        enableSorting: false,
      };
    }

    return {
      accessorKey: col.key,
      header: col.label,
      cell: ({ row }) => {
        const item = row.original;
        return col.render ? col.render(item) : item[col.key];
      },
    };
  });

  // Configure table
  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      globalFilter: searchText,
    },
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: (row, columnId, value) => {
      const safeValue = String(value || "").toLowerCase();
      const cellValue = String(row.getValue(columnId) || "").toLowerCase();
      return cellValue.includes(safeValue);
    },
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  // Handle printing - Use contentRef instead of content property
  const handlePrint = useReactToPrint({
    documentTitle: title || "Data Export",
    onAfterPrint: () => console.log("Print completed"),
    contentRef: printableRef,
    onBeforePrint: () => {
      return new Promise((resolve) => {
        setTimeout(() => resolve(), 1000);
      });
    },
    onPrintError: () => {},
    preserveAfterPrint: true,
    pageStyle: `
      @page {
        size: A4;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
    `,
  });

  // Handle export using the new utility
  const handleExport = () => {
    // Format data for export
    const exportData = table.getFilteredRowModel().rows.map((row) => {
      const rowData: Record<string, any> = {};
      columns
        .filter(
          (col) => col.key !== "actions" && columnVisibility[col.key] !== false
        )
        .forEach((col) => {
          rowData[col.key] = row.original[col.key];
        });
      return rowData;
    });

    // Export using the utility
    generateReportPDF({
      title: title || "Data Export",
      columns: columns.filter(
        (col) => col.key !== "actions" && columnVisibility[col.key] !== false
      ),
      data: exportData,
      companyInfo: {
        name: "PharmaVista",
        address: "123 Pharmacy St, Medical District",
        phone: "+1 (555) 123-4567",
        email: "info@pharmavista.com",
      },
      summary: {
        total: exportData.reduce((sum, item) => {
          const totalField = item.total || item.amount;
          return sum + (parseFloat(totalField) || 0);
        }, 0),
        count: exportData.length,
        growth: 0, // No growth calculation in exports
      },
    });
  };

  // Filter visible columns (excluding actions for print view)
  const printColumns = columns.filter(
    (col) => col.key !== "actions" && columnVisibility[col.key] !== false
  );

  return (
    <div className="grid space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-3">
        <Input
          placeholder={`${t("common.search")}...`}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="max-w-sm"
        />

        <div className="flex gap-2">
          {exportable && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="flex items-center gap-1"
            >
              <Download className="h-4 w-4" />
              <span>{t("common.export")}</span>
            </Button>
          )}

          {printable && (
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="flex items-center gap-1"
            >
              <Printer className="h-4 w-4" />
              <span>{t("common.print")}</span>
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{t("common.columns")}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  const label = columns.find(
                    (col) => col.key === column.id
                  )?.label;
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(value)
                      }
                    >
                      {label || column.id}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="flex flex-col  overflow-x-auto">
        {/* <ScrollArea className="h-[calc(100vh-20rem)] md:h-auto flex flex-col  overflow-x-auto"> */}
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  {t("common.noData")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronsLeft className="h-4 w-4 rtl:rotate-180" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </Button>

          <div className="flex items-center gap-1">
            <span className="text-sm font-medium">
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()}
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <ChevronsRight className="h-4 w-4 rtl:rotate-180" />
          </Button>
        </div>
      </div>

      {/* Printable version - hidden until print */}
      <div className="hidden">
        <div ref={printableRef}>
          <div className="p-4">
            {title && <h2 className="text-xl font-bold mb-4">{title}</h2>}
            <Table>
              <TableHeader>
                <TableRow>
                  {printColumns.map((col) => (
                    <TableHead key={col.key}>{col.label}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data
                  .filter((row) => {
                    if (!searchText) return true;
                    // Simple search across all fields
                    return Object.values(row).some(
                      (value) =>
                        value &&
                        value
                          .toString()
                          .toLowerCase()
                          .includes(searchText.toLowerCase())
                    );
                  })
                  .map((row, index) => (
                    <TableRow key={index}>
                      {printColumns.map((col) => (
                        <TableCell key={col.key}>
                          {col.render
                            ? col.render(row)
                            : row[col.key]?.toString() || ""}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
              </TableBody>
            </Table>

            {/* Official stamp for prints */}
            <div className="mt-8 text-center">
              <div className="inline-block relative">
                <div className="border-2 border-primary rounded-full w-24 h-24 mx-auto opacity-70 flex items-center justify-center">
                  <div className="text-xs text-center">
                    <p className="font-bold">PHARMAVISTA</p>
                    <p>OFFICIAL DOCUMENT</p>
                  </div>
                </div>
              </div>
              <p className="text-xs mt-2 text-muted-foreground">
                © {new Date().getFullYear()} PharmaVista. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
