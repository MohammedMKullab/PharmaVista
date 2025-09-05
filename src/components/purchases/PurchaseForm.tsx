
import React, { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Purchase } from "./PurchaseDialog";
import { DialogFooter } from "@/components/ui/dialog";
import { Trash2, Plus } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useOfflineData } from "@/hooks/useOfflineData";
import { Product } from "@/db/db";
import { Supplier } from "@/components/suppliers/SupplierDialog";

interface PurchaseFormProps {
  purchase?: Purchase;
  onSubmit: (data: Omit<Purchase, "id" | "due">) => void;
  onCancel: () => void;
}

const PurchaseForm: React.FC<PurchaseFormProps> = ({
  purchase,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();
  const { toast } = useToast();

  // Fetch suppliers and products from IndexedDB
  const { data: suppliers, loading: loadingSuppliers } = useOfflineData<Supplier>("suppliers", "/api/suppliers");
  const { data: products, loading: loadingProducts } = useOfflineData<Product>("products", "/api/products");

  const isEditMode = !!purchase;

  // Initialize items state
  const [items, setItems] = useState<
    Array<{
      id: number;
      product: string;
      quantity: number;
      price: number;
      total: number;
    }>
  >(purchase?.items || []);

  // Create form schema with zod
  const formSchema = z.object({
    reference: z.string().min(1, { message: t("common.required") }),
    supplier: z.string().min(1, { message: t("common.required") }),
    date: z.string().min(1, { message: t("common.required") }),
    status: z.enum(["received", "pending", "returned"] as const),
    paid: z.coerce.number().min(0, { message: t("common.positiveNumber") }),
  });

  // Initialize form with react-hook-form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reference: purchase?.reference || "",
      supplier: purchase?.supplier || "",
      date: purchase?.date || new Date().toISOString().split("T")[0],
      status: purchase?.status || "pending",
      paid: purchase?.paid || 0,
    },
  });

  // Handle form submission
  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    const total = items.reduce((sum, item) => sum + item.total, 0);

    onSubmit({
      ...values,
      total,
      paid: values.paid,
      items: items,
    } as Omit<Purchase, "id" | "due">);
  };

  // Add new item to the purchase
  const addItem = () => {
    const newId =
      items.length > 0 ? Math.max(...items.map((item) => item.id)) + 1 : 1;

    setItems([
      ...items,
      { id: newId, product: "", quantity: 1, price: 0, total: 0 },
    ]);
  };

  // Update item in the purchase
  const updateItem = (index: number, field: string, value: string | number) => {
    const updatedItems = [...items];

    if (field === "product") {
      updatedItems[index] = {
        ...updatedItems[index],
        product: value as string,
        price:
          products.find((p) => p.name === value)?.price ||
          updatedItems[index].price,
      };
    } else {
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: value,
      };
    }

    if (field === "quantity" || field === "price" || field === "product") {
      updatedItems[index].total =
        updatedItems[index].quantity * updatedItems[index].price;
    }

    setItems(updatedItems);
  };

  // Remove item from the purchase
  const removeItem = (index: number) => {
    const updatedItems = [...items];
    updatedItems.splice(index, 1);
    setItems(updatedItems);
  };

  const totalAmount = items.reduce((sum, item) => sum + item.total, 0);

  if (loadingSuppliers || loadingProducts) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading data...</div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="overflow-y-auto px-1 max-h-[500px] space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="reference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("purchases.reference")}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="supplier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("purchases.supplier")}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={t("purchases.selectSupplier")}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.name}>
                          {supplier.name}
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
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("purchases.date")}</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("purchases.status")}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={t("purchases.selectStatus")}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pending">
                        {t("purchases.pending")}
                      </SelectItem>
                      <SelectItem value="received">
                        {t("purchases.received")}
                      </SelectItem>
                      <SelectItem value="returned">
                        {t("purchases.returned")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="border rounded-md p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">{t("purchases.items")}</h3>
              <Button
                type="button"
                onClick={addItem}
                variant="outline"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                {t("common.add")}
              </Button>
            </div>

            {items.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                {t("purchases.noItems")}
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-12 gap-2 font-medium text-sm">
                  <div className="col-span-4">{t("products.name")}</div>
                  <div className="col-span-2">{t("purchases.quantity")}</div>
                  <div className="col-span-2">{t("products.price")}</div>
                  <div className="col-span-2">{t("purchases.total")}</div>
                  <div className="col-span-2"></div>
                </div>

                {items.map((item, index) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2">
                    <div className="col-span-4">
                      <Select
                        value={item.product}
                        onValueChange={(value) =>
                          updateItem(index, "product", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue
                            placeholder={t("purchases.selectProduct")}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.name}>
                              {product.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "quantity",
                            parseInt(e.target.value) || 1
                          )
                        }
                        min={1}
                      />
                    </div>
                    <div className="col-span-2">
                      <Input
                        type="number"
                        value={item.price}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "price",
                            parseFloat(e.target.value) || 0
                          )
                        }
                        step="0.01"
                        min={0}
                      />
                    </div>
                    <div className="col-span-2">
                      <Input
                        value={item.total.toFixed(2)}
                        readOnly
                        className="bg-muted"
                      />
                    </div>
                    <div className="col-span-2 flex justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(index)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 border-t pt-4 flex justify-between">
              <span className="font-medium">{t("purchases.totalAmount")}:</span>
              <span className="font-bold">${totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <FormField
            control={form.control}
            name="paid"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("purchases.paid")}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...field}
                    step="0.01"
                    min={0}
                    max={totalAmount}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-between">
            <div className="text-sm">
              <div>
                <span className="font-medium">{t("purchases.total")}:</span>
                <span className="ml-2">${totalAmount.toFixed(2)}</span>
              </div>
              <div>
                <span className="font-medium">{t("purchases.paid")}:</span>
                <span className="ml-2">
                  ${parseFloat(form.watch("paid").toString()).toFixed(2)}
                </span>
              </div>
              <div>
                <span className="font-medium">{t("purchases.due")}:</span>
                <span className="ml-2">
                  $
                  {(
                    totalAmount - parseFloat(form.watch("paid").toString())
                  ).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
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

export default PurchaseForm;
