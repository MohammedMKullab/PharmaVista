
import React from "react";
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import CustomerForm from "./CustomerForm";

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  debt?: number;
  lastPurchase?: string;
  createdAt: string;
  updatedAt: string;
}

interface CustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer;
  onSave: (formData: Omit<Customer, 'id' | 'debt' | 'lastPurchase'>) => void;
  mode: 'add' | 'edit';
}

const CustomerDialog: React.FC<CustomerDialogProps> = ({
  open,
  onOpenChange,
  customer,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === 'add' ? t("customers.newCustomer") : t("customers.editCustomer")}
          </DialogTitle>
          <DialogDescription>
            {mode === 'add' 
              ? "Add a new customer to the system" 
              : "Update customer information"}
          </DialogDescription>
        </DialogHeader>
        
        <CustomerForm 
          customer={customer} 
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)} 
        />
      </DialogContent>
    </Dialog>
  );
};

export default CustomerDialog;
