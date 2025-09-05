
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import PageHeader from "@/components/ui/PageHeader";
import { Building2, Save, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useForm } from "react-hook-form";

interface PharmacyData {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  license_number: string;
  max_cashiers: number;
  max_managers: number;
  status: string;
}

interface ManagerData {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

const PharmacyProfile: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [pharmacy, setPharmacy] = useState<PharmacyData | null>(null);
  const [manager, setManager] = useState<ManagerData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register: registerPharmacy,
    handleSubmit: handlePharmacySubmit,
    reset: resetPharmacy,
    formState: { errors: pharmacyErrors }
  } = useForm<PharmacyData>();

  const {
    register: registerManager,
    handleSubmit: handleManagerSubmit,
    reset: resetManager,
    formState: { errors: managerErrors }
  } = useForm<ManagerData>();

  const fetchPharmacyData = async () => {
    if (!user?.pharmacy_id) return;

    try {
      // Fetch pharmacy data
      const { data: pharmacyData, error: pharmacyError } = await supabase
        .from('pharmacies')
        .select('*')
        .eq('id', user.pharmacy_id)
        .single();

      if (pharmacyError) {
        console.error('Error fetching pharmacy:', pharmacyError);
        toast({
          title: "خطأ",
          description: "فشل في تحميل بيانات الصيدلية",
          variant: "destructive",
        });
        return;
      }

      setPharmacy(pharmacyData);
      resetPharmacy(pharmacyData);

      // Fetch manager data
      const { data: managerData, error: managerError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (managerError) {
        console.error('Error fetching manager:', managerError);
        toast({
          title: "خطأ",
          description: "فشل في تحميل بيانات المدير",
          variant: "destructive",
        });
        return;
      }

      setManager(managerData);
      resetManager(managerData);

    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.pharmacy_id) {
      fetchPharmacyData();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const onSubmitPharmacy = async (data: PharmacyData) => {
    if (!pharmacy) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('pharmacies')
        .update({
          name: data.name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          license_number: data.license_number,
          max_cashiers: data.max_cashiers,
          max_managers: data.max_managers,
        })
        .eq('id', pharmacy.id);

      if (error) throw error;

      toast({
        title: "تم التحديث",
        description: "تم تحديث بيانات الصيدلية بنجاح",
      });

      fetchPharmacyData();
    } catch (error: any) {
      console.error('Error updating pharmacy:', error);
      toast({
        title: "خطأ",
        description: error.message || "فشل في تحديث بيانات الصيدلية",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const onSubmitManager = async (data: ManagerData) => {
    if (!manager) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: data.name,
          email: data.email,
        })
        .eq('id', manager.id);

      if (error) throw error;

      toast({
        title: "تم التحديث",
        description: "تم تحديث بيانات المدير بنجاح",
      });

      fetchPharmacyData();
    } catch (error: any) {
      console.error('Error updating manager:', error);
      toast({
        title: "خطأ",
        description: error.message || "فشل في تحديث بيانات المدير",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">جاري التحميل...</div>
      </div>
    );
  }

  if (!user?.pharmacy_id) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">غير مصرح لك بالوصول لهذه الصفحة</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="بيانات الصيدلية"
        subtitle="إدارة بيانات الصيدلية والحساب الشخصي"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pharmacy Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              بيانات الصيدلية
            </CardTitle>
            <CardDescription>
              تحديث معلومات الصيدلية الأساسية
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePharmacySubmit(onSubmitPharmacy)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pharmacy-name">اسم الصيدلية</Label>
                <Input
                  id="pharmacy-name"
                  {...registerPharmacy("name", { required: "اسم الصيدلية مطلوب" })}
                />
                {pharmacyErrors.name && (
                  <p className="text-sm text-red-600">{pharmacyErrors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="pharmacy-email">البريد الإلكتروني</Label>
                <Input
                  id="pharmacy-email"
                  type="email"
                  {...registerPharmacy("email")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pharmacy-phone">رقم الهاتف</Label>
                <Input
                  id="pharmacy-phone"
                  {...registerPharmacy("phone")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pharmacy-address">العنوان</Label>
                <Textarea
                  id="pharmacy-address"
                  {...registerPharmacy("address")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="license-number">رقم الترخيص</Label>
                <Input
                  id="license-number"
                  {...registerPharmacy("license_number")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="max-cashiers">الحد الأقصى للكاشيرز</Label>
                  <Input
                    id="max-cashiers"
                    type="number"
                    min="1"
                    {...registerPharmacy("max_cashiers", { 
                      valueAsNumber: true,
                      min: { value: 1, message: "يجب أن يكون على الأقل 1" }
                    })}
                  />
                  {pharmacyErrors.max_cashiers && (
                    <p className="text-sm text-red-600">{pharmacyErrors.max_cashiers.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max-managers">الحد الأقصى للمدراء</Label>
                  <Input
                    id="max-managers"
                    type="number"
                    min="1"
                    {...registerPharmacy("max_managers", { 
                      valueAsNumber: true,
                      min: { value: 1, message: "يجب أن يكون على الأقل 1" }
                    })}
                  />
                  {pharmacyErrors.max_managers && (
                    <p className="text-sm text-red-600">{pharmacyErrors.max_managers.message}</p>
                  )}
                </div>
              </div>

              <Button type="submit" disabled={isSaving} className="w-full">
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? "جاري الحفظ..." : "حفظ بيانات الصيدلية"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Manager Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              بيانات المدير
            </CardTitle>
            <CardDescription>
              تحديث المعلومات الشخصية للمدير
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManagerSubmit(onSubmitManager)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="manager-name">اسم المدير</Label>
                <Input
                  id="manager-name"
                  {...registerManager("name", { required: "اسم المدير مطلوب" })}
                />
                {managerErrors.name && (
                  <p className="text-sm text-red-600">{managerErrors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="manager-email">البريد الإلكتروني</Label>
                <Input
                  id="manager-email"
                  type="email"
                  {...registerManager("email", { required: "البريد الإلكتروني مطلوب" })}
                />
                {managerErrors.email && (
                  <p className="text-sm text-red-600">{managerErrors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="manager-role">الدور</Label>
                <Input
                  id="manager-role"
                  value="مدير صيدلية"
                  disabled
                  className="bg-gray-50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manager-status">الحالة</Label>
                <Input
                  id="manager-status"
                  value={manager?.status === 'active' ? 'نشط' : 'غير نشط'}
                  disabled
                  className="bg-gray-50"
                />
              </div>

              <Button type="submit" disabled={isSaving} className="w-full">
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? "جاري الحفظ..." : "حفظ بيانات المدير"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PharmacyProfile;
