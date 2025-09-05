import React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CategoryForm from "./CategoryForm";

export interface ProductCategory {
  id?: number;
  name: string;
  description?: string;
  createdAt: string;
}

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: ProductCategory;
  onSave: (formData: Omit<ProductCategory, "id">) => void;
  mode: "add" | "edit";
}

const CategoryDialog: React.FC<CategoryDialogProps> = ({
  open,
  onOpenChange,
  category,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? t("product_categories.addCategory") : t("product_categories.editCategory")}
          </DialogTitle>
        </DialogHeader>
        <CategoryForm
          category={category}
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default CategoryDialog;
