-- Create the app_role enum if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE public.app_role AS ENUM ('SUPER_ADMIN', 'PHARMACY_MANAGER', 'CASHIER', 'INVENTORY');
  END IF;
END
$$;

-- Create pharmacies table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.pharmacies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  license_number TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  max_cashiers INTEGER NOT NULL DEFAULT 5,
  max_managers INTEGER NOT NULL DEFAULT 2,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role public.app_role NOT NULL DEFAULT 'CASHIER',
  status TEXT NOT NULL DEFAULT 'active',
  avatar TEXT,
  pharmacy_id UUID REFERENCES public.pharmacies(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create device_sessions table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.device_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  pharmacy_id UUID REFERENCES public.pharmacies(id),
  device_mac_address TEXT NOT NULL,
  session_token TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.pharmacies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_sessions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies before recreating them
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can manage all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Pharmacy managers can manage profiles in their pharmacy" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can manage all pharmacies" ON public.pharmacies;
DROP POLICY IF EXISTS "Pharmacy managers can manage their own pharmacy" ON public.pharmacies;
DROP POLICY IF EXISTS "Super admins can manage all device sessions" ON public.device_sessions;
DROP POLICY IF EXISTS "Pharmacy staff can manage device sessions for their pharmacy" ON public.device_sessions;

-- Create RLS policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Super admins can manage all profiles" ON public.profiles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "Pharmacy managers can manage profiles in their pharmacy" ON public.profiles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles AS p
      WHERE p.id = auth.uid() AND p.role = 'PHARMACY_MANAGER' AND p.pharmacy_id = profiles.pharmacy_id
    )
  );

-- Create RLS policies for pharmacies
CREATE POLICY "Super admins can manage all pharmacies" ON public.pharmacies
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "Pharmacy managers can manage their own pharmacy" ON public.pharmacies
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'PHARMACY_MANAGER' AND pharmacy_id = pharmacies.id
    )
  );

-- Create RLS policies for device_sessions
CREATE POLICY "Super admins can manage all device sessions" ON public.device_sessions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "Pharmacy staff can manage device sessions for their pharmacy" ON public.device_sessions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND pharmacy_id = device_sessions.pharmacy_id
    )
  );

-- Create trigger function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    name, 
    email,
    role, 
    status, 
    avatar, 
    pharmacy_id
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'PHARMACY_MANAGER')::public.app_role,
    'active',
    NEW.raw_user_meta_data->>'avatar',
    CASE 
      WHEN NEW.raw_user_meta_data->>'role' = 'SUPER_ADMIN' THEN NULL
      ELSE (NEW.raw_user_meta_data->>'pharmacy_id')::UUID
    END
  );
  RETURN NEW;
END;
$$;

-- Create trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to check if super admin exists
CREATE OR REPLACE FUNCTION public.has_super_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE role = 'SUPER_ADMIN' AND status = 'active'
  );
$$;


-- Enable RLS (assuming tables exist)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_sessions ENABLE ROW LEVEL SECURITY;

-- Create SECURITY DEFINER functions
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'SUPER_ADMIN' AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_pharmacy_manager_for(p_pharmacy_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'PHARMACY_MANAGER' AND status = 'active' AND pharmacy_id = p_pharmacy_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff_for_pharmacy(p_pharmacy_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND pharmacy_id = p_pharmacy_id AND status = 'active'
  );
$$;

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Super admins can manage all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Pharmacy managers can manage profiles in their pharmacy" ON public.profiles;
DROP POLICY IF EXISTS "Super admins can manage all pharmacies" ON public.pharmacies;
DROP POLICY IF EXISTS "Pharmacy managers can manage their own pharmacy" ON public.pharmacies;
DROP POLICY IF EXISTS "Super admins can manage all device sessions" ON public.device_sessions;
DROP POLICY IF EXISTS "Pharmacy staff can manage device sessions for their pharmacy" ON public.device_sessions;

-- Create updated policies
CREATE POLICY "Super admins can manage all profiles" ON public.profiles
  FOR ALL USING (public.is_super_admin());
CREATE POLICY "Pharmacy managers can manage profiles in their pharmacy" ON public.profiles
  FOR ALL USING (public.is_pharmacy_manager_for(profiles.pharmacy_id));

CREATE POLICY "Super admins can manage all pharmacies" ON public.pharmacies
  FOR ALL USING (public.is_super_admin());
CREATE POLICY "Pharmacy managers can manage their own pharmacy" ON public.pharmacies
  FOR ALL USING (public.is_pharmacy_manager_for(pharmacies.id));

CREATE POLICY "Super admins can manage all device sessions" ON public.device_sessions
  FOR ALL USING (public.is_super_admin());
CREATE POLICY "Pharmacy staff can manage device sessions for their pharmacy" ON public.device_sessions
  FOR ALL USING (public.is_staff_for_pharmacy(device_sessions.pharmacy_id));