
import React from "react";
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import AuditForm from "./AuditForm";

export interface AuditItem {
  id: number;
  date: string;
  product: string;
  systemQuantity: number;
  actualQuantity: number;
  difference: number;
  differenceCost?: number;        // New: Difference cost
  user?: string;                  // New: User/employee
  pillsCount?: number;            // Number of pills
  stripsCount?: number;           // Number of strips
  notes?: string;
}

interface AuditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  audit?: AuditItem;
  onSave: (formData: Omit<AuditItem, 'id' | 'difference'>) => void;
  mode: 'add' | 'edit';
}

const AuditDialog: React.FC<AuditDialogProps> = ({
  open,
  onOpenChange,
  audit,
  onSave,
  mode,
}) => {
    const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === 'add' ? t("inventory.newAudit") : t("inventory.editAudit")}
          </DialogTitle>
          <DialogDescription>
            {mode === 'add' 
              ? t("inventory.newAuditDescription") 
              : t("inventory.editAuditDescription")}
          </DialogDescription>
        </DialogHeader>
        
        <AuditForm 
          audit={audit} 
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)} 
        />
      </DialogContent>
    </Dialog>
  );
};

export default AuditDialog;
