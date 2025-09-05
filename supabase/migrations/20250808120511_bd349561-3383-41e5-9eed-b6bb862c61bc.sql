-- Create backups storage bucket if missing
insert into storage.buckets (id, name, public)
values ('backups', 'backups', false)
on conflict (id) do nothing;

-- Policies for storage.objects on 'backups' bucket
do $$ begin
  create policy "Backups: read own pharmacy"
    on storage.objects for select
    using (
      bucket_id = 'backups'
      and (storage.foldername(name))[1] = (
        select pharmacy_id::text from public.profiles where id = auth.uid()
      )
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "Backups: upload own pharmacy"
    on storage.objects for insert
    with check (
      bucket_id = 'backups'
      and (storage.foldername(name))[1] = (
        select pharmacy_id::text from public.profiles where id = auth.uid()
      )
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "Backups: update own pharmacy"
    on storage.objects for update
    using (
      bucket_id = 'backups'
      and (storage.foldername(name))[1] = (
        select pharmacy_id::text from public.profiles where id = auth.uid()
      )
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "Backups: delete own pharmacy"
    on storage.objects for delete
    using (
      bucket_id = 'backups'
      and (storage.foldername(name))[1] = (
        select pharmacy_id::text from public.profiles where id = auth.uid()
      )
    );
exception when duplicate_object then null; end $$;

-- Ensure backup_metadata has RLS and policies
alter table if exists public.backup_metadata enable row level security;

do $$ begin
  create policy "Backup metadata: view own pharmacy"
    on public.backup_metadata for select
    using (
      exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and (p.pharmacy_id = backup_metadata.pharmacy_id or public.is_super_admin())
      )
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "Backup metadata: insert own pharmacy"
    on public.backup_metadata for insert
    with check (
      exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and (p.pharmacy_id = backup_metadata.pharmacy_id or public.is_super_admin())
      )
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "Backup metadata: delete own pharmacy"
    on public.backup_metadata for delete
    using (
      exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and (p.pharmacy_id = backup_metadata.pharmacy_id or public.is_super_admin())
      )
    );
exception when duplicate_object then null; end $$;

-- Ensure backup_logs has RLS and policies
alter table if exists public.backup_logs enable row level security;

do $$ begin
  create policy "Backup logs: view own pharmacy"
    on public.backup_logs for select
    using (
      exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and (p.pharmacy_id = backup_logs.pharmacy_id or public.is_super_admin())
      )
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "Backup logs: insert own pharmacy"
    on public.backup_logs for insert
    with check (
      exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and (p.pharmacy_id = backup_logs.pharmacy_id or public.is_super_admin())
      )
    );
exception when duplicate_object then null; end $$;

-- Create backup_schedules table if it doesn't exist
create table if not exists public.backup_schedules (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null,
  user_id uuid not null,
  is_enabled boolean not null default false,
  interval_type text not null default 'daily',
  interval_days integer not null default 1,
  last_backup_at timestamptz,
  next_backup_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One schedule per pharmacy
create unique index if not exists idx_backup_schedules_pharmacy on public.backup_schedules(pharmacy_id);

-- Enable RLS for backup_schedules and add policies
alter table if exists public.backup_schedules enable row level security;

do $$ begin
  create policy "Backup schedules: view own pharmacy"
    on public.backup_schedules for select
    using (
      exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and (p.pharmacy_id = backup_schedules.pharmacy_id or public.is_super_admin())
      )
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "Backup schedules: upsert own pharmacy"
    on public.backup_schedules for insert
    with check (
      exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and (p.pharmacy_id = backup_schedules.pharmacy_id or public.is_super_admin())
      )
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "Backup schedules: update own pharmacy"
    on public.backup_schedules for update
    using (
      exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and (p.pharmacy_id = backup_schedules.pharmacy_id or public.is_super_admin())
      )
    );
exception when duplicate_object then null; end $$;

-- Triggers to compute next backup time and updated_at
-- Create trigger only if missing
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'tr_backup_schedules_compute_next'
  ) THEN
    CREATE TRIGGER tr_backup_schedules_compute_next
      BEFORE INSERT OR UPDATE ON public.backup_schedules
      FOR EACH ROW EXECUTE FUNCTION public.update_backup_schedule_next_time();
  END IF;
END $$;

-- Helpful indexes for metadata
create index if not exists idx_backup_metadata_pharmacy_created_at on public.backup_metadata(pharmacy_id, created_at desc);
create unique index if not exists idx_backup_metadata_pharmacy_checksum on public.backup_metadata(pharmacy_id, checksum);
