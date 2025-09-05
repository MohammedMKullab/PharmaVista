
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
import ExpenseDialog, { Expense } from "@/components/expenses/ExpenseDialog";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";
import { useOfflineData } from "@/hooks/useOfflineData";
import PageLoading from "@/components/ui/PageLoading";

const Expenses: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | undefined>(
    undefined
  );
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  // Use the offline data hook
  const { 
    data: expenses, 
    loading, 
    error, 
    addOrUpdate: saveExpense, 
    remove: deleteExpense 
  } = useOfflineData<Expense>('expenses', '/api/expenses');

  // Define columns for DataTable
  const columns = [
    { key: "id", label: "ID" },
    { key: "date", label: t("expenses.date") },
    { key: "category", label: t("expenses.category") },
    { key: "description", label: t("expenses.description") },
    { key: "amount", label: t("expenses.amount") },
    { key: "reference", label: t("expenses.reference") },
    { key: "notes", label: t("common.notes") },
    {
      key: "actions",
      label: t("common.actions"),
      render: (expense: Expense) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditClick(expense)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteClick(expense)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  // Apply filters
  const filteredExpenses = expenses?.filter((expense) => {
    if (categoryFilter !== "all" && expense.category !== categoryFilter)
      return false;
    return true;
  }) || [];

  // Calculate total expenses
  const totalExpenses = filteredExpenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  // Open add expense dialog
  const handleAddClick = () => {
    setSelectedExpense(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  // Open edit expense dialog
  const handleEditClick = (expense: Expense) => {
    setSelectedExpense(expense);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  // Open delete confirmation dialog
  const handleDeleteClick = (expense: Expense) => {
    setSelectedExpense(expense);
    setDeleteDialogOpen(true);
  };

  // Save expense (add or edit)
  const handleSaveExpense = async (formData: Omit<Expense, "id">) => {
    try {
      if (dialogMode === "add") {
        // Create a new expense
        await saveExpense({
          ...formData,
        });
        toast({
          title: "Success",
          description: "Expense added successfully",
        });
      } else {
        // Update existing expense
        if (selectedExpense) {
          await saveExpense({
            ...selectedExpense,
            ...formData,
          });
          toast({
            title: "Success",
            description: "Expense updated successfully",
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      console.error("Error saving expense:", error);
      toast({
        title: "Error",
        description: "Failed to save expense",
        variant: "destructive",
      });
    }
  };

  // Delete expense
  const handleDeleteExpense = async () => {
    try {
      if (selectedExpense) {
        await deleteExpense(selectedExpense.id);
        setDeleteDialogOpen(false);
        toast({
          title: "Success",
          description: "Expense deleted successfully",
        });
      }
    } catch (error) {
      console.error("Error deleting expense:", error);
      toast({
        title: "Error",
        description: "Failed to delete expense",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <PageLoading message="Loading expenses..." />;
  }

  if (error) {
    return <div className="text-destructive p-8">Error loading expenses: {error.message}</div>;
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("expenses.title")}
        subtitle={t("expenses.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {t("expenses.newExpense")}
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="w-full sm:w-auto">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder={t("expenses.category")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('common.all')}</SelectItem>
                  <SelectItem value="rent">{t("expenses.rent")}</SelectItem>
                  <SelectItem value="salary">{t("expenses.salary")}</SelectItem>
                  <SelectItem value="utility">
                    {t("expenses.utility")}
                  </SelectItem>
                  <SelectItem value="other">{t("expenses.other")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-auto text-right">
              <div className="text-lg font-bold">
                {t("expenses.amount")}: ${totalExpenses.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">
                {filteredExpenses.length} {t("expenses.title").toLowerCase()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <DataTable
        data={filteredExpenses}
        columns={columns}
        title={t("expenses.title")}
        exportable={true}
        printable={true}
      />

      {/* Add/Edit Expense Dialog */}
      <ExpenseDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        expense={selectedExpense}
        onSave={handleSaveExpense}
        mode={dialogMode}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteExpense}
        title={t("expenses.deleteExpense")}
        description={`${t("common.confirmDelete")} ${
          selectedExpense?.description
        }? ${t("common.cannotBeUndone")}`}
      />
    </div>
  );
};

export default Expenses;
