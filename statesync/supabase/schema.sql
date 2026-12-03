-- StateSync Supabase Schema
-- Run this in your Supabase SQL Editor to enable live cloud sync, multi-device tracking, and conflict persistence.

create extension if not exists "pgcrypto";

-- 1. Workspaces / Projects table
create table if not exists public.projects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'Web Platform',
  version integer not null default 1,
  base_version integer not null default 1,
  sync_status text not null default 'synced',
  last_device_id text,
  last_device_name text,
  selected_components jsonb not null default '[]'::jsonb,
  workflow_steps jsonb not null default '[]'::jsonb,
  chart_data jsonb not null default '{}'::jsonb,
  ui_state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 2. State Snapshots / Version History
create table if not exists public.state_snapshots (
  id text primary key,
  project_id text not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  version integer not null,
  trigger_type text not null default 'auto',
  summary text not null default '',
  device_id text,
  device_name text,
  state_payload jsonb not null,
  created_at timestamptz not null default now()
);

-- 3. Registered Devices
create table if not exists public.devices (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  os text not null default 'Unknown OS',
  browser text not null default 'Browser',
  device_type text not null default 'desktop',
  status text not null default 'online',
  last_active_project_id text,
  last_active_route text default 'dashboard',
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 4. Sync Conflicts
create table if not exists public.sync_conflicts (
  id text primary key,
  project_id text not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  local_version integer not null,
  remote_version integer not null,
  local_state jsonb not null,
  remote_state jsonb not null,
  status text not null default 'unresolved',
  resolved_strategy text,
  detected_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- Indexes
create index if not exists idx_projects_user_id on public.projects(user_id);
create index if not exists idx_snapshots_project_id on public.state_snapshots(project_id, created_at desc);
create index if not exists idx_devices_user_id on public.devices(user_id);
create index if not exists idx_conflicts_project_id on public.sync_conflicts(project_id, status);

-- Enable Row Level Security
alter table public.projects enable row level security;
alter table public.state_snapshots enable row level security;
alter table public.devices enable row level security;
alter table public.sync_conflicts enable row level security;

-- RLS Policies
create policy "Users manage own projects" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own snapshots" on public.state_snapshots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own devices" on public.devices
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own conflicts" on public.sync_conflicts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
