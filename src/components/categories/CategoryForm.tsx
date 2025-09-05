import React from "react";
import { useTranslation } from "react-i18next";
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
import { Textarea } from "@/components/ui/textarea";
import { ProductCategory } from "./CategoryDialog";

interface CategoryFormProps {
  category?: ProductCategory;
  onSubmit: (data: Omit<ProductCategory, "id">) => void;
  onCancel: () => void;
}

const CategoryForm: React.FC<CategoryFormProps> = ({
  category,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();
  const defaultValues = category || {
    name: "",
    description: "",
  };

  const form = useForm({
    defaultValues,
  });

  const handleSubmit = (data: any) => {
    onSubmit({
      ...data,
      createdAt: category?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("product_categories.categoryName")}</FormLabel>
              <FormControl>
                <Input {...field} placeholder={t("product_categories.placeholder.name")} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("product_categories.description")}</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder={t("product_categories.placeholder.description")} rows={3} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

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

export default CategoryForm;
