-- 8D Report System — Supabase schema
-- Run in Supabase SQL Editor after creating a project.
-- Reports are stored as a JSONB document so the app can evolve the D0–D8
-- structure without a migration per field, while key columns stay queryable.

create extension if not exists "pgcrypto";

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  report_no text not null unique,
  status text not null default 'draft'
    check (status in ('draft', 'in_progress', 'pending_approval', 'closed')),
  customer text,
  department text,
  due_date date,
  data jsonb not null,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reports_status_idx on public.reports (status);
create index if not exists reports_due_date_idx on public.reports (due_date);
create index if not exists reports_customer_idx on public.reports (customer);
create index if not exists reports_department_idx on public.reports (department);

create table if not exists public.report_attachments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  step text not null,
  file_name text not null,
  storage_path text not null,
  mime_type text,
  size_bytes bigint,
  uploaded_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create index if not exists report_attachments_report_idx
  on public.report_attachments (report_id);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reports_touch_updated_at on public.reports;
create trigger reports_touch_updated_at
  before update on public.reports
  for each row execute function public.touch_updated_at();

-- Row Level Security: each authenticated user only sees their own reports.
-- Loosen this (e.g. by plant or role) to match your organization policy.
alter table public.reports enable row level security;
alter table public.report_attachments enable row level security;

create policy "reports_select_own" on public.reports
  for select using (auth.uid() = created_by);
create policy "reports_insert_own" on public.reports
  for insert with check (auth.uid() = created_by);
create policy "reports_update_own" on public.reports
  for update using (auth.uid() = created_by) with check (auth.uid() = created_by);
create policy "reports_delete_own" on public.reports
  for delete using (auth.uid() = created_by);

create policy "attachments_select_own" on public.report_attachments
  for select using (
    exists (
      select 1 from public.reports r
      where r.id = report_attachments.report_id and r.created_by = auth.uid()
    )
  );
create policy "attachments_insert_own" on public.report_attachments
  for insert with check (
    exists (
      select 1 from public.reports r
      where r.id = report_attachments.report_id and r.created_by = auth.uid()
    )
  );

-- Storage bucket for D0–D8 attachments.
insert into storage.buckets (id, name, public)
values ('8d-attachments', '8d-attachments', false)
on conflict (id) do nothing;

create policy "attachments_owner_read" on storage.objects
  for select using (
    bucket_id = '8d-attachments' and owner = auth.uid()
  );
create policy "attachments_owner_write" on storage.objects
  for insert with check (
    bucket_id = '8d-attachments' and owner = auth.uid()
  );
create policy "attachments_owner_delete" on storage.objects
  for delete using (
    bucket_id = '8d-attachments' and owner = auth.uid()
  );
