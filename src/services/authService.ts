import { supabase } from "@/integrations/supabase/client";
import { useOfflineStore } from "@/stores/offlineStore";
import { AuthUser } from "@supabase/supabase-js";

export const authService = {
  // Check if super admin exists by checking if any users exist
  checkSuperAdmin: async (): Promise<boolean | undefined> => {
    const { isOnline, offlineMode } = useOfflineStore.getState();

    // Return false in offline mode to prevent authentication checks
    if (!isOnline || offlineMode) {
      return true;
    }

    try {
      const { data, error } = await supabase.rpc("has_super_admin");
      if (error) {
        console.error("Error checking super admin:", error);
        return undefined;
      }
      // Handle different possible return shapes
      if (typeof data === "boolean") {
        return data;
      }
      if (Array.isArray(data) && typeof data[0] === "boolean") {
        return data[0];
      }
      // Type guard for object with has_super_admin property
      if (
        data &&
        typeof data === "object" &&
        "has_super_admin" in data &&
        typeof (data as { has_super_admin: boolean }).has_super_admin === "boolean"
      ) {
        return (data as { has_super_admin: boolean }).has_super_admin;
      }
      return undefined;
    } catch (error) {
      console.error("Error checking super admin:", error);
      return undefined;
    }
  },

  // Login function with remember me option
  login: async (email: string, password: string, rememberMe: boolean = false) => {
    const { isOnline, offlineMode } = useOfflineStore.getState();

    // Prevent login in offline mode
    if (!isOnline || offlineMode) {
      return { error: { message: "لا يمكن تسجيل الدخول في وضع الأوفلاين" } };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error };
      }

      // If remember me is enabled and we have a session, configure it for longer duration
      if (rememberMe && data.session) {
        // Store the remember me preference in localStorage
        localStorage.setItem('rememberMe', 'true');

        // The session duration is handled by Supabase automatically
        // We just need to ensure the session persists properly
        await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
      } else {
        // Remove remember me preference if not selected
        localStorage.removeItem('rememberMe');
      }

      return { user: data.user };
    } catch (error) {
      return { error };
    }
  },

  // Logout function
  logout: async (): Promise<void> => {
    const { isOnline, offlineMode } = useOfflineStore.getState();

    // Prevent logout in offline mode
    if (!isOnline || offlineMode) {
      console.warn("Cannot logout in offline mode");
      return;
    }

    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Error logging out:", error);
    }
  },

  // Get current session
  getSession: () => {
    return supabase.auth.getSession();
  },

  // Set up auth state listener
  onAuthStateChange: (callback: (event: any, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback);
  },
};
