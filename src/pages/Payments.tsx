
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
import PaymentDialog, { Payment } from "@/components/payments/PaymentDialog";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";
import { useOfflineData } from "@/hooks/useOfflineData";
import PageLoading from "@/components/ui/PageLoading";

const Payments: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | undefined>(
    undefined
  );
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  // Use the offline data hook
  const { 
    data: payments, 
    loading, 
    error, 
    addOrUpdate: savePayment, 
    remove: deletePayment 
  } = useOfflineData<Payment>('payments', '/api/payments');

  // Define columns for DataTable
  const columns = [
    { key: "id", label: "ID" },
    { key: "date", label: t("payments.date") },
    { key: "type", label: t("payments.type") },
    { key: "amount", label: t("payments.amount") },
    { key: "reference", label: t("payments.reference") },
    { key: "relatedTo", label: t("payments.relatedTo") },
    { key: "notes", label: t("payments.notes") },
    {
      key: "actions",
      label: t("common.actions"),
      render: (payment: Payment) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditClick(payment)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteClick(payment)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  // Apply filters
  const filteredPayments = payments?.filter((payment) => {
    if (typeFilter !== "all" && payment.type !== typeFilter) return false;
    return true;
  }) || [];

  // Calculate totals
  const totalIncoming = filteredPayments
    .filter((payment) => payment.type === "incoming")
    .reduce((total, payment) => total + payment.amount, 0);

  const totalOutgoing = filteredPayments
    .filter((payment) => payment.type === "outgoing")
    .reduce((total, payment) => total + payment.amount, 0);

  // Open add payment dialog
  const handleAddClick = () => {
    setSelectedPayment(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  // Open edit payment dialog
  const handleEditClick = (payment: Payment) => {
    setSelectedPayment(payment);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  // Open delete confirmation dialog
  const handleDeleteClick = (payment: Payment) => {
    setSelectedPayment(payment);
    setDeleteDialogOpen(true);
  };

  // Save payment (add or edit)
  const handleSavePayment = async (formData: Omit<Payment, "id">) => {
    try {
      if (dialogMode === "add") {
        // Create a new payment
        await savePayment({
          ...formData,
        });
        toast({
          title: "Success",
          description: "Payment added successfully",
        });
      } else {
        // Update existing payment
        if (selectedPayment) {
          await savePayment({
            ...selectedPayment,
            ...formData,
          });
          toast({
            title: "Success",
            description: "Payment updated successfully",
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      console.error("Error saving payment:", error);
      toast({
        title: "Error",
        description: "Failed to save payment",
        variant: "destructive",
      });
    }
  };

  // Delete payment
  const handleDeletePayment = async () => {
    try {
      if (selectedPayment) {
        await deletePayment(selectedPayment.id);
        setDeleteDialogOpen(false);
        toast({
          title: "Success",
          description: "Payment deleted successfully",
        });
      }
    } catch (error) {
      console.error("Error deleting payment:", error);
      toast({
        title: "Error",
        description: "Failed to delete payment",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <PageLoading message="Loading payments..." />;
  }

  if (error) {
    return <div className="text-destructive p-8">Error loading payments: {error.message}</div>;
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("payments.title")}
        subtitle={t("payments.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {t("payments.newPayment")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder={t("payments.type")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="incoming">
                  {t("payments.incoming")}
                </SelectItem>
                <SelectItem value="outgoing">
                  {t("payments.outgoing")}
                </SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card className="bg-green-50 dark:bg-green-900/20">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">
              {t("payments.incoming")}
            </div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              +${totalIncoming.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-red-50 dark:bg-red-900/20">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">
              {t("payments.outgoing")}
            </div>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              -${totalOutgoing.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable
        data={filteredPayments}
        columns={columns}
        title={t("payments.title")}
        exportable={true}
        printable={true}
      />

      {/* Add/Edit Payment Dialog */}
      <PaymentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        payment={selectedPayment}
        onSave={handleSavePayment}
        mode={dialogMode}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeletePayment}
        title={t("payments.deletePayment")}
        description={`${t("common.confirmDelete")} ${
          selectedPayment?.reference
        }? ${t("common.cannotBeUndone")}`}
      />
    </div>
  );
};

export default Payments;
