
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import PharmacyForm from "./PharmacyForm";

interface Pharmacy {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  license_number?: string;
  max_cashiers: number;
  max_managers: number;
  created_at: string;
}

interface PharmacyFormData extends Omit<Pharmacy, "id" | "created_at"> {
  manager_name?: string;
  manager_email?: string;
  manager_password?: string;
}

interface PharmacyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pharmacy?: Pharmacy;
  onSave: (formData: PharmacyFormData) => void;
}

const PharmacyDialog: React.FC<PharmacyDialogProps> = ({
  open,
  onOpenChange,
  pharmacy,
  onSave,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {pharmacy ? "تعديل بيانات الصيدلية" : "إضافة صيدلية جديدة"}
          </DialogTitle>
          <DialogDescription>
            {pharmacy 
              ? "قم بتعديل بيانات الصيدلية وإعداداتها" 
              : "أدخل بيانات الصيدلية الجديدة وبيانات مدير الصيدلية"}
          </DialogDescription>
        </DialogHeader>
        
        <PharmacyForm 
          pharmacy={pharmacy} 
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)} 
        />
      </DialogContent>
    </Dialog>
  );
};

export default PharmacyDialog;
