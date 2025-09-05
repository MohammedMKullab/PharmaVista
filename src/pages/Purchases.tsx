
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import { Button } from "@/components/ui/button";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";
import PurchaseDialog, {
  Purchase,
} from "@/components/purchases/PurchaseDialog";
import { useOfflineData } from "@/hooks/useOfflineData";

const Purchases: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [supplierFilter, setSupplierFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<
    Purchase | undefined
  >(undefined);
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  // Use the offline data hook
  const { 
    data: purchases, 
    loading, 
    error, 
    addOrUpdate: savePurchase, 
    remove: deletePurchase 
  } = useOfflineData<Purchase>('purchases', '/api/purchases');

  // Define columns for DataTable
  const columns = [
    { key: "id", label: "ID" },
    { key: "reference", label: t("purchases.reference") },
    { key: "supplier", label: t("purchases.supplier") },
    { key: "date", label: t("purchases.date") },
    { key: "status", label: t("purchases.status") },
    { key: "total", label: t("purchases.total") },
    { key: "paid", label: t("purchases.paid") },
    { key: "due", label: t("purchases.due") },
    {
      key: "actions",
      label: t("common.actions"),
      render: (purchase: Purchase) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditClick(purchase)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteClick(purchase)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  // Get unique suppliers for the filter
  const suppliers = Array.from(new Set(purchases?.map((p) => p.supplier) || []));

  // Apply filters
  const filteredPurchases = purchases?.filter((purchase) => {
    if (statusFilter !== "all" && purchase.status !== statusFilter)
      return false;
    if (supplierFilter !== "all" && purchase.supplier !== supplierFilter)
      return false;
    return true;
  }) || [];

  // Open add purchase dialog
  const handleAddClick = () => {
    setSelectedPurchase(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  // Open edit purchase dialog
  const handleEditClick = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  // Open delete confirmation dialog
  const handleDeleteClick = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setDeleteDialogOpen(true);
  };

  // Save purchase (add or edit)
  const handleSavePurchase = async (formData: Omit<Purchase, "id" | "due">) => {
    try {
      const due = formData.total - formData.paid;

      if (dialogMode === "add") {
        // Create a new purchase
        await savePurchase({
          ...formData,
          due: due,
        });
        toast({
          title: "Success",
          description: "Purchase added successfully",
        });
      } else {
        // Update existing purchase
        if (selectedPurchase) {
          await savePurchase({
            ...selectedPurchase,
            ...formData,
            due: due,
          });
          toast({
            title: "Success",
            description: "Purchase updated successfully",
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      console.error("Error saving purchase:", error);
      toast({
        title: "Error",
        description: "Failed to save purchase",
        variant: "destructive",
      });
    }
  };

  // Delete purchase
  const handleDeletePurchase = async () => {
    try {
      if (selectedPurchase) {
        await deletePurchase(selectedPurchase.id);
        setDeleteDialogOpen(false);
        toast({
          title: "Success",
          description: "Purchase deleted successfully",
        });
      }
    } catch (error) {
      console.error("Error deleting purchase:", error);
      toast({
        title: "Error",
        description: "Failed to delete purchase",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading purchases...</div>;
  }

  if (error) {
    return <div className="text-destructive p-8">Error loading purchases: {error.message}</div>;
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("purchases.title")}
        subtitle={t("purchases.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {t("purchases.newPurchase")}
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="w-full sm:w-auto">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder={t("purchases.status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="received">
                    {t("purchases.received")}
                  </SelectItem>
                  <SelectItem value="pending">
                    {t("purchases.pending")}
                  </SelectItem>
                  <SelectItem value="returned">
                    {t("purchases.returned")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-auto">
              <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder={t("purchases.supplier")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Suppliers</SelectItem>
                  {suppliers.map((supplier, index) => (
                    <SelectItem key={index} value={supplier}>
                      {supplier}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <DataTable
        data={filteredPurchases}
        columns={columns}
        title={t("purchases.title")}
        exportable={true}
        printable={true}
      />

      {/* Add/Edit Purchase Dialog */}
      <PurchaseDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        purchase={selectedPurchase}
        onSave={handleSavePurchase}
        mode={dialogMode}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeletePurchase}
        title={t("purchases.deletePurchase")}
        description={`${t("common.confirmDelete")} ${
          selectedPurchase?.reference
        }? ${t("common.cannotBeUndone")}`}
      />
    </div>
  );
};

export default Purchases;
