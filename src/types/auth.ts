import { User, Session } from "@supabase/supabase-js";

// Define user roles
export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  PHARMACY_MANAGER = "PHARMACY_MANAGER",
  CASHIER = "CASHIER",
  INVENTORY = "INVENTORY",
  // PHARMACIST = "pharmacist",
}

// Define user type from Supabase profiles
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: string;
  avatar?: string;
  pharmacy_id?: string;
};

// Define context type
export type AuthContextType = {
  user: AuthUser | null;
  session: Session | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ user?: any, error?: any }>;
  logout: () => Promise<void>;
  isLoading: boolean;
  hasSuperAdmin: boolean;
  checkSuperAdmin: () => Promise<void>;
};
