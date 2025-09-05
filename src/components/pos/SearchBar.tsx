import React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ScanLine, QrCode } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Customer } from "@/db/db";
import { SaleTab } from "./POSTypes";

interface SearchBarProps {
  activeSale: SaleTab;
  customers: Customer[];
  setScannerOpen: (open: boolean) => void;
  handleSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleCustomerChange: (customerId: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  activeSale,
  customers,
  setScannerOpen,
  handleSearchChange,
  handleCustomerChange,
}) => {
  const { t } = useTranslation();

  return (
    <Card className="shadow-lg border-0 mb-4">
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("pos.searchProduct")}
              value={activeSale.searchTerm}
              onChange={handleSearchChange}
              className="pl-10 h-12 text-lg"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setScannerOpen(true)}
              className="h-12 px-6 bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200"
            >
              <ScanLine className="h-5 w-5 mr-2" />
              Scanner
            </Button>
            <Button
              variant="outline"
              onClick={() => setScannerOpen(true)}
              className="h-12 px-6 bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
            >
              <QrCode className="h-5 w-5 mr-2" />
              QR Code
            </Button>
          </div>
          <Select value={activeSale.customer} onValueChange={handleCustomerChange}>
            <SelectTrigger className="w-full sm:w-[250px] h-12">
              <SelectValue placeholder={t("pos.selectCustomer")} />
            </SelectTrigger>
            <SelectContent>
              {customers.map((c) => (
                <SelectItem key={c.id} value={c.id.toString()}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};

export default SearchBar; 