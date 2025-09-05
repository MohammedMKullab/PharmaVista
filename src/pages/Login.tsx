
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { useOfflineStore } from "@/stores/offlineStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Eye, EyeOff, WifiOff, Mail } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showResendConfirmation, setShowResendConfirmation] = useState(false);

  const { login, user: _user, hasSuperAdmin, checkSuperAdmin } = useAuth();
  const { isOnline, offlineMode } = useOfflineStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Check if authentication operations are disabled
  const isAuthDisabled = !isOnline || offlineMode;

  useEffect(() => {
    if (!isAuthDisabled) {
      checkSuperAdmin();
    }
  }, [checkSuperAdmin, isAuthDisabled]);

  // useEffect(() => {
  //   if (user) {
  //     if (user.role === UserRole.SUPER_ADMIN) {
  //       navigate("/super-admin");
  //     } else {
  //       navigate("/");
  //     }
  //   }
  // }, [user, navigate]);

  const handleResendConfirmation = async () => {
    if (!email) {
      setError("يرجى إدخال البريد الإلكتروني أولاً");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: `${window.location.origin}/`
        }
      });

      if (error) {
        setError(error.message);
      } else {
        toast({
          title: "تم إرسال رسالة التأكيد",
          description: "يرجى التحقق من بريدك الإلكتروني",
        });
        setShowResendConfirmation(false);
      }
    } catch (err: any) {
      setError("حدث خطأ أثناء إرسال رسالة التأكيد");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isAuthDisabled) {
      setError("لا يمكن تسجيل الدخول في وضع الأوفلاين");
      return;
    }

    setIsLoading(true);
    setError("");
    setShowResendConfirmation(false);

    try {
      const { error } = await login(email, password, rememberMe);

      if (error) {
        console.error("Login error:", error);

        if (error.message.includes("Invalid login credentials")) {
          setError("بيانات تسجيل الدخول غير صحيحة");
        } else if (error.message.includes("Email not confirmed")) {
          setError("يرجى تأكيد البريد الإلكتروني قبل تسجيل الدخول");
          setShowResendConfirmation(true);
        } else if (error.message.includes("email_not_confirmed")) {
          setError("لم يتم تأكيد البريد الإلكتروني بعد. يرجى التحقق من بريدك الإلكتروني.");
          setShowResendConfirmation(true);
        } else if (error.message.includes("Too many requests")) {
          setError("تم إرسال الكثير من الطلبات. يرجى المحاولة لاحقاً");
        } else if (error.message.includes("وضع الأوفلاين")) {
          setError(error.message);
        } else {
          setError(error.message || "حدث خطأ أثناء تسجيل الدخول");
        }
      } else {
        toast({
          title: "تم تسجيل الدخول بنجاح",
          description: rememberMe ? "سيتم حفظ جلسة تسجيل الدخول لمدة شهر" : "مرحباً بك",
        });
        navigate("/");
        // if (user.user_metadata.role === UserRole.SUPER_ADMIN) {
        //   navigate("/super-admin");
        // } else {
        //   navigate("/");
        // }
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError("حدث خطأ غير متوقع");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">تسجيل الدخول</CardTitle>
          <CardDescription>
            ادخل بياناتك للوصول إلى النظام
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isAuthDisabled && (
            <Alert variant="destructive" className="mb-4">
              <WifiOff className="h-4 w-4" />
              <AlertDescription>
                تسجيل الدخول غير متاح في وضع الأوفلاين. يرجى الاتصال بالإنترنت للمتابعة.
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {showResendConfirmation && (
              <Alert>
                <Mail className="h-4 w-4" />
                <AlertDescription>
                  لم يتم تأكيد البريد الإلكتروني.
                  <Button
                    type="button"
                    variant="link"
                    className="p-0 h-auto font-normal underline mr-2"
                    onClick={handleResendConfirmation}
                    disabled={isLoading}
                  >
                    أعد إرسال رسالة التأكيد
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isAuthDisabled}
                className="text-right"
                dir="ltr"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isAuthDisabled}
                  className="text-right pr-10"
                  dir="ltr"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isAuthDisabled}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </Button>
              </div>
            </div>

            <div className="flex items-center space-x-2 space-x-reverse">
              <Checkbox
                id="remember-me"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                disabled={isAuthDisabled}
              />
              <Label htmlFor="remember-me" className="text-sm">
                تذكرني لمدة شهر
              </Label>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || isAuthDisabled}
            >
              {isLoading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
