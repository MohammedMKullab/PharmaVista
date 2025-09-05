
import React from "react";
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import SupplierForm from "./SupplierForm";

export interface Supplier {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  contact?: string;
  balance?: number;
  createdAt: string;
  updatedAt: string;
}

interface SupplierDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier?: Supplier;
  onSave: (formData: Omit<Supplier, 'id' | 'balance'>) => void;
  mode: 'add' | 'edit';
}

const SupplierDialog: React.FC<SupplierDialogProps> = ({
  open,
  onOpenChange,
  supplier,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === 'add' ? t("suppliers.newSupplier") : t("suppliers.editSupplier")}
          </DialogTitle>
          <DialogDescription>
            {mode === 'add' 
              ? "Add a new supplier to the system" 
              : "Update supplier information"}
          </DialogDescription>
        </DialogHeader>
        
        <SupplierForm 
          supplier={supplier} 
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)} 
        />
      </DialogContent>
    </Dialog>
  );
};

export default SupplierDialog;
