
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/ui/PageHeader";
import {
  PlusCircle,
  Building2,
  Users,
  Settings,
  Trash2,
  Power,
  PowerOff,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import PharmacyDialog from "@/components/super-admin/PharmacyDialog";
import DeleteConfirmationDialog from "@/components/ui/DeleteConfirmationDialog";
import { UserRole } from "@/types/auth";
import { supabaseAdmin } from "@/integrations/supabase/admin";

interface Pharmacy {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  license_number?: string;
  max_cashiers: number;
  max_managers: number;
  status: string;
  created_at: string;
}

interface PharmacyFormData extends Omit<Pharmacy, "id" | "created_at"> {
  manager_name?: string;
  manager_email?: string;
  manager_password?: string;
}

const SuperAdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPharmacy, setSelectedPharmacy] = useState<
    Pharmacy | undefined
  >();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pharmacyToDelete, setPharmacyToDelete] = useState<Pharmacy | null>(
    null
  );

  const fetchPharmacies = async () => {
    try {
      const { data, error } = await supabase
        .from("pharmacies")
        .select("*")
        .order("created_at", { ascending: false });
      console.log('pharmacies', data)
      if (error) {
        console.error("Error fetching pharmacies:", error);
        toast({
          title: "خطأ",
          description: "فشل في تحميل بيانات الصيدليات",
          variant: "destructive",
        });
        return;
      }

      const transformedData: Pharmacy[] = (data || []).map((item: any) => ({
        id: item.id,
        name: item.name,
        email: item.email,
        phone: item.phone,
        address: item.address,
        license_number: item.license_number,
        max_cashiers: item.max_cashiers,
        max_managers: item.max_managers || 2,
        status: item.status || "active",
        created_at: item.created_at,
      }));

      setPharmacies(transformedData);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPharmacies();
  }, []);

  const handleAddPharmacy = () => {
    console.log("Add pharmacy button clicked");
    setSelectedPharmacy(undefined);
    setDialogOpen(true);
  };

  const handleEditPharmacy = (pharmacy: Pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setDialogOpen(true);
  };

  const handleDeletePharmacy = (pharmacy: Pharmacy) => {
    setPharmacyToDelete(pharmacy);
    setDeleteDialogOpen(true);
  };

  const confirmDeletePharmacy = async () => {
    if (!pharmacyToDelete) return;

    try {
      // First, delete all related user profiles from this pharmacy
      const { error: profilesError } = await supabase
        .from("profiles")
        .delete()
        .eq("pharmacy_id", pharmacyToDelete.id);

      if (profilesError) {
        console.error("Error deleting pharmacy profiles:", profilesError);
        toast({
          title: "خطأ",
          description: "فشل في حذف حسابات الصيدلية",
          variant: "destructive",
        });
        return;
      }

      // Then delete all device sessions from this pharmacy
      const { error: sessionsError } = await supabase
        .from("device_sessions")
        .delete()
        .eq("pharmacy_id", pharmacyToDelete.id);

      if (sessionsError) {
        console.error("Error deleting pharmacy sessions:", sessionsError);
      }

      // Finally delete the pharmacy
      const { error } = await supabase
        .from("pharmacies")
        .delete()
        .eq("id", pharmacyToDelete.id);

      if (error) throw error;

      toast({
        title: "تم الحذف",
        description: "تم حذف الصيدلية وجميع البيانات المرتبطة بها بنجاح",
      });

      setDeleteDialogOpen(false);
      setPharmacyToDelete(null);
      fetchPharmacies();
    } catch (error: any) {
      console.error("Error deleting pharmacy:", error);
      toast({
        title: "خطأ",
        description: error.message || "فشل في حذف الصيدلية",
        variant: "destructive",
      });
    }
  };

  const handleTogglePharmacyStatus = async (pharmacy: Pharmacy) => {
    try {
      const newStatus = pharmacy.status === "active" ? "inactive" : "active";

      const { error } = await supabase
        .from("pharmacies")
        .update({ status: newStatus })
        .eq("id", pharmacy.id);

      if (error) throw error;

      // Also update all pharmacy users status
      const { error: profilesError } = await supabase
        .from("profiles")
        .update({ status: newStatus })
        .eq("pharmacy_id", pharmacy.id);

      if (profilesError) {
        console.error(
          "Error updating pharmacy profiles status:",
          profilesError
        );
      }

      toast({
        title: newStatus === "active" ? "تم التنشيط" : "تم إلغاء التنشيط",
        description: `تم ${newStatus === "active" ? "تنشيط" : "إلغاء تنشيط"
          } الصيدلية وجميع مستخدميها بنجاح`,
      });

      fetchPharmacies();
    } catch (error: any) {
      console.error("Error toggling pharmacy status:", error);
      toast({
        title: "خطأ",
        description: error.message || "فشل في تغيير حالة الصيدلية",
        variant: "destructive",
      });
    }
  };

  const handleSavePharmacy = async (pharmacyData: PharmacyFormData) => {
    console.log("handleSavePharmacy called with:", pharmacyData);

    try {
      if (selectedPharmacy) {
        // Update existing pharmacy
        const { manager_name, manager_email, manager_password, ...updateData } =
          pharmacyData;
        const { error } = await supabase
          .from("pharmacies")
          .update(updateData)
          .eq("id", selectedPharmacy.id);

        if (error) throw error;

        toast({
          title: "تم التحديث",
          description: "تم تحديث بيانات الصيدلية بنجاح",
        });
      } else {
        // Create new pharmacy with manager account
        const {
          manager_name,
          manager_email,
          manager_password,
          ...pharmacyInsertData
        } = pharmacyData;

        console.log("Creating pharmacy with data:", pharmacyInsertData);

        // First, create the pharmacy
        const { data: newPharmacy, error: pharmacyError } = await supabase
          .from("pharmacies")
          .insert([pharmacyInsertData])
          .select()
          .single();

        if (pharmacyError) {
          console.error("Error creating pharmacy:", pharmacyError);
          throw pharmacyError;
        }

        console.log("Pharmacy created successfully:", newPharmacy);

        // Then create the pharmacy manager account with pharmacy_id
        if (manager_name && manager_email && manager_password) {
          console.log("Creating manager account...");

          const { data: signUpData, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
            email: manager_email,
            password: manager_password,
            user_metadata: {
              name: manager_name,
              role: UserRole.PHARMACY_MANAGER, // Use the correct enum value
              pharmacy_id: newPharmacy.id,
            },
            email_confirm: true,
          });
          // const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          //   email: manager_email,
          //   password: manager_password,
          //   options: {
          //     data: {
          //       name: manager_name,
          //       role: UserRole.PHARMACY_MANAGER, // Use the correct enum value
          //       pharmacy_id: newPharmacy.id,
          //     },
          //     emailRedirectTo: `${window.location.origin}/login`,
          //   },
          // });

          console.log("Sign up result:", { data: signUpData, error: signUpError });

          if (signUpError) {
            console.error("Error creating manager account:", signUpError);
            // If user creation fails, we should delete the pharmacy
            await supabase.from("pharmacies").delete().eq("id", newPharmacy.id);
            throw signUpError;
          } else {
            console.log("Manager account created successfully");
          }
        }

        toast({
          title: "تم الإضافة",
          description: "تم إضافة الصيدلية وحساب المدير بنجاح",
        });
      }

      setDialogOpen(false);
      fetchPharmacies();
    } catch (error: any) {
      console.error("Error saving pharmacy:", error);
      toast({
        title: "خطأ",
        description: error.message || "فشل في حفظ بيانات الصيدلية",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="لوحة تحكم مدير النظام"
        subtitle="إدارة الصيدليات والمستخدمين"
        actions={
          <Button onClick={handleAddPharmacy}>
            <PlusCircle className="mr-2 h-4 w-4" />
            إضافة صيدلية جديدة
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pharmacies.map((pharmacy) => (
          <Card key={pharmacy.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Building2 className="h-8 w-8 text-blue-600" />
                <Badge
                  variant={
                    pharmacy.status === "active" ? "default" : "secondary"
                  }
                >
                  {pharmacy.status === "active" ? "نشط" : "غير نشط"}
                </Badge>
              </div>
              <CardTitle className="text-lg">{pharmacy.name}</CardTitle>
              <CardDescription>
                {pharmacy.email && (
                  <div className="text-sm text-gray-600">{pharmacy.email}</div>
                )}
                {pharmacy.phone && (
                  <div className="text-sm text-gray-600">{pharmacy.phone}</div>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">الكاشيرز:</span>
                  <span className="font-medium">{pharmacy.max_cashiers}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">المدراء:</span>
                  <span className="font-medium">{pharmacy.max_managers}</span>
                </div>
                {pharmacy.license_number && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">رقم الترخيص:</span>
                    <span className="font-medium text-xs">
                      {pharmacy.license_number}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleEditPharmacy(pharmacy)}
                >
                  <Settings className="h-4 w-4 mr-1" />
                  تعديل
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleTogglePharmacyStatus(pharmacy)}
                  className={
                    pharmacy.status === "active"
                      ? "text-red-600 hover:text-red-700"
                      : "text-green-600 hover:text-green-700"
                  }
                >
                  {pharmacy.status === "active" ? (
                    <PowerOff className="h-4 w-4" />
                  ) : (
                    <Power className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeletePharmacy(pharmacy)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <PharmacyDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        pharmacy={selectedPharmacy}
        onSave={handleSavePharmacy}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDeletePharmacy}
        title="حذف الصيدلية"
        description={`هل أنت متأكد من حذف صيدلية "${pharmacyToDelete?.name}"؟ سيتم حذف جميع البيانات المرتبطة بها. هذا الإجراء لا يمكن التراجع عنه.`}
      />
    </div>
  );
};

export default SuperAdminDashboard;
