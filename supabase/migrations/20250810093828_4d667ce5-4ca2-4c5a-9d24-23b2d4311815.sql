-- Ensure helper trigger function exists
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers if missing
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_backup_metadata_updated_at'
  ) THEN
    CREATE TRIGGER trg_backup_metadata_updated_at
    BEFORE UPDATE ON public.backup_metadata
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_backup_schedules_updated_at'
  ) THEN
    CREATE TRIGGER trg_backup_schedules_updated_at
    BEFORE UPDATE ON public.backup_schedules
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- Useful indexes
CREATE INDEX IF NOT EXISTS idx_backup_metadata_pharmacy_created_at
  ON public.backup_metadata (pharmacy_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_backup_logs_pharmacy_created_at
  ON public.backup_logs (pharmacy_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_backup_schedules_pharmacy_id
  ON public.backup_schedules (pharmacy_id);

-- Ensure backups storage bucket exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('backups', 'backups', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for backups bucket (idempotent creation)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Backups: select pharmacy files'
  ) THEN
    CREATE POLICY "Backups: select pharmacy files"
    ON storage.objects
    FOR SELECT
    USING (
      bucket_id = 'backups'
      AND (
        is_super_admin()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.pharmacy_id::text = (storage.foldername(name))[1]
        )
      )
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Backups: insert pharmacy files'
  ) THEN
    CREATE POLICY "Backups: insert pharmacy files"
    ON storage.objects
    FOR INSERT
    WITH CHECK (
      bucket_id = 'backups'
      AND (
        is_super_admin()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.pharmacy_id::text = (storage.foldername(name))[1]
        )
      )
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Backups: update pharmacy files'
  ) THEN
    CREATE POLICY "Backups: update pharmacy files"
    ON storage.objects
    FOR UPDATE
    USING (
      bucket_id = 'backups'
      AND (
        is_super_admin()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.pharmacy_id::text = (storage.foldername(name))[1]
        )
      )
    )
    WITH CHECK (
      bucket_id = 'backups'
      AND (
        is_super_admin()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.pharmacy_id::text = (storage.foldername(name))[1]
        )
      )
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Backups: delete pharmacy files'
  ) THEN
    CREATE POLICY "Backups: delete pharmacy files"
    ON storage.objects
    FOR DELETE
    USING (
      bucket_id = 'backups'
      AND (
        is_super_admin()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.pharmacy_id::text = (storage.foldername(name))[1]
        )
      )
    );
  END IF;
END $$;