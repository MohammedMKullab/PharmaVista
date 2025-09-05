
import React from "react";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DialogFooter } from "@/components/ui/dialog";
import { Payment } from "./PaymentDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOfflineData } from "@/hooks/useOfflineData";
import { Customer } from "@/db/db";
import { Supplier } from "@/components/suppliers/SupplierDialog";

interface PaymentFormProps {
  payment?: Payment;
  onSubmit: (data: Omit<Payment, "id">) => void;
  onCancel: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({
  payment,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();

  // Fetch customers and suppliers from IndexedDB
  const { data: customers, loading: loadingCustomers } = useOfflineData<Customer>("customers", "/api/customers");
  const { data: suppliers, loading: loadingSuppliers } = useOfflineData<Supplier>("suppliers", "/api/suppliers");

  const isEditMode = !!payment;

  // Create form schema with zod
  const formSchema = z.object({
    date: z.string().min(1, { message: t("common.required") }),
    type: z.enum(["incoming", "outgoing"] as const),
    amount: z.coerce
      .number()
      .positive({ message: t("common.positiveNumber") })
      .min(0.01, { message: t("common.positiveNumber") }),
    reference: z.string().min(1, { message: t("common.required") }),
    relatedTo: z.string().min(1, { message: t("common.required") }),
    notes: z.string().optional(),
  });

  // Initialize form with react-hook-form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: payment?.date || new Date().toISOString().split("T")[0],
      type: payment?.type || "incoming",
      amount: payment?.amount || 0,
      reference: payment?.reference || "",
      relatedTo: payment?.relatedTo || "",
      notes: payment?.notes || "",
    },
  });

  // Handle form submission
  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    onSubmit(values as Omit<Payment, "id">);
  };

  // Filter entities by payment type
  const getFilteredEntities = () => {
    const paymentType = form.watch("type");
    
    if (paymentType === "incoming") {
      return customers.map(customer => ({
        name: `${customer.name} (Customer)`,
        value: customer.name
      }));
    } else {
      return [
        ...suppliers.map(supplier => ({
          name: `${supplier.name} (Supplier)`,
          value: supplier.name
        })),
        // Add some common expense categories
        { name: "Rent (Expense)", value: "Rent" },
        { name: "Electricity (Expense)", value: "Electricity" },
        { name: "Salaries (Expense)", value: "Salaries" },
        { name: "Maintenance (Expense)", value: "Maintenance" },
        { name: "Insurance (Expense)", value: "Insurance" },
      ];
    }
  };

  if (loadingCustomers || loadingSuppliers) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading data...</div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <div className="overflow-y-auto px-1 max-h-[500px] space-y-4">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("payments.date")}</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("payments.type")}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t("payments.selectType")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="incoming">
                      {t("payments.incoming")}
                    </SelectItem>
                    <SelectItem value="outgoing">
                      {t("payments.outgoing")}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("payments.amount")}</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" min="0.01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="reference"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("payments.reference")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="relatedTo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("payments.relatedTo")}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t("payments.selectEntity")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {getFilteredEntities().map((entity, index) => (
                      <SelectItem key={index} value={entity.value}>
                        {entity.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("payments.notes")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button type="submit">
            {isEditMode ? t("common.update") : t("common.save")}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

export default PaymentForm;
