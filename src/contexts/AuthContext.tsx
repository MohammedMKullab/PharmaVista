import React, { createContext, useState, useContext, useEffect } from "react";
import { Session, Subscription, User } from "@supabase/supabase-js";
import { AuthUser, AuthContextType, UserRole } from "@/types/auth";
import { authService } from "@/services/authService";
import { userService } from "@/services/userService";
import { supabase } from "@/integrations/supabase/client";

// Create context
const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  login: () => Promise.resolve({}),
  logout: () => Promise.resolve(),
  isLoading: true,
  hasSuperAdmin: true,
  checkSuperAdmin: () => Promise.resolve(),
});

// Auth provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(
    () => {
      try {
        const storedUser = localStorage.getItem("user");
        return storedUser ? JSON.parse(storedUser) : null;
      } catch {
        return null;
      }
    }
  );
  const [session, setSession] = useState<Session | null>(
    () => {
      try {
        const storedSession = localStorage.getItem("session");
        return storedSession ? JSON.parse(storedSession) : null;
      } catch {
        return null;
      }
    }
  );
  const [isLoading, setIsLoading] = useState(true);
  const [hasSuperAdmin, setHasSuperAdmin] = useState<boolean | undefined>(true);

  useEffect(() => {
    let isMounted = true;
    const fetchSession = async () => {
      try {
        const {
          data: { session },
        } = await authService.getSession();
        if (isMounted) {
          setSession(session);
          if (session) {
            localStorage.setItem("session", JSON.stringify(session));
            await fetchUserProfile(session.user);
          } else {
            localStorage.removeItem("session");
            localStorage.removeItem("user");
            setUser(null);
          }
        }
      } catch (error) {
        console.warn("Failed to fetch session, likely offline.", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchSession();

    // const {
    //   data: { subscription },
    // } = authService.onAuthStateChange(async (_event, session) => {
    //   if (isMounted) {
    //     setSession(session);
    //     if (session) {
    //       localStorage.setItem("session", JSON.stringify(session));
    //       // alert(JSON.stringify(session.user))
    //       await fetchUserProfile(session.user);
    //     } else {
    //       localStorage.removeItem("session");
    //       localStorage.removeItem("user");
    //       setUser(null);
    //     }
    //   }
    // });

    checkSuperAdmin();

    setIsLoading(false);

    return () => {
      isMounted = false;
      // subscription?.unsubscribe();
    };
  }, []);

  // Check if super admin exists
  const checkSuperAdmin = async () => {
    try {
      const hasAdmin = await authService.checkSuperAdmin();
      setHasSuperAdmin(hasAdmin);
    } catch (error) {
      console.error("Error checking super admin:", error);
    }
  };

  // Helper function to fetch and set user profile
  const fetchUserProfile = async (user: User) => {
    try {
      const profile = await userService.fetchUserProfile(user);
      console.log("Fetched profile:", profile);

      if (profile) {
        setUser(profile);
        localStorage.setItem("user", JSON.stringify(profile));
      } else {
        console.error("Failed to fetch user profile");
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  // Login wrapper
  const login = async (
    email: string,
    password: string,
    rememberMe: boolean = false
  ) => {
    const result = await authService.login(email, password, rememberMe);
    fetchUserProfile(result.user)
    return result;
  };

  // Logout wrapper
  const logout = async () => {
    console.log("Logging out user");
    try {
      await authService.logout();
    } catch (error) {
      console.warn("Failed to logout from service, likely offline.", error);
    }
    setUser(null);
    setSession(null);
    localStorage.removeItem("user");
    localStorage.removeItem("session");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        login,
        logout,
        isLoading,
        hasSuperAdmin,
        checkSuperAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => useContext(AuthContext);

// Export types and enums for backward compatibility
export { UserRole };
export type { AuthUser };
