import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import { Button } from "@/components/ui/button";
import {
  PlusCircle,
  Pencil,
  Trash2,
  AlertCircle,
  BarChart2,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import ProductDialog, { Product } from "@/components/products/ProductDialog";
import ProductMovement from "@/components/products/ProductMovement";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";
import { useToast } from "@/hooks/use-toast";
import { useOfflineData } from "@/hooks/useOfflineData";
import { ProductCategory } from "@/db/db";

const Products: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(
    undefined
  );
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [movementDialogOpen, setMovementDialogOpen] = useState(false);

  // Use the offline data hook
  const {
    data: products,
    loading,
    error,
    addOrUpdate: saveProduct,
    remove: deleteProduct,
  } = useOfflineData<Product>("products", "/api/products");

  // Define columns for DataTable
  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: t("products.name") },
    { key: "category", label: t("products.category") },
    { key: "supplier", label: t("products.supplier") },
    { key: "price", label: t("products.price") },
    { key: "cost", label: t("products.cost") },
    { key: "stock", label: t("products.stock") },
    // {
    //   key: "cansNumber",
    //   label: "Cans",
    //   render: (product: Product) => product.cansNumber || "-",
    // },
    {
      key: "stripsNumber",
      label: t("products.stripsNumber"),
      render: (product: Product) => product.stripsNumber || "-",
    },
    {
      key: "pillsNumber",
      label: t("products.pillsNumber"),
      render: (product: Product) => product.pillsNumber || "-",
    },
    { key: "expiry", label: t("products.expiry") },
    {
      key: "actions",
      label: t("common.actions"),
      render: (product: Product) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleMovementClick(product)}
            title="Product Movements"
          >
            <BarChart2 className="h-4 w-4 text-blue-600" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditClick(product)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteClick(product)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  // Get unique categories for the filter
  // const categories = Array.from(new Set(products?.map((p) => p.category) || []));
  const { data: categories } = useOfflineData<ProductCategory>(
    "categories",
    "/api/categories"
  );
  // Apply filters
  const filteredProducts =
    products?.filter((product) => {
      if (categoryFilter !== "all" && product.category !== categoryFilter)
        return false;
      if (stockFilter === "low" && product.stock >= 50) return false;
      return true;
    }) || [];

  // Open add product dialog
  const handleAddClick = () => {
    setSelectedProduct(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  // Open edit product dialog
  const handleEditClick = (product: Product) => {
    setSelectedProduct(product);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  // Open delete confirmation dialog
  const handleDeleteClick = (product: Product) => {
    setSelectedProduct(product);
    setDeleteDialogOpen(true);
  };

  // Open movement dialog
  const handleMovementClick = (product: Product) => {
    setSelectedProduct(product);
    setMovementDialogOpen(true);
  };

  // Save product (add or edit)
  const handleSaveProduct = async (formData: Omit<Product, "id">) => {
    try {
      if (dialogMode === "add") {
        // Create a new product
        await saveProduct(formData);
        toast({
          title: "Success",
          description: "Product added successfully",
        });
      } else {
        // Update existing product
        if (selectedProduct) {
          await saveProduct({
            ...selectedProduct,
            ...formData,
          });
          toast({
            title: "Success",
            description: "Product updated successfully",
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      console.error("Error saving product:", error);
      toast({
        title: "Error",
        description: "Failed to save product",
        variant: "destructive",
      });
    }
  };

  // Delete product
  const handleDeleteProduct = async () => {
    try {
      if (selectedProduct) {
        await deleteProduct(selectedProduct.id);
        setDeleteDialogOpen(false);
        toast({
          title: "Success",
          description: "Product deleted successfully",
        });
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      toast({
        title: "Error",
        description: "Failed to delete product",
        variant: "destructive",
      });
    }
  };

  // Get low stock products
  const lowStockCount = products?.filter((p) => p.stock < 50).length || 0;

  if (loading) {
    return <div className="flex justify-center p-8">Loading products...</div>;
  }

  if (error) {
    return (
      <div className="text-destructive p-8">
        Error loading products: {error.message}
      </div>
    );
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("products.title")}
        subtitle={t("products.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <PlusCircle className="me-2 h-4 w-4" />
            {t("products.newProduct")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <div className="w-full sm:w-auto">
                <Select
                  value={categoryFilter}
                  onValueChange={setCategoryFilter}
                >
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder={t("products.category")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {t("products.allCategories")}
                    </SelectItem>
                    {categories.map((category, index) => (
                      <SelectItem key={index} value={category.name}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full sm:w-auto">
                <Select value={stockFilter} onValueChange={setStockFilter} >
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Stock Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("products.all_stock")}</SelectItem>
                    <SelectItem value="low">
                      {t("products.lowStock")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {lowStockCount > 0 && (
          <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
            <CardContent className="pt-6 flex items-center">
              <AlertCircle className="h-5 w-5 text-yellow-500 dark:text-yellow-400 me-2" />
              <div className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                {lowStockCount} {t("products.low_stock")}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <DataTable
        data={filteredProducts}
        columns={columns}
        title={t("products.title")}
      />

      {/* Add/Edit Product Dialog */}
      <ProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={selectedProduct}
        onSave={handleSaveProduct}
        mode={dialogMode}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        description={`Are you sure you want to delete ${selectedProduct?.name}? This action cannot be undone.`}
      />

      {/* Product Movement Dialog */}
      {selectedProduct && (
        <ProductMovement
          open={movementDialogOpen}
          onOpenChange={setMovementDialogOpen}
          productId={selectedProduct.id}
          productName={selectedProduct.name}
        />
      )}
    </div>
  );
};

export default Products;
