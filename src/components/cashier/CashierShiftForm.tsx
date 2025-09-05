
import React from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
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
import { CashierShift, Product } from "@/db/db";
import { useOfflineData } from "@/hooks/useOfflineData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

interface CashierShiftFormProps {
  shift?: CashierShift;
  onSubmit: (data: Omit<CashierShift, "id">) => void;
  onCancel: () => void;
  mode: "open" | "close";
}

interface FormData {
  cashierId: number;
  cashierName: string;
  startingCash: number;
  endingCash?: number;
}

const CashierShiftForm: React.FC<CashierShiftFormProps> = ({
  shift,
  onSubmit,
  onCancel,
  mode,
}) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: productsData } = useOfflineData<Product>("products", "/api/products");
  const products = productsData as Product[];

  const getDefaultValues = (): FormData => {
    if (mode === "open") {
      return {
        cashierId: parseInt(user?.id || "1"),
        cashierName: user?.name || "Current User",
        startingCash: 0,
      };
    } else {
      return {
        cashierId: shift?.cashierId || parseInt(user?.id || "1"),
        cashierName: shift?.cashierName || user?.name || "Current User",
        startingCash: shift?.startingCash || 0,
        endingCash: shift?.startingCash || 0,
      };
    }
  };

  const form = useForm<FormData>({
    defaultValues: getDefaultValues(),
  });

  const handleSubmit = (data: FormData) => {
    console.log("Form submitted with data:", data);
    
    if (mode === "open") {
      const shiftData = {
        cashierId: data.cashierId,
        cashierName: data.cashierName,
        startingCash: data.startingCash,
        startDate: new Date().toISOString(),
        totalSales: 0,
        cashSales: 0,      // Updated property name
        cardSales: 0,      // Updated property name
        ewalletSales: 0,   // Updated property name
        status: 'open' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      console.log("Opening shift with data:", shiftData);
      onSubmit(shiftData);
    } else {
      const shiftData = {
        ...shift!,
        endingCash: data.endingCash!,
        endDate: new Date().toISOString(),
        status: 'closed' as const,
        updatedAt: new Date().toISOString(),
      };
      console.log("Closing shift with data:", shiftData);
      onSubmit(shiftData);
    }
  };

  if (mode === "close" && shift) {
    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>{t("cashier_shifts.shiftSummary")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span>{t("cashier_shifts.startingCash")}:</span>
                  <span>{shift.startingCash.toFixed(2)} جنيه</span>
                </div>
                <div className="flex justify-between">
                  <span>{t("cashier_shifts.totalSales")}:</span>
                  <span>{shift.totalSales.toFixed(2)} جنيه</span>
                </div>
                <div className="flex justify-between">
                  <span>{t("cashier_shifts.cashSales")}:</span>
                  <span>{(shift.cashSales || 0).toFixed(2)} جنيه</span>
                </div>
                <div className="flex justify-between">
                  <span>{t("cashier_shifts.cardSales")}:</span>
                  <span>{(shift.cardSales || 0).toFixed(2)} جنيه</span>
                </div>
                <div className="flex justify-between">
                  <span>المحافظ الإلكترونية:</span>
                  <span>{(shift.ewalletSales || 0).toFixed(2)} جنيه</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("cashier_shifts.closeShift")}</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="endingCash"
                  rules={{
                    required: t("common.required"),
                    min: { value: 0, message: t("common.required") }
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("cashier_shifts.endingCash")}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          min="0"
                          step="0.01"
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end gap-x-2 pt-4">
            <Button variant="outline" type="button" onClick={onCancel}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{t("cashier_shifts.closeShift")}</Button>
          </div>
        </form>
      </Form>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="cashierName"
          rules={{ required: t("common.required") }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("cashier_shifts.cashier")}</FormLabel>
              <FormControl>
                <Input {...field} disabled placeholder={t("cashier_shifts.cashier")} readOnly />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="startingCash"
          rules={{
            required: t("common.required"),
            min: { value: 0, message: t("common.required") }
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("cashier_shifts.startingCash")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  autoFocus
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-x-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button type="submit">{t("cashier_shifts.openShift")}</Button>
        </div>
      </form>
    </Form>
  );
};

export default CashierShiftForm;
