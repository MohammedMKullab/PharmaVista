import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useOfflineStore } from "@/stores/offlineStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { Shield, User, Mail, Lock, WifiOff, AlertTriangle } from "lucide-react";
import { useAuth, UserRole } from "@/contexts/AuthContext";

const SuperAdminSetup: React.FC = () => {
  const navigate = useNavigate();
  const { hasSuperAdmin } = useAuth();
  const { isOnline, offlineMode } = useOfflineStore();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check if authentication operations are disabled
  const isAuthDisabled = !isOnline || offlineMode;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (isAuthDisabled) {
      setError("لا يمكن إنشاء الحسابات في وضع الأوفلاين");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("كلمات المرور غير متطابقة");
      return;
    }

    if (formData.password.length < 8) {
      setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
      return;
    }

    setIsLoading(true);

    try {
      console.log("Creating super admin user...");
      
      // First, try to clean up any existing auth state
      await supabase.auth.signOut();
      
      // Create super admin user
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            role: "SUPER_ADMIN",
          },
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      console.log("Sign up result:", { data, error: signUpError });

      if (signUpError) {
        console.error("Sign up error:", signUpError);
        if (signUpError.message.includes("already registered")) {
          setError("هذا البريد الإلكتروني مسجل مسبقاً. يرجى تسجيل الدخول بدلاً من إنشاء حساب جديد.");
        } else {
          setError(signUpError.message);
        }
        return;
      }

      if (data.user) {
        if (data.user.email_confirmed_at) {
          // Email is already confirmed, can proceed
          setSuccess("تم إنشاء حساب مدير النظام بنجاح!");
          setTimeout(() => {
            navigate("/");
          }, 2000);
        } else {
          // Email needs confirmation
          setSuccess("تم إنشاء الحساب! يرجى التحقق من بريدك الإلكتروني لتأكيد الحساب قبل تسجيل الدخول.");
        }
      }
    } catch (error: any) {
      console.error("Error creating super admin:", error);
      setError("حدث خطأ أثناء إنشاء الحساب");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (hasSuperAdmin === true && !isAuthDisabled) {
      navigate("/login");
    }
  }, [hasSuperAdmin, navigate, isAuthDisabled]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
            <Shield className="h-6 w-6 text-blue-600 dark:text-blue-300" />
          </div>
          <CardTitle className="text-2xl font-bold">
            إعداد مدير النظام
          </CardTitle>
          <CardDescription>
            قم بإنشاء حساب مدير النظام الأول لإدارة الصيدليات
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isAuthDisabled && (
            <Alert variant="destructive" className="mb-4">
              <WifiOff className="h-4 w-4" />
              <AlertDescription>
                إنشاء الحسابات غير متاح في وضع الأوفلاين. يرجى الاتصال بالإنترنت للمتابعة.
              </AlertDescription>
            </Alert>
          )}

          {hasSuperAdmin && (
            <Alert className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                يوجد مدير نظام مسجل بالفعل. يمكنك <a href="/login" className="underline text-blue-600">تسجيل الدخول</a> إذا كان لديك حساب.
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">الاسم الكامل</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="pl-10"
                  placeholder="أدخل الاسم الكامل"
                  disabled={isAuthDisabled}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="pl-10"
                  placeholder="admin@example.com"
                  disabled={isAuthDisabled}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="pl-10"
                  placeholder="أدخل كلمة مرور قوية"
                  disabled={isAuthDisabled}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="pl-10"
                  placeholder="أعد إدخال كلمة المرور"
                  disabled={isAuthDisabled}
                  required
                />
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert>
                <AlertDescription>{success}</AlertDescription>
              </Alert>
            )}

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isLoading || isAuthDisabled}
            >
              {isLoading ? "جاري الإنشاء..." : "إنشاء حساب مدير النظام"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default SuperAdminSetup;
