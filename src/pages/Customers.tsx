import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import { Button } from "@/components/ui/button";
import { PlusCircle, Pencil, Trash2, History } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CustomerDialog, {
  Customer,
} from "@/components/customers/CustomerDialog";
import CustomerMovement from "@/components/customers/CustomerMovement";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";
import { useToast } from "@/hooks/use-toast";
import { useOfflineData } from "@/hooks/useOfflineData";
import PageLoading from "@/components/ui/PageLoading";
import { useCurrency } from "@/contexts/CurrencyContext";

const Customers: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { formatPrice } = useCurrency();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [movementDialogOpen, setMovementDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<
    Customer | undefined
  >(undefined);
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  // Use the offline data hook
  const { 
    data: customers, 
    loading, 
    error, 
    addOrUpdate: saveCustomer, 
    remove: deleteCustomer 
  } = useOfflineData<Customer>('customers', '/api/customers');

  // Calculate total balance
  const totalBalance = customers?.reduce((sum, customer) => {
    return sum + (customer.debt || 0);
  }, 0) || 0;

  const customersWithDebt = customers?.filter(customer => (customer.debt || 0) > 0).length || 0;

  // Define columns for DataTable with action buttons including movement
  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: t("customers.name") },
    { key: "phone", label: t("customers.phone") },
    { key: "email", label: t("customers.email") },
    { key: "address", label: t("customers.address") },
    { 
      key: "debt", 
      label: t("customers.debt"),
      render: (customer: Customer) => {
        const debt = customer.debt || 0;
        return (
          <span className={debt > 0 ? "text-red-600 font-medium" : "text-green-600"}>
            {formatPrice(debt)}
          </span>
        );
      }
    },
    { key: "lastPurchase", label: t("customers.purchases") },
    {
      key: "actions",
      label: t("common.actions"),
      render: (customer: Customer) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleMovementClick(customer)}
            title="عرض حركات العميل"
          >
            <History className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditClick(customer)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDeleteClick(customer)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  // Open add customer dialog
  const handleAddClick = () => {
    setSelectedCustomer(undefined);
    setDialogMode("add");
    setDialogOpen(true);
  };

  // Open edit customer dialog
  const handleEditClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  // Open delete confirmation dialog
  const handleDeleteClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDeleteDialogOpen(true);
  };

  // Open movement dialog
  const handleMovementClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setMovementDialogOpen(true);
  };

  // Save customer (add or edit)
  const handleSaveCustomer = async (
    formData: Omit<Customer, "id" | "debt" | "lastPurchase">
  ) => {
    try {
      if (dialogMode === "add") {
        // Create a new customer
        await saveCustomer({
          ...formData,
          debt: 0,
          lastPurchase: "-",
        });
        toast({
          title: "Success",
          description: "Customer added successfully",
        });
      } else {
        // Update existing customer
        if (selectedCustomer) {
          await saveCustomer({
            ...selectedCustomer,
            ...formData,
          });
          toast({
            title: "Success",
            description: "Customer updated successfully",
          });
        }
      }
      setDialogOpen(false);
    } catch (error) {
      console.error("Error saving customer:", error);
      toast({
        title: "Error",
        description: "Failed to save customer",
        variant: "destructive",
      });
    }
  };

  // Delete customer
  const handleDeleteCustomer = async () => {
    try {
      if (selectedCustomer) {
        await deleteCustomer(selectedCustomer.id);
        setDeleteDialogOpen(false);
        toast({
          title: "Success",
          description: "Customer deleted successfully",
        });
      }
    } catch (error) {
      console.error("Error deleting customer:", error);
      toast({
        title: "Error",
        description: "Failed to delete customer",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <PageLoading message="Loading customers..." />;
  }

  if (error) {
    return <div className="text-destructive p-8">Error loading customers: {error.message}</div>;
  }

  return (
    <div className="animate-fadeIn space-y-6">
      <PageHeader
        title={t("customers.title")}
        subtitle={t("customers.subtitle")}
        actions={
          <Button onClick={handleAddClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {t("customers.newCustomer")}
          </Button>
        }
      />

      {/* Balance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>إجمالي الديون</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {formatPrice(totalBalance)}
              </div>
              <p className="text-sm text-muted-foreground">
                إجمالي المبلغ المستحق
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>العملاء المدينون</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {customersWithDebt}
              </div>
              <p className="text-sm text-muted-foreground">
                من أصل {customers?.length || 0} عميل
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>متوسط الدين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {formatPrice(customersWithDebt > 0 ? totalBalance / customersWithDebt : 0)}
              </div>
              <p className="text-sm text-muted-foreground">
                متوسط الدين لكل عميل
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable
        data={customers || []}
        columns={columns}
        title={t("customers.title")}
      />

      {/* Add/Edit Customer Dialog */}
      <CustomerDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        customer={selectedCustomer}
        onSave={handleSaveCustomer}
        mode={dialogMode}
      />

      {/* Customer Movement Dialog */}
      <CustomerMovement
        open={movementDialogOpen}
        onOpenChange={setMovementDialogOpen}
        customerId={selectedCustomer?.id || 0}
        customerName={selectedCustomer?.name || ""}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteCustomer}
        title="Delete Customer"
        description={`Are you sure you want to delete ${selectedCustomer?.name}? This action cannot be undone.`}
      />
    </div>
  );
};

export default Customers;
