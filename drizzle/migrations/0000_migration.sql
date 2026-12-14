create type public.workshop_role as enum ('owner','editor');
create type public.site_template as enum ('essencial','profissional','premium');
create type public.workshop_status as enum ('draft','published');

create table public.workshops (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,48}[a-z0-9])$'),
  tagline text check (char_length(tagline) <= 160),
  description text check (char_length(description) <= 2000),
  phone text check (char_length(phone) <= 30),
  whatsapp text check (char_length(whatsapp) <= 30),
  email text check (char_length(email) <= 255),
  instagram text check (char_length(instagram) <= 120),
  facebook text check (char_length(facebook) <= 200),
  street text check (char_length(street) <= 200),
  neighborhood text check (char_length(neighborhood) <= 120),
  city text check (char_length(city) <= 120),
  state text check (char_length(state) <= 2),
  postal_code text check (char_length(postal_code) <= 12),
  hours jsonb not null default '[]'::jsonb,
  specialties text[] not null default '{}',
  differentials text[] not null default '{}',
  logo_url text,
  cover_url text,
  template public.site_template not null default 'essencial',
  status public.workshop_status not null default 'draft',
  onboarding_step int not null default 1,
  onboarding_done boolean not null default false,
  seo_title text check (char_length(seo_title) <= 70),
  seo_description text check (char_length(seo_description) <= 170),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workshop_members (
  workshop_id uuid not null references public.workshops(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.workshop_role not null default 'owner',
  created_at timestamptz not null default now(),
  primary key (workshop_id, user_id)
);
create index on public.workshop_members (user_id, workshop_id);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  description text check (char_length(description) <= 500),
  category text check (char_length(category) <= 60),
  price_note text check (char_length(price_note) <= 60),
  position int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.services (workshop_id, position);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id) on delete cascade,
  path text not null,
  url text not null,
  kind text not null check (kind in ('logo','cover','gallery')),
  size_bytes int not null check (size_bytes > 0 and size_bytes <= 5242880),
  mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp')),
  alt text check (char_length(alt) <= 160),
  created_at timestamptz not null default now()
);
create index on public.media_assets (workshop_id, created_at);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (char_length(phone) between 8 and 30),
  email text check (char_length(email) <= 255),
  message text not null check (char_length(message) between 2 and 1000),
  source text not null default 'site_form',
  consent boolean not null check (consent),
  status text not null default 'novo' check (status in ('novo','respondido','arquivado')),
  created_at timestamptz not null default now()
);
create index on public.leads (workshop_id, created_at desc);

create table public.analytics_events (
  id bigint generated always as identity primary key,
  workshop_id uuid not null references public.workshops(id) on delete cascade,
  type text not null check (type in ('visit','whatsapp_click','form_submit')),
  created_at timestamptz not null default now()
);
create index on public.analytics_events (workshop_id, created_at desc);

create or replace function public.user_workshop_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select workshop_id from public.workshop_members where user_id = auth.uid()
$$;
revoke execute on function public.user_workshop_ids() from public, anon;
grant execute on function public.user_workshop_ids() to authenticated, service_role;

create or replace function public.create_workshop(_name text, _slug text)
returns uuid language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if exists (select 1 from public.workshop_members where user_id = auth.uid()) then
    raise exception 'user already has a workshop';
  end if;
  insert into public.workshops (name, slug) values (trim(_name), lower(trim(_slug))) returning id into _id;
  insert into public.workshop_members (workshop_id, user_id, role) values (_id, auth.uid(), 'owner');
  return _id;
end $$;
revoke execute on function public.create_workshop(text, text) from public, anon;
grant execute on function public.create_workshop(text, text) to authenticated;

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;
create trigger workshops_touch before update on public.workshops for each row execute function public.touch_updated_at();

-- prevent changing slug/status columns protection: members may update; status set via app
alter table public.workshops enable row level security;
alter table public.workshop_members enable row level security;
alter table public.services enable row level security;
alter table public.media_assets enable row level security;
alter table public.leads enable row level security;
alter table public.analytics_events enable row level security;

create policy "public read published" on public.workshops for select to anon using (status = 'published');
create policy "members or published read" on public.workshops for select to authenticated
  using (status = 'published' or id in (select public.user_workshop_ids()));
create policy "members update" on public.workshops for update to authenticated
  using (id in (select public.user_workshop_ids())) with check (id in (select public.user_workshop_ids()));
create policy "owners delete" on public.workshops for delete to authenticated
  using (id in (select workshop_id from public.workshop_members where user_id = (select auth.uid()) and role = 'owner'));

create policy "own memberships" on public.workshop_members for select to authenticated using (user_id = (select auth.uid()));

create policy "public read services" on public.services for select to anon
  using (active and workshop_id in (select id from public.workshops where status = 'published'));
create policy "members read services" on public.services for select to authenticated
  using (workshop_id in (select public.user_workshop_ids()) or (active and workshop_id in (select id from public.workshops where status = 'published')));
create policy "members insert services" on public.services for insert to authenticated with check (workshop_id in (select public.user_workshop_ids()));
create policy "members update services" on public.services for update to authenticated using (workshop_id in (select public.user_workshop_ids())) with check (workshop_id in (select public.user_workshop_ids()));
create policy "members delete services" on public.services for delete to authenticated using (workshop_id in (select public.user_workshop_ids()));

create policy "public read media" on public.media_assets for select to anon
  using (workshop_id in (select id from public.workshops where status = 'published'));
create policy "members read media" on public.media_assets for select to authenticated
  using (workshop_id in (select public.user_workshop_ids()) or workshop_id in (select id from public.workshops where status = 'published'));
create policy "members insert media" on public.media_assets for insert to authenticated with check (workshop_id in (select public.user_workshop_ids()));
create policy "members delete media" on public.media_assets for delete to authenticated using (workshop_id in (select public.user_workshop_ids()));

create policy "anyone submits lead to published" on public.leads for insert to anon, authenticated
  with check (workshop_id in (select id from public.workshops where status = 'published') and status = 'novo' and source = 'site_form');
create policy "members read leads" on public.leads for select to authenticated using (workshop_id in (select public.user_workshop_ids()));
create policy "members update leads" on public.leads for update to authenticated using (workshop_id in (select public.user_workshop_ids())) with check (workshop_id in (select public.user_workshop_ids()));
create policy "members delete leads" on public.leads for delete to authenticated using (workshop_id in (select public.user_workshop_ids()));

create policy "anyone logs event on published" on public.analytics_events for insert to anon, authenticated
  with check (workshop_id in (select id from public.workshops where status = 'published'));
create policy "members read events" on public.analytics_events for select to authenticated using (workshop_id in (select public.user_workshop_ids()));

grant select on public.workshops, public.services, public.media_assets to anon;
grant insert on public.leads, public.analytics_events to anon;

-- storage policies for bucket workshop-media, folder = workshop id
create policy "members upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'workshop-media' and (storage.foldername(name))[1] in (select public.user_workshop_ids()::text));
create policy "members delete media files" on storage.objects for delete to authenticated
  using (bucket_id = 'workshop-media' and (storage.foldername(name))[1] in (select public.user_workshop_ids()::text));