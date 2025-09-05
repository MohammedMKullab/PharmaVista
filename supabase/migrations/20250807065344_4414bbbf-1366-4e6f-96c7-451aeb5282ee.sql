-- Create backup metadata table if not exists
CREATE TABLE IF NOT EXISTS public.backup_metadata (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  filename TEXT NOT NULL,
  file_path TEXT NOT NULL,
  pharmacy_id UUID REFERENCES public.pharmacies(id),
  uploaded_by UUID NOT NULL,
  file_size BIGINT NOT NULL,
  checksum TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create backup schedules table
CREATE TABLE IF NOT EXISTS public.backup_schedules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pharmacy_id UUID REFERENCES public.pharmacies(id),
  user_id UUID NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT false,
  interval_type TEXT NOT NULL CHECK (interval_type IN ('daily', 'weekly', 'monthly')),
  interval_days INTEGER NOT NULL DEFAULT 1,
  last_backup_at TIMESTAMP WITH TIME ZONE,
  next_backup_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
  -- UNIQUE(pharmacy_id)
);

-- Create backup logs table
CREATE TABLE IF NOT EXISTS public.backup_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pharmacy_id UUID REFERENCES public.pharmacies(id),
  user_id UUID NOT NULL,
  operation_type TEXT NOT NULL CHECK (operation_type IN ('upload', 'download', 'delete', 'scheduled_upload')),
  filename TEXT,
  file_size BIGINT,
  status TEXT NOT NULL CHECK (status IN ('success', 'failed', 'duplicate')),
  error_message TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.backup_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for backup_metadata
CREATE POLICY "Super admins can manage all backup metadata" 
ON public.backup_metadata 
FOR ALL 
USING (is_super_admin());

CREATE POLICY "Pharmacy staff can manage backup metadata for their pharmacy" 
ON public.backup_metadata 
FOR ALL 
USING (is_staff_for_pharmacy(pharmacy_id));

-- RLS Policies for backup_schedules
CREATE POLICY "Super admins can manage all backup schedules" 
ON public.backup_schedules 
FOR ALL 
USING (is_super_admin());

CREATE POLICY "Pharmacy staff can manage backup schedules for their pharmacy" 
ON public.backup_schedules 
FOR ALL 
USING (is_staff_for_pharmacy(pharmacy_id));

-- RLS Policies for backup_logs
CREATE POLICY "Super admins can view all backup logs" 
ON public.backup_logs 
FOR SELECT 
USING (is_super_admin());

CREATE POLICY "Pharmacy staff can view backup logs for their pharmacy" 
ON public.backup_logs 
FOR SELECT 
USING (is_staff_for_pharmacy(pharmacy_id));

CREATE POLICY "System can insert backup logs" 
ON public.backup_logs 
FOR INSERT 
WITH CHECK (true);

-- Function to calculate next backup time
CREATE OR REPLACE FUNCTION public.calculate_next_backup_time(
  interval_type TEXT,
  interval_days INTEGER,
  last_backup TIMESTAMP WITH TIME ZONE DEFAULT NULL
)
RETURNS TIMESTAMP WITH TIME ZONE
LANGUAGE plpgsql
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

-- Function to update next backup time
CREATE OR REPLACE FUNCTION public.update_backup_schedule_next_time()
RETURNS TRIGGER
LANGUAGE plpgsql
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

-- Trigger to automatically update next backup time
CREATE TRIGGER update_backup_schedule_next_time_trigger
  BEFORE INSERT OR UPDATE ON public.backup_schedules
  FOR EACH ROW
  EXECUTE FUNCTION public.update_backup_schedule_next_time();

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_backup_metadata_updated_at
  BEFORE UPDATE ON public.backup_metadata
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();