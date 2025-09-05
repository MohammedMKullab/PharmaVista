import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CashierShiftForm from "./CashierShiftForm";
import { CashierShift } from "@/db/db";

interface CashierShiftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shift?: CashierShift;
  onSave: (formData: Omit<CashierShift, "id">) => void;
  mode: "open" | "close";
}

const CashierShiftDialog: React.FC<CashierShiftDialogProps> = ({
  open,
  onOpenChange,
  shift,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "open" ? t("cashier_shifts.openShift") : t("cashier_shifts.closeShift")}
          </DialogTitle>
        </DialogHeader>
        <CashierShiftForm
          shift={shift}
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)}
          mode={mode}
        />
      </DialogContent>
    </Dialog>
  );
};

export default CashierShiftDialog;
