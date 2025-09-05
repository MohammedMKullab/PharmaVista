-- Fix remaining function search path warnings
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION public.has_super_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = public
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE role = 'SUPER_ADMIN' AND status = 'active'
  );
$function$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = public
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'SUPER_ADMIN' AND status = 'active'
  );
$function$;

CREATE OR REPLACE FUNCTION public.is_pharmacy_manager_for(p_pharmacy_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = public
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'PHARMACY_MANAGER' AND status = 'active' AND pharmacy_id = p_pharmacy_id
  );
$function$;

CREATE OR REPLACE FUNCTION public.is_staff_for_pharmacy(p_pharmacy_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = public
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND pharmacy_id = p_pharmacy_id AND status = 'active'
  );
$function$;