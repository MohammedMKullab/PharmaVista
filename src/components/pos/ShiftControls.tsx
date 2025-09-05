import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  Clock,
  DollarSign,
  CreditCard,
  Wallet,
} from "lucide-react";
import { CashierShift } from "@/db/db";
import { useCurrency } from "@/contexts/CurrencyContext";
import CashierShiftDialog from "@/components/cashier/CashierShiftDialog";

interface ShiftControlsProps {
  activeShift: CashierShift | undefined;
  shiftDialogOpen: boolean;
  setShiftDialogOpen: (open: boolean) => void;
  shiftMode: "open" | "close";
  setShiftMode: (mode: "open" | "close") => void;
  handleOpenShift: (shiftData: Omit<CashierShift, "id">) => Promise<void>;
  handleCloseShift: (shiftData: Omit<CashierShift, "id">) => Promise<void>;
}

const ShiftControls: React.FC<ShiftControlsProps> = ({
  activeShift,
  shiftDialogOpen,
  setShiftDialogOpen,
  shiftMode,
  setShiftMode,
  handleOpenShift,
  handleCloseShift,
}) => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();

  return (
    <div className="flex items-center gap-4">
      {activeShift ? (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">
                {t("cashier_shifts.open")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-700">
                {t("cashier_shifts.startingCash")}:{" "}
                {formatPrice(activeShift.startingCash)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-700">
                {t("cashier_shifts.cashSales")}:{" "}
                {formatPrice(activeShift.cashSales || 0)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-700">
                {t("cashier_shifts.cardSales")}:{" "}
                {formatPrice(activeShift.cardSales || 0)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-700">
                {t("cashier_shifts.ewalletSales")}:{" "}
                {formatPrice(activeShift.ewalletSales || 0)}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShiftMode("close");
                setShiftDialogOpen(true);
              }}
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              {t("cashier_shifts.closeShift")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="flex items-center gap-4 p-4">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <span className="text-sm font-medium text-red-800">
              {t("cashier_shifts.closed")}
            </span>
            <Button
              size="sm"
              onClick={() => {
                setShiftMode("open");
                setShiftDialogOpen(true);
              }}
              className="bg-green-600 hover:bg-green-700"
            >
              {t("cashier_shifts.openShift")}
            </Button>
          </CardContent>
        </Card>
      )}

      <CashierShiftDialog
        open={shiftDialogOpen}
        onOpenChange={setShiftDialogOpen}
        shift={activeShift}
        onSave={shiftMode === "open" ? handleOpenShift : handleCloseShift}
        mode={shiftMode}
      />
    </div>
  );
};

export default ShiftControls;
