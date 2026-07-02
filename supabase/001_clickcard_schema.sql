-- ClickCard MVP Supabase schema
-- Run in Supabase SQL editor or via `supabase db push`.

create extension if not exists pgcrypto;

create type public.plan_type as enum ('free', 'starter', 'pro');
create type public.campaign_status as enum ('active', 'inactive', 'disabled');

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  plan public.plan_type not null default 'free',
  created_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 140),
  image_url text not null,
  destination_url text not null,
  preview_title text not null check (char_length(preview_title) between 1 and 90),
  preview_description text not null check (char_length(preview_description) between 1 and 220),
  slug text not null unique,
  status public.campaign_status not null default 'active',
  disabled_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.click_events (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  referrer text,
  user_agent text,
  ip_hash text,
  device_browser text,
  created_at timestamptz not null default now()
);

create index if not exists profiles_user_id_idx on public.profiles(user_id);
create index if not exists campaigns_user_id_idx on public.campaigns(user_id);
create index if not exists campaigns_slug_idx on public.campaigns(slug);
create index if not exists campaigns_status_idx on public.campaigns(status);
create index if not exists click_events_campaign_id_idx on public.click_events(campaign_id);
create index if not exists click_events_user_id_created_at_idx on public.click_events(user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_campaigns_updated_at on public.campaigns;
create trigger set_campaigns_updated_at
before update on public.campaigns
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, email, plan)
  values (new.id, coalesce(new.email, ''), 'free')
  on conflict (user_id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.click_events enable row level security;

-- Profiles: users can read/update their own profile. Profile creation is handled by trigger.
drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own" on public.profiles
for select to authenticated using (auth.uid() = user_id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Campaigns: owners manage their own campaigns. Public anon users may read active campaigns for redirects.
drop policy if exists "campaigns owners select" on public.campaigns;
create policy "campaigns owners select" on public.campaigns
for select to authenticated using (auth.uid() = user_id);

drop policy if exists "campaigns owners insert" on public.campaigns;
create policy "campaigns owners insert" on public.campaigns
for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "campaigns owners update" on public.campaigns;
create policy "campaigns owners update" on public.campaigns
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "campaigns owners delete" on public.campaigns;
create policy "campaigns owners delete" on public.campaigns
for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "campaigns public active select" on public.campaigns;
create policy "campaigns public active select" on public.campaigns
for select to anon using (status = 'active');

-- Click events: owners can read analytics. Public route can insert click events for active campaigns only.
drop policy if exists "click events owners select" on public.click_events;
create policy "click events owners select" on public.click_events
for select to authenticated using (auth.uid() = user_id);

drop policy if exists "click events public insert active" on public.click_events;
create policy "click events public insert active" on public.click_events
for insert to anon with check (
  exists (
    select 1 from public.campaigns
    where campaigns.id = click_events.campaign_id
      and campaigns.user_id = click_events.user_id
      and campaigns.status = 'active'
  )
);

-- Storage bucket for campaign preview images. The app expects this exact bucket name.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('campaign-images', 'campaign-images', true, 5242880, array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "campaign image public read" on storage.objects;
create policy "campaign image public read" on storage.objects
for select to anon, authenticated using (bucket_id = 'campaign-images');

drop policy if exists "campaign image owner insert" on storage.objects;
create policy "campaign image owner insert" on storage.objects
for insert to authenticated with check (
  bucket_id = 'campaign-images'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "campaign image owner update" on storage.objects;
create policy "campaign image owner update" on storage.objects
for update to authenticated using (
  bucket_id = 'campaign-images'
  and split_part(name, '/', 1) = auth.uid()::text
) with check (
  bucket_id = 'campaign-images'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "campaign image owner delete" on storage.objects;
create policy "campaign image owner delete" on storage.objects
for delete to authenticated using (
  bucket_id = 'campaign-images'
  and split_part(name, '/', 1) = auth.uid()::text
);
