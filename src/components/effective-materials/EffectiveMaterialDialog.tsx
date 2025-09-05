import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import EffectiveMaterialForm from "./EffectiveMaterialForm";

export interface EffectiveMaterial {
  id?: number;
  name: string;
  description?: string;
  dosage?: string;
  createdAt: string;
}

interface EffectiveMaterialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  material?: EffectiveMaterial;
  onSave: (formData: Omit<EffectiveMaterial, "id">) => void;
  mode: "add" | "edit";
}

const EffectiveMaterialDialog: React.FC<EffectiveMaterialDialogProps> = ({
  open,
  onOpenChange,
  material,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? t("effective_materials.addMaterial") : t("effective_materials.editMaterial")}
          </DialogTitle>
        </DialogHeader>
        <EffectiveMaterialForm
          material={material}
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default EffectiveMaterialDialog;
