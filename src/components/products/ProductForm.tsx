
import React from "react";
import { useForm } from "react-hook-form";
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
import { useTranslation } from "react-i18next";
import { Product } from "./ProductDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useOfflineData } from "@/hooks/useOfflineData";

interface ProductFormProps {
  product?: Product;
  onSubmit: (data: Omit<Product, "id">) => void;
  onCancel: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({
  product,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();

  // Fetch data from IndexedDB
  const { data: suppliers } = useOfflineData("suppliers", "/api/suppliers");
  const { data: categories } = useOfflineData("categories", "/api/categories");
  const { data: pharmaceuticalForms } = useOfflineData("pharmaceuticalForms", "/api/pharmaceutical-forms");
  const { data: effectiveMaterials } = useOfflineData("effectiveMaterials", "/api/effective-materials");

  const defaultValues = product || {
    name: "",
    description: "",
    category: "",
    supplier: "",
    price: null,
    cost: null,
    stock: null,
    expiry: undefined,
    barcode: "",
    pharmaceuticalForm: "",
    effectiveMaterial: "",
    // cansNumber: 0,
    stripsNumber: null,
    pillsNumber: null,
  };

  const form = useForm({
    defaultValues,
  });

  const handleSubmit = (data: any) => {
    onSubmit(data);
    onCancel();
  };

  // Filter out items with empty names or IDs to prevent empty SelectItem values
  const validSuppliers = suppliers?.filter((supplier: any) => supplier?.name && supplier.name.trim() !== '') || [];
  const validCategories = categories?.filter((category: any) => category?.name && category.name.trim() !== '') || [];
  const validPharmaceuticalForms = pharmaceuticalForms?.filter((form: any) => form?.name && form.name.trim() !== '') || [];
  const validEffectiveMaterials = effectiveMaterials?.filter((material: any) => material?.name && material.name.trim() !== '') || [];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="overflow-y-auto px-1 max-h-[500px]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("products.name")}</FormLabel>
                  <FormControl>
                    <Input {...field} required/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="barcode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("products.barcode")}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("products.category")}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("products.category")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {validCategories.map((category: any) => (
                        <SelectItem key={category.id} value={category.name}>
                          {category.name}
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
              name="supplier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("products.supplier")}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("products.supplier")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {validSuppliers.map((supplier: any) => (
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
              name="pharmaceuticalForm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("products.pharmaceutical_form")}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('products.select_form')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {validPharmaceuticalForms.map((form: any) => (
                        <SelectItem key={form.id} value={form.name}>
                          {form.name}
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
              name="effectiveMaterial"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('products.effective_material')}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('products.select_material')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {validEffectiveMaterials.map((material: any) => (
                        <SelectItem key={material.id} value={material.name}>
                          {material.name} {material.dosage && `(${material.dosage})`}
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
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("products.price")}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      onChange={(e) =>
                        field.onChange(parseFloat(e.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="cost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("products.cost")}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      onChange={(e) =>
                        field.onChange(parseFloat(e.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="stock"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("products.stock")}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      min="0"
                      step="1"
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* <FormField
              control={form.control}
              name="cansNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Cans/Boxes</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      min="0"
                      step="1"
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            /> */}

            <FormField
              control={form.control}
              name="stripsNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('products.strips_per_can')}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      min="0"
                      step="1"
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="pillsNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('products.pills_per_strip')}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      min="0"
                      step="1"
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="expiry"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("products.expiry")}</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("products.description")}</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={3} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end gap-x-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button type="submit">{t("common.save")}</Button>
        </div>
      </form>
    </Form>
  );
};

export default ProductForm;
