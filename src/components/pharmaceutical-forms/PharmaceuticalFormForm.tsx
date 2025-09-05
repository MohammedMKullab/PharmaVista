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
import { PharmaceuticalForm } from "./PharmaceuticalFormDialog";

interface PharmaceuticalFormFormProps {
  form?: PharmaceuticalForm;
  onSubmit: (data: Omit<PharmaceuticalForm, "id">) => void;
  onCancel: () => void;
}

const PharmaceuticalFormForm: React.FC<PharmaceuticalFormFormProps> = ({
  form,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();
  const defaultValues = form || {
    name: "",
    description: "",
  };

  const formInstance = useForm({
    defaultValues,
  });

  const handleSubmit = (data: any) => {
    onSubmit({
      ...data,
      createdAt: form?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <Form {...formInstance}>
      <form onSubmit={formInstance.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={formInstance.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("pharmaceutical_forms.formName")}</FormLabel>
              <FormControl>
                <Input {...field} placeholder={t("pharmaceutical_forms.placeholder.name")} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={formInstance.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("pharmaceutical_forms.description")}</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder={t("pharmaceutical_forms.placeholder.description")} rows={3} />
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

export default PharmaceuticalFormForm;
