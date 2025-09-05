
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
import { Textarea } from "@/components/ui/textarea";
import { DialogFooter } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { useState } from "react";
import { userService } from "@/services/userService";

interface Pharmacy {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  license_number?: string;
  max_cashiers: number;
  max_managers: number;
  created_at: string;
}

interface PharmacyFormData extends Omit<Pharmacy, "id" | "created_at"> {
  manager_name?: string;
  manager_email?: string;
  manager_password?: string;
}

interface PharmacyFormProps {
  pharmacy?: Pharmacy;
  onSubmit: (data: PharmacyFormData) => void;
  onCancel: () => void;
}

const PharmacyForm: React.FC<PharmacyFormProps> = ({ pharmacy, onSubmit, onCancel }) => {
  const { t } = useTranslation();
  const isEditMode = !!pharmacy;
  const [validationError, setValidationError] = useState("");

  // Create form schema with zod
  const formSchema = z.object({
    name: z.string().min(1, { message: "اسم الصيدلية مطلوب" }),
    email: z.string().email({ message: "البريد الإلكتروني غير صحيح" }).optional().or(z.literal("")),
    phone: z.string().optional(),
    address: z.string().optional(),
    license_number: z.string().optional(),
    max_cashiers: z.number().min(1, { message: "يجب أن يكون عدد الكاشيرز أكبر من 0" }),
    max_managers: z.number().min(1, { message: "يجب أن يكون عدد المدراء أكبر من 0" }),
    manager_name: isEditMode 
      ? z.string().optional() 
      : z.string().min(1, { message: "اسم مدير الصيدلية مطلوب" }),
    manager_email: isEditMode 
      ? z.string().optional() 
      : z.string().email({ message: "البريد الإلكتروني لمدير الصيدلية مطلوب" }),
    manager_password: isEditMode 
      ? z.string().optional() 
      : z.string().min(8, { message: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" }),
  });

  // Initialize form with react-hook-form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: pharmacy?.name || "",
      email: pharmacy?.email || "",
      phone: pharmacy?.phone || "",
      address: pharmacy?.address || "",
      license_number: pharmacy?.license_number || "",
      max_cashiers: pharmacy?.max_cashiers || 5,
      max_managers: pharmacy?.max_managers || 2,
      manager_name: "",
      manager_email: "",
      manager_password: "",
    },
  });

  // Handle form submission with email validation
  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log("PharmacyForm handleSubmit called with:", values);
    setValidationError("");

    // If creating new pharmacy, check if manager email already exists
    if (!isEditMode && values.manager_email) {
      try {
        console.log("Checking if email exists:", values.manager_email);
        const emailExists = await userService.checkEmailExists(values.manager_email);
        if (emailExists) {
          setValidationError("البريد الإلكتروني للمدير مستخدم مسبقاً");
          return;
        }
      } catch (error) {
        console.error("Error checking email:", error);
        setValidationError("خطأ في التحقق من البريد الإلكتروني");
        return;
      }
    }

    const formattedData: PharmacyFormData = {
      name: values.name,
      email: values.email || undefined,
      phone: values.phone || undefined,
      address: values.address || undefined,
      license_number: values.license_number || undefined,
      max_cashiers: values.max_cashiers,
      max_managers: values.max_managers,
      manager_name: values.manager_name,
      manager_email: values.manager_email,
      manager_password: values.manager_password,
    };
    
    console.log("Calling onSubmit with:", formattedData);
    onSubmit(formattedData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 max-h-[500px] overflow-y-auto">
          {validationError && (
            <Alert variant="destructive" className="md:col-span-2 mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{validationError}</AlertDescription>
            </Alert>
          )}

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>اسم الصيدلية *</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="أدخل اسم الصيدلية" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>البريد الإلكتروني للصيدلية</FormLabel>
                <FormControl>
                  <Input type="email" {...field} placeholder="pharmacy@example.com" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>رقم الهاتف</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="+966 50 123 4567" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="license_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>رقم الترخيص</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="رقم ترخيص الصيدلية" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="max_cashiers"
            render={({ field }) => (
              <FormItem>
                <FormLabel>عدد الكاشيرز المسموح *</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    {...field} 
                    value={field.value}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    min={1}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="max_managers"
            render={({ field }) => (
              <FormItem>
                <FormLabel>عدد المدراء المسموح *</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    {...field} 
                    value={field.value}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    min={1}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>العنوان</FormLabel>
                <FormControl>
                  <Textarea {...field} placeholder="عنوان الصيدلية الكامل" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {!isEditMode && (
            <>
              <FormField
                control={form.control}
                name="manager_name"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>اسم مدير الصيدلية *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="أدخل اسم مدير الصيدلية" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="manager_email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>البريد الإلكتروني للمدير *</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} placeholder="manager@pharmacy.com" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="manager_password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>كلمة مرور المدير *</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} placeholder="أدخل كلمة مرور قوية" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            إلغاء
          </Button>
          <Button type="submit">
            {pharmacy ? "تحديث" : "إضافة"} الصيدلية
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

export default PharmacyForm;
