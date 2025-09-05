import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import PaymentForm from "./PaymentForm";

export interface Payment {
  id: number;
  date: string;
  type: "incoming" | "outgoing";
  amount: number;
  reference: string;
  relatedTo: string;
  notes?: string;
}

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment?: Payment;
  onSave: (formData: Omit<Payment, "id">) => void;
  mode: "add" | "edit";
}

const PaymentDialog: React.FC<PaymentDialogProps> = ({
  open,
  onOpenChange,
  payment,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add"
              ? t("payments.newPayment")
              : t("payments.editPayment")}
          </DialogTitle>
          <DialogDescription>
            {mode === "add"
              ? t("payments.newPaymentDescription")
              : t("payments.editPaymentDescription")}
          </DialogDescription>
        </DialogHeader>

        <PaymentForm
          payment={payment}
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default PaymentDialog;
