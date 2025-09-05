
import React, { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AuditItem } from "./AuditDialog";
import { useOfflineData } from "@/hooks/useOfflineData";
import { Product } from "@/db/db";

interface AuditFormProps {
  audit?: AuditItem;
  onSubmit: (data: Omit<AuditItem, 'id' | 'difference'>) => void;
  onCancel: () => void;
}

const AuditForm: React.FC<AuditFormProps> = ({
  audit,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();
  
  // Fetch products from IndexedDB
  const { data: products, loading: loadingProducts } = useOfflineData<Product>("products", "/api/products");
  
  const isEditMode = !!audit;
  const [difference, setDifference] = useState(audit?.difference || 0);
  const [systemQty, setSystemQty] = useState(audit?.systemQuantity || 0);

  // Create form schema with zod
  const formSchema = z.object({
    date: z.string().min(1, { message: t("common.required") }),
    product: z.string().min(1, { message: t("common.required") }),
    systemQuantity: z.coerce.number().int().min(0, { message: t("common.positiveInteger") }),
    actualQuantity: z.coerce.number().int().min(0, { message: t("common.positiveInteger") }),
    pillsCount: z.coerce.number().int().min(0, { message: t("common.positiveInteger") }).optional(),
    stripsCount: z.coerce.number().int().min(0, { message: t("common.positiveInteger") }).optional(),
    notes: z.string().optional(),
  });

  // Initialize form with react-hook-form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: audit?.date || new Date().toISOString().split("T")[0],
      product: audit?.product || "",
      systemQuantity: audit?.systemQuantity || 0,
      actualQuantity: audit?.actualQuantity || 0,
      pillsCount: audit?.pillsCount || 0,
      stripsCount: audit?.stripsCount || 0,
      notes: audit?.notes || "",
    },
  });

  // Update system quantity when product changes
  const watchProduct = form.watch("product");
  useEffect(() => {
    if (watchProduct && !isEditMode && products.length > 0) {
      const product = products.find(p => p.name === watchProduct);
      if (product) {
        form.setValue("systemQuantity", product.stock || 0);
        setSystemQty(product.stock || 0);
      }
    }
  }, [watchProduct, form, isEditMode, products]);

  // Update difference when quantities change
  const watchActual = form.watch("actualQuantity");
  const watchSystem = form.watch("systemQuantity");
  useEffect(() => {
    const diff = watchActual - watchSystem;
    setDifference(diff);
  }, [watchActual, watchSystem]);

  // Handle form submission
  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    onSubmit(values as Omit<AuditItem, 'id' | 'difference'>);
  };

  if (loadingProducts) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="max-h-[70vh] overflow-y-auto px-1">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("inventory.date")}</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="product"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("inventory.product")}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isEditMode}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t("inventory.selectProduct")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.name}>
                        {product.name} (Stock: {product.stock || 0})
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
            name="systemQuantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("inventory.systemQuantity")}</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    {...field} 
                    readOnly={!isEditMode}
                    className={!isEditMode ? "bg-muted" : ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="actualQuantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("inventory.actualQuantity")}</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex items-center py-2">
            <span className="text-sm font-medium">{t("inventory.difference")}:</span>
            <span className={`ml-2 font-bold ${difference > 0 ? 'text-green-600' : difference < 0 ? 'text-red-600' : ''}`}>
              {difference > 0 ? '+' : ''}{difference}
            </span>
          </div>

          {/* New: Pills and Strips Count */}
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="pillsCount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>عدد الحبوب</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} placeholder="0" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="stripsCount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>عدد الأشرطة</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} placeholder="0" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("inventory.notes")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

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
    </div>
  );
};

export default AuditForm;
