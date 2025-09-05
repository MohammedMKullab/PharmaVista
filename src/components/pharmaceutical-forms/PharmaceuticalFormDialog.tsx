import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import PharmaceuticalFormForm from "./PharmaceuticalFormForm";

export interface PharmaceuticalForm {
  id?: number;
  name: string;
  description?: string;
  createdAt: string;
}

interface PharmaceuticalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form?: PharmaceuticalForm;
  onSave: (formData: Omit<PharmaceuticalForm, "id">) => void;
  mode: "add" | "edit";
}

const PharmaceuticalFormDialog: React.FC<PharmaceuticalFormDialogProps> = ({
  open,
  onOpenChange,
  form,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? t("pharmaceutical_forms.addForm") : t("pharmaceutical_forms.editForm")}
          </DialogTitle>
        </DialogHeader>
        <PharmaceuticalFormForm
          form={form}
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default PharmaceuticalFormDialog;
