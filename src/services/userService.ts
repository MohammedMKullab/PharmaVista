
import { supabase } from "@/integrations/supabase/client";
import { AuthUser, UserRole } from "@/types/auth";
import { User } from "@supabase/supabase-js";
import { Database } from "@/types/supabase-local";
import { supabaseAdmin } from "@/integrations/supabase/admin";

type AppRole = Database["public"]["Enums"]["app_role"];

export const userService = {
  // Fetch user profile from Supabase
  fetchUserProfile: async (user: User): Promise<AuthUser | null> => {
    try {
      // Then get profile data

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      console.log('wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww', profile)
      if (profileError) {
        console.error("Error fetching profile:", profileError);
        // If profile doesn't exist, create a basic user object from auth data
        return {
          id: user.id,
          name:
            user.user_metadata?.name || user.email?.split("@")[0] || "مستخدم",
          email: user.email || "",
          role:
            (user.user_metadata?.role as UserRole) || UserRole.PHARMACY_MANAGER,
          status: "active",
          avatar: user.user_metadata?.avatar,
          pharmacy_id: user.user_metadata?.pharmacy_id,
        };
      }

      if (!profile) {
        console.error("Profile not found for user:", user.id);
        return null;
      }

      // Convert database role to UserRole enum
      let userRole: UserRole;
      switch (profile.role) {
        case 'SUPER_ADMIN':
          userRole = UserRole.SUPER_ADMIN;
          break;
        case 'PHARMACY_MANAGER':
          userRole = UserRole.PHARMACY_MANAGER;
          break;
        case 'CASHIER':
          userRole = UserRole.CASHIER;
          break;
        case 'INVENTORY':
          userRole = UserRole.INVENTORY;
          break;
        default:
          userRole = UserRole.PHARMACY_MANAGER;
      }

      return {
        id: profile.id,
        name: profile.name,
        email: profile.email || user.email || "",
        role: userRole,
        status: profile.status,
        avatar: profile.avatar,
        pharmacy_id: profile.pharmacy_id,
      };
    } catch (error) {
      console.error("Error fetching user profile:", error);
      return null;
    }
  },

  // Check if email already exists in profiles within the same pharmacy
  checkEmailExists: async (
    email: string,
    pharmacyId?: string
  ): Promise<boolean> => {
    try {
      let query = supabase.from("profiles").select("id").eq("email", email);

      // If pharmacy_id is provided, check only within that pharmacy
      if (pharmacyId) {
        query = query.eq("pharmacy_id", pharmacyId);
      }

      const { data, error } = await query.maybeSingle();

      if (error && error.code !== "PGRST116") {
        // PGRST116 is "not found" error
        console.error("Error checking email:", error);
        return false;
      }

      return !!data;
    } catch (error) {
      console.error("Error checking email:", error);
      return false;
    }
  },

  getUserCountByRole: async (
    pharmacyId: string,
    role: AppRole
  ): Promise<number> => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id", { count: "exact" })
        .eq("pharmacy_id", pharmacyId)
        .eq("role", role)
        .eq("status", "active");

      if (error) {
        console.error("Error getting user count:", error);
        return 0;
      }

      return data?.length || 0;
    } catch (error) {
      console.error("Error getting user count:", error);
      return 0;
    }
  },

  getPharmacyLimits: async (
    pharmacyId: string
  ): Promise<{ maxCashiers: number; maxManagers: number } | null> => {
    try {
      const { data, error } = await supabase
        .from("pharmacies")
        .select("max_cashiers, max_managers")
        .eq("id", pharmacyId)
        .maybeSingle();

      if (error) {
        console.error("Error getting pharmacy limits:", error);
        return null;
      }

      if (!data) {
        return null;
      }

      return {
        maxCashiers: data.max_cashiers,
        maxManagers: data.max_managers,
      };
    } catch (error) {
      console.error("Error getting pharmacy limits:", error);
      return null;
    }
  },

  createUser: async (userData: {
    name: string;
    email: string;
    password: string;
    role: string;
    pharmacyId: string;
  }): Promise<{ success: boolean; error?: string; userId?: string }> => {
    try {
      console.log("Creating user with data:", userData);

      // First check if email already exists within the pharmacy
      const emailExists = await userService.checkEmailExists(
        userData.email,
        userData.pharmacyId
      );
      if (emailExists) {
        return {
          success: false,
          error: "البريد الإلكتروني مستخدم مسبقاً في هذه الصيدلية",
        };
      }

      // Get pharmacy limits
      const limits = await userService.getPharmacyLimits(userData.pharmacyId);
      if (!limits) {
        return { success: false, error: "خطأ في الحصول على حدود الصيدلية" };
      }

      // Convert string role to proper enum type
      let roleEnum: AppRole;
      switch (userData.role.toLowerCase()) {
        case "cashier":
          roleEnum = "CASHIER";
          break;
        case "pharmacy_manager":
          roleEnum = "PHARMACY_MANAGER";
          break;
        case "inventory":
          roleEnum = "INVENTORY";
          break;
        case "super_admin":
          roleEnum = "SUPER_ADMIN";
          break;
        default:
          roleEnum = "CASHIER"; // Default fallback
      }

      // Check role limits within the pharmacy
      if (roleEnum === "CASHIER") {
        const currentCount = await userService.getUserCountByRole(
          userData.pharmacyId,
          "CASHIER"
        );
        if (currentCount >= limits.maxCashiers) {
          return {
            success: false,
            error: `تم الوصول للحد الأقصى من الكاشيرز (${limits.maxCashiers})`,
          };
        }
      } else if (roleEnum === "PHARMACY_MANAGER") {
        const currentCount = await userService.getUserCountByRole(
          userData.pharmacyId,
          "PHARMACY_MANAGER"
        );
        if (currentCount >= limits.maxManagers) {
          return {
            success: false,
            error: `تم الوصول للحد الأقصى من المدراء (${limits.maxManagers})`,
          };
        }
      }

      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: userData.email,
        password: userData.password,
        user_metadata: {
          name: userData.name,
          role: roleEnum,
          pharmacy_id: userData.pharmacyId,
        },
        email_confirm: true,
      });
      // Create the user account with pharmacy_id in metadata
      // const { data, error } = await supabase.auth.signUp({
      //   email: userData.email,
      //   password: userData.password,
      //   options: {
      //     data: {
      //       name: userData.name,
      //       role: roleEnum,
      //       pharmacy_id: userData.pharmacyId,
      //     },
      //     emailRedirectTo: `${window.location.origin}/login`,
      //   },
      // });

      if (error) {
        console.error("Signup error:", error);
        if (error.message.includes("User already registered")) {
          return { success: false, error: "البريد الإلكتروني مستخدم مسبقاً" };
        }
        return { success: false, error: error.message };
      }

      if (!data.user) {
        return { success: false, error: "فشل في إنشاء الحساب" };
      }

      console.log("User created successfully:", data.user.id);
      return { success: true, userId: data.user.id };
    } catch (error: any) {
      console.error("Error creating user:", error);
      return { success: false, error: error.message || "حدث خطأ غير متوقع" };
    }
  },

  getPharmacyUsers: async (pharmacyId: string): Promise<any[]> => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("pharmacy_id", pharmacyId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching pharmacy users:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error fetching pharmacy users:", error);
      return [];
    }
  },
};
