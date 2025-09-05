import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import { Button } from "@/components/ui/button";
import { PlusCircle, Pencil, Trash2, History } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SupplierDialog, {
  Supplier,
} from "@/components/suppliers/SupplierDialog";
import SupplierMovement from "@/components/suppliers/SupplierMovement";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";
import { useToast } from "@/hooks/use-toast";
import { useOfflineData } from "@/hooks/useOfflineData";
import PageLoading from "@/components/ui/PageLoading";
import { useCurrency } from "@/contexts/CurrencyContext";

const Suppliers: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { formatPrice } = useCurrency();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [movementDialogOpen, setMovementDialogOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<
    Supplier | undefined
  >(undefined);
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  // Use the offline data hook
  const { 
    data: suppliers, 
    loading, 
    error, 
    addOrUpdate: saveSupplier, 
    remove: deleteSupplier 
  } = useOfflineData<Supplier>('suppliers', '/api/suppliers');

  // Calculate total balance
  const totalBalance = suppliers?.reduce((sum, supplier) => {
    return sum + (supplier.balance || 0);
  }, 0) || 0;

  const suppliersWithBalance = suppliers?.filter(supplier => (supplier.balance || 0) !== 0).length || 0;
  const positiveBalance = suppliers?.reduce((sum, supplier) => {
    const balance = supplier.balance || 0;
    return sum + (balance > 0 ? balance : 0);
  }, 0) || 0;
  const negativeBalance = suppliers?.reduce((sum, supplier) => {
    const balance = supplier.balance || 0;
    return sum + (balance < 0 ? Math.abs(balance) : 0);
  }, 0) || 0;

  // Define columns for DataTable with action buttons including movement
  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: t("suppliers.name") },
    { key: "phone", label: t("suppliers.phone") },
    { key: "email", label: t("suppliers.email") },
    { key: "address", label: t("suppliers.address") },
    { key: "contact", label: t("suppliers.contact") },
    { 
      key: "balance", 
      label: t("suppliers.balance"),
      render: (supplier: Supplier) => {
        const balance = supplier.balance || 0;
        return (
          <span className={balance > 0 ? "text-green-600 font-medium" : balance < 0 ? "text-red-600 font-medium" : ""}>
            {formatPrice(balance)}
          </span>
        );
      }
    },
    {
      key: "actions",
      label: t("common.actions"),
      render: (supplier: Supplier) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleMovementClick(supplier)}
            title="عرض حركات المورد"
          >
            <History className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditClick(supplier)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteClick(supplier)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  // Open add supplier dialog
  const handleAddClick = () => {
    setSelectedSupplier(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  // Open edit supplier dialog
  const handleEditClick = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  // Open delete confirmation dialog
  const handleDeleteClick = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setDeleteDialogOpen(true);
  };

  // Open movement dialog
  const handleMovementClick = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setMovementDialogOpen(true);
  };

  // Save supplier (add or edit)
  const handleSaveSupplier = async (
    formData: Omit<Supplier, "id" | "balance">
  ) => {
    try {
      if (dialogMode === "add") {
        // Create a new supplier
        await saveSupplier({
          ...formData,
          balance: 0,
        });
        toast({
          title: "Success",
          description: "Supplier added successfully",
        });
      } else {
        // Update existing supplier
        if (selectedSupplier) {
          await saveSupplier({
            ...selectedSupplier,
            ...formData,
          });
          toast({
            title: "Success",
            description: "Supplier updated successfully",
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      console.error("Error saving supplier:", error);
      toast({
        title: "Error",
        description: "Failed to save supplier",
        variant: "destructive",
      });
    }
  };

  // Delete supplier
  const handleDeleteSupplier = async () => {
    try {
      if (selectedSupplier) {
        await deleteSupplier(selectedSupplier.id);
        setDeleteDialogOpen(false);
        toast({
          title: "Success",
          description: "Supplier deleted successfully",
        });
      }
    } catch (error) {
      console.error("Error deleting supplier:", error);
      toast({
        title: "Error",
        description: "Failed to delete supplier",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <PageLoading message="Loading suppliers..." />;
  }

  if (error) {
    return <div className="text-destructive p-8">Error loading suppliers: {error.message}</div>;
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("suppliers.title")}
        subtitle={t("suppliers.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {t("suppliers.newSupplier")}
          </Button>
        }
      />

      {/* Balance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>إجمالي الأرصدة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {formatPrice(totalBalance)}
              </div>
              <p className="text-sm text-muted-foreground">
                صافي الأرصدة
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>أرصدة موجبة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {formatPrice(positiveBalance)}
              </div>
              <p className="text-sm text-muted-foreground">
                مستحق لنا
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>أرصدة سالبة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {formatPrice(negativeBalance)}
              </div>
              <p className="text-sm text-muted-foreground">
                مستحق علينا
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>موردون برصيد</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {suppliersWithBalance}
              </div>
              <p className="text-sm text-muted-foreground">
                من أصل {suppliers?.length || 0} مورد
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable
        data={suppliers || []}
        columns={columns}
        title={t("suppliers.title")}
      />

      {/* Add/Edit Supplier Dialog */}
      <SupplierDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        supplier={selectedSupplier}
        onSave={handleSaveSupplier}
        mode={dialogMode}
      />

      {/* Supplier Movement Dialog */}
      <SupplierMovement
        open={movementDialogOpen}
        onOpenChange={setMovementDialogOpen}
        supplierId={selectedSupplier?.id || 0}
        supplierName={selectedSupplier?.name || ""}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteSupplier}
        title="Delete Supplier"
        description={`Are you sure you want to delete ${selectedSupplier?.name}? This action cannot be undone.`}
      />
    </div>
  );
};

export default Suppliers;
