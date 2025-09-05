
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
import { DialogFooter } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User } from "./UserDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { userService } from "@/services/userService";
import { useAuth } from "@/contexts/AuthContext";

interface UserFormProps {
  user?: User;
  onSubmit: (data: Omit<User, "id" | "lastLogin">) => void;
  onCancel: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ user, onSubmit, onCancel }) => {
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");

  const isEditMode = !!user;

  // Create form schema with zod
  const formSchema = z.object({
    name: z.string().min(1, { message: "الاسم مطلوب" }),
    email: z.string().email({ message: "البريد الإلكتروني غير صحيح" }),
    password: isEditMode
      ? z.string().optional()
      : z.string().min(8, { message: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" }),
    role: z.enum(["admin", "manager", "cashier", "inventory"] as const),
    status: z.enum(["active", "inactive"] as const),
    avatar: z.string().optional(),
  });

  // Initialize form with react-hook-form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      password: "",
      role: user?.role || "cashier",
      status: user?.status || "active",
      avatar: user?.avatar || "",
    },
  });

  // Handle form submission with validation
  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    setValidationError("");

    try {
      console.log("Form submission with values:", values);
      
      // If creating a new user, validate using userService
      if (!isEditMode && currentUser?.pharmacy_id) {
        console.log("Creating new user for pharmacy:", currentUser.pharmacy_id);
        
        // Map form role to service role
        let roleForService = values.role;
        if (values.role === "admin" || values.role === "manager") {
          roleForService = "manager"; // Keep it as "manager" for service call
        }
        
        const result = await userService.createUser({
          name: values.name,
          email: values.email,
          password: values.password!,
          role: roleForService,
          pharmacyId: currentUser.pharmacy_id,
        });

        console.log("User creation result:", result);

        if (!result.success) {
          setValidationError(result.error!);
          setIsSubmitting(false);
          return;
        }

        // If user creation was successful, pass the data to parent
        onSubmit({
          name: values.name,
          email: values.email,
          role: values.role,
          status: values.status,
          avatar: values.avatar,
        } as Omit<User, "id" | "lastLogin">);
      } else {
        // For edit mode, pass the data to parent as before
        if (isEditMode && !values.password) {
          const { password, ...rest } = values;
          onSubmit(rest as Omit<User, "id" | "lastLogin">);
        } else {
          onSubmit(values as Omit<User, "id" | "lastLogin">);
        }
      }
    } catch (error: any) {
      console.error("Error in form submission:", error);
      setValidationError("حدث خطأ غير متوقع");
      setIsSubmitting(false);
    }
  };

  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} >
        <div className="overflow-y-auto px-1 max-h-[500px] space-y-4">
          {validationError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{validationError}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-center mb-6">
            <Avatar className="h-20 w-20">
              <AvatarImage src={form.watch("avatar")} />
              <AvatarFallback className="text-lg">
                {getInitials(form.watch("name") || "User")}
              </AvatarFallback>
            </Avatar>
          </div>

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>الاسم</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="أدخل الاسم الكامل" />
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
                <FormLabel>البريد الإلكتروني</FormLabel>
                <FormControl>
                  <Input type="email" {...field} placeholder="example@pharmacy.com" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {isEditMode ? "كلمة المرور الجديدة" : "كلمة المرور"}
                  {isEditMode && (
                    <span className="text-xs text-muted-foreground ml-2">
                      (اتركه فارغاً إذا لم ترد تغييرها)
                    </span>
                  )}
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    {...field}
                    placeholder={isEditMode ? "••••••••" : "أدخل كلمة مرور قوية"}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>الدور</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الدور" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {/* <SelectItem value="admin">مدير</SelectItem> */}
                    {/* <SelectItem value="manager">مدير فرعي</SelectItem> */}
                    <SelectItem value="cashier">كاشير</SelectItem>
                    {/* <SelectItem value="inventory">مخزني</SelectItem> */}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>الحالة</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الحالة" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="active">نشط</SelectItem>
                    <SelectItem value="inactive">غير نشط</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="avatar"
            render={({ field }) => (
              <FormItem>
                <FormLabel>رابط الصورة الشخصية</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="https://example.com/avatar.jpg"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            إلغاء
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting 
              ? "جاري الحفظ..." 
              : (isEditMode ? "تحديث" : "حفظ")
            }
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

export default UserForm;
