-- Fix function search path mutable warnings by setting search_path
CREATE OR REPLACE FUNCTION public.calculate_next_backup_time(
  interval_type TEXT,
  interval_days INTEGER,
  last_backup TIMESTAMP WITH TIME ZONE DEFAULT NULL
)
RETURNS TIMESTAMP WITH TIME ZONE
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_time TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Use last backup time or current time as base
  base_time := COALESCE(last_backup, now());
  
  CASE interval_type
    WHEN 'daily' THEN
      RETURN base_time + (interval_days || ' days')::INTERVAL;
    WHEN 'weekly' THEN
      RETURN base_time + (interval_days || ' weeks')::INTERVAL;
    WHEN 'monthly' THEN
      RETURN base_time + (interval_days || ' months')::INTERVAL;
    ELSE
      RETURN base_time + '1 day'::INTERVAL;
  END CASE;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_backup_schedule_next_time()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.next_backup_at := public.calculate_next_backup_time(
    NEW.interval_type,
    NEW.interval_days,
    NEW.last_backup_at
  );
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;