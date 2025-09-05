
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ProductForm from "./ProductForm";
import { useTranslation } from "react-i18next";

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  supplier: string;
  price: number;
  cost: number;
  stock: number;
  expiry?: string;
  barcode?: string;
  pharmaceuticalForm?: string;
  effectiveMaterial?: string;
  cansNumber?: number;
  stripsNumber?: number;
  pillsNumber?: number;
}

interface ProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product;
  onSave: (formData: Omit<Product, "id">) => void;
  mode: "add" | "edit";
}

const ProductDialog: React.FC<ProductDialogProps> = ({
  open,
  onOpenChange,
  product,
  onSave,
  mode,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add"
              ? t("products.newProduct")
              : t("products.editProduct")}
          </DialogTitle>
        </DialogHeader>
        <ProductForm
          product={product}
          onSubmit={onSave}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default ProductDialog;
