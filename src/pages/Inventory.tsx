import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import { Button } from "@/components/ui/button";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import AuditDialog, { AuditItem } from "@/components/inventory/AuditDialog";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";
import { useOfflineData } from "@/hooks/useOfflineData";
import PageLoading from "@/components/ui/PageLoading";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";
import { Product } from "@/db/db";

const Inventory: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const { formatPrice } = useCurrency();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<AuditItem | undefined>(
    undefined
  );
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  // Use the offline data hook
  const { 
    data: audits, 
    loading, 
    error, 
    addOrUpdate: saveAudit, 
    remove: deleteAudit 
  } = useOfflineData<AuditItem>('audits', '/api/audits');

  const { data: products } = useOfflineData<Product>('products', '/api/products');

  // Get discrepancies (items with non-zero difference)
  const discrepancies = audits?.filter((audit) => audit.difference !== 0) || [];

  // Define columns for DataTable
  const auditColumns = [
    { key: "id", label: "ID" },
    { key: "date", label: t("inventory.date") },
    { key: "product", label: t("inventory.product") },
    { key: "systemQuantity", label: t("inventory.systemQuantity") },
    { key: "actualQuantity", label: t("inventory.actualQuantity") },
    { key: "difference", label: t("inventory.difference") },
    { 
      key: "differenceCost", 
      label: "تكلفة الفارق",
      render: (audit: AuditItem) => {
        if (audit.differenceCost) {
          return formatPrice(audit.differenceCost);
        }
        return "-";
      }
    },
    { 
      key: "user", 
      label: "المستخدم/الموظف",
      render: (audit: AuditItem) => audit.user || "-"
    },
    { 
      key: "pillsCount", 
      label: "عدد الحبوب",
      render: (audit: AuditItem) => audit.pillsCount || "-"
    },
    { 
      key: "stripsCount", 
      label: "عدد الأشرطة",
      render: (audit: AuditItem) => audit.stripsCount || "-"
    },
    { key: "notes", label: t("inventory.notes") },
    {
      key: "actions",
      label: t("common.actions"),
      render: (audit: AuditItem) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditClick(audit)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteClick(audit)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  // Open add audit dialog
  const handleAddClick = () => {
    setSelectedAudit(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  // Open edit audit dialog
  const handleEditClick = (audit: AuditItem) => {
    setSelectedAudit(audit);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  // Open delete confirmation dialog
  const handleDeleteClick = (audit: AuditItem) => {
    setSelectedAudit(audit);
    setDeleteDialogOpen(true);
  };

  // Save audit (add or edit)
  const handleSaveAudit = async (formData: Omit<AuditItem, "id" | "difference">) => {
    try {
      // Calculate difference
      const difference = formData.actualQuantity - formData.systemQuantity;
      
      // Calculate difference cost if product is found
      let differenceCost = 0;
      if (products && formData.product) {
        const product = products.find((p: Product) => p.name === formData.product);
        if (product && product.cost) {
          differenceCost = Math.abs(difference) * product.cost;
        }
      }

      if (dialogMode === "add") {
        // Create a new audit
        await saveAudit({
          ...formData,
          difference: difference,
          differenceCost: differenceCost,
          user: user?.name || "مجهول",
        });
        toast({
          title: "Success",
          description: "Audit added successfully",
        });
      } else {
        // Update existing audit
        if (selectedAudit) {
          await saveAudit({
            ...selectedAudit,
            ...formData,
            difference: difference,
            differenceCost: differenceCost,
            user: user?.name || selectedAudit.user || "مجهول",
          });
          toast({
            title: "Success",
            description: "Audit updated successfully",
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      console.error("Error saving audit:", error);
      toast({
        title: "Error",
        description: "Failed to save audit",
        variant: "destructive",
      });
    }
  };

  // Delete audit
  const handleDeleteAudit = async () => {
    try {
      if (selectedAudit) {
        await deleteAudit(selectedAudit.id);
        setDeleteDialogOpen(false);
        toast({
          title: "Success",
          description: "Audit deleted successfully",
        });
      }
    } catch (error) {
      console.error("Error deleting audit:", error);
      toast({
        title: "Error",
        description: "Failed to delete audit",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <PageLoading message="Loading inventory audits..." />;
  }

  if (error) {
    return <div className="text-destructive p-8">Error loading inventory data: {error.message}</div>;
  }

  // Calculate total difference cost
  const totalDifferenceCost = audits?.reduce((sum, audit) => {
    return sum + (audit.differenceCost || 0);
  }, 0) || 0;

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("inventory.title")}
        subtitle={t("inventory.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {t("inventory.newAudit")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Inventory summary */}
        <Card>
          <CardHeader>
            <CardTitle>{t("inventory.history")}</CardTitle>
            <CardDescription>
              Last audit performed on {audits?.[0]?.date || "N/A"}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-2 divide-x">
              <div className="p-4 text-center">
                <div className="text-2xl font-bold">{audits?.length || 0}</div>
                <p className="text-sm text-muted-foreground">
                  Products Audited
                </p>
              </div>
              <div className="p-4 text-center">
                <div className="text-2xl font-bold">{discrepancies.length}</div>
                <p className="text-sm text-muted-foreground">
                  {t("inventory.discrepancies")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Difference Cost */}
        <Card>
          <CardHeader>
            <CardTitle>إجمالي تكلفة الفوارق</CardTitle>
            <CardDescription>التكلفة الإجمالية للفوارق</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {formatPrice(totalDifferenceCost)}
              </div>
              <p className="text-sm text-muted-foreground">
                تكلفة الفوارق المالية
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Discrepancies Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">
              {t("inventory.discrepancies")}
            </CardTitle>
            <CardDescription>Items with count differences</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {discrepancies.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between border-b pb-2 last:border-0"
                >
                  <div>
                    <p className="font-medium">{item.product}</p>
                    <p className="text-sm text-muted-foreground">
                      {t("inventory.systemQuantity")}: {item.systemQuantity}
                    </p>
                    {(item.pillsCount || item.stripsCount) && (
                      <p className="text-xs text-muted-foreground">
                        {item.pillsCount ? `${item.pillsCount} حبة` : ''} 
                        {item.pillsCount && item.stripsCount ? ' | ' : ''}
                        {item.stripsCount ? `${item.stripsCount} شريط` : ''}
                      </p>
                    )}
                    {item.user && (
                      <p className="text-xs text-muted-foreground">
                        بواسطة: {item.user}
                      </p>
                    )}
                  </div>
                  <div
                    className={`text-right ${
                      item.difference > 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    <p className="font-medium">
                      {item.difference > 0 ? "+" : ""}
                      {item.difference}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t("inventory.actualQuantity")}: {item.actualQuantity}
                    </p>
                    {item.differenceCost && (
                      <p className="text-xs text-red-600">
                        التكلفة: {formatPrice(item.differenceCost)}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {discrepancies.length === 0 && (
                <div className="text-center py-4">
                  <p>{t("common.noData")}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable
        data={audits || []}
        columns={auditColumns}
        title={t("inventory.title")}
        exportable={true}
        printable={true}
      />

      {/* Add/Edit Audit Dialog */}
      <AuditDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        audit={selectedAudit}
        onSave={handleSaveAudit}
        mode={dialogMode}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteAudit}
        title={t("inventory.deleteAudit")}
        description={`${t("common.confirmDelete")} ${t(
          "inventory.audit"
        )} for ${selectedAudit?.product}? ${t("common.cannotBeUndone")}`}
      />
    </div>
  );
};

export default Inventory;
