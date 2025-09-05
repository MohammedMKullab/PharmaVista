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
import { EffectiveMaterial } from "./EffectiveMaterialDialog";

interface EffectiveMaterialFormProps {
  material?: EffectiveMaterial;
  onSubmit: (data: Omit<EffectiveMaterial, "id">) => void;
  onCancel: () => void;
}

const EffectiveMaterialForm: React.FC<EffectiveMaterialFormProps> = ({
  material,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();
  const defaultValues = material || {
    name: "",
    description: "",
    dosage: "",
  };

  const form = useForm({
    defaultValues,
  });

  const handleSubmit = (data: any) => {
    onSubmit({
      ...data,
      createdAt: material?.createdAt || new Date().toISOString(),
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
              <FormLabel>{t("effective_materials.materialName")}</FormLabel>
              <FormControl>
                <Input {...field} placeholder={t("effective_materials.placeholder.name")} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="dosage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("effective_materials.dosage")}</FormLabel>
              <FormControl>
                <Input {...field} placeholder={t("effective_materials.placeholder.dosage")} />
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
              <FormLabel>{t("effective_materials.description")}</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder={t("effective_materials.placeholder.description")} rows={3} />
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

export default EffectiveMaterialForm;
