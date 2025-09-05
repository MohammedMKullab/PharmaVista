import React from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import PurchaseForm from "./PurchaseForm";

export interface Purchase {
  id: number;
  reference: string;
  supplier: string;
  date: string;
  status: "received" | "pending" | "returned";
  total: number;
  paid: number;
  due: number;
  items?: PurchaseItem[];
}

export interface PurchaseItem {
  id: number;
  product: string;
  quantity: number;
  price: number;
  total: number;
}

interface PurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  purchase?: Purchase;
  onSave: (formData: Omit<Purchase, "id" | "due">) => void;
  mode: "add" | "edit";
}

const PurchaseDialog: React.FC<PurchaseDialogProps> = ({
  open,
  onOpenChange,
  purchase,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add"
              ? t("purchases.newPurchase")
              : t("purchases.editPurchase")}
          </DialogTitle>
          <DialogDescription>
            {mode === "add"
              ? t("purchases.newPurchaseDescription")
              : t("purchases.editPurchaseDescription")}
          </DialogDescription>
        </DialogHeader>

        <PurchaseForm
          purchase={purchase}
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default PurchaseDialog;
