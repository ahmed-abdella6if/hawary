-- =====================================================================
--  AL HAWARY — Database schema (Supabase / Postgres 15+)
--  Run once in the Supabase SQL editor (or `supabase db push`), then run seed.sql.
--  Safe to re-run: objects are created with IF NOT EXISTS / OR REPLACE where possible.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
do $$ begin
  create type public.admin_role as enum ('owner', 'admin', 'editor');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lead_status as enum ('new', 'contacted', 'in_progress', 'completed', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lead_type as enum ('general', 'quote', 'product', 'maintenance');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Admin users & roles
--   owner  : everything, incl. managing other admins
--   admin  : everything except managing admins
--   editor : content + leads (cannot delete leads or media)
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  role        public.admin_role not null default 'editor',
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function public.current_admin_role()
returns public.admin_role
language sql stable security definer set search_path = public as $$
  select role from public.admin_users where id = auth.uid() and is_active
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where id = auth.uid() and is_active)
$$;

create or replace function public.has_admin_role(min_role public.admin_role)
returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select case role when 'owner' then 3 when 'admin' then 2 else 1 end
       from public.admin_users where id = auth.uid() and is_active)
    >= case min_role when 'owner' then 3 when 'admin' then 2 else 1 end,
    false)
$$;

revoke all on function public.current_admin_role() from public;
revoke all on function public.is_admin() from public;
revoke all on function public.has_admin_role(public.admin_role) from public;
grant execute on function public.current_admin_role() to authenticated;
grant execute on function public.is_admin() to authenticated, anon;
grant execute on function public.has_admin_role(public.admin_role) to authenticated, anon;

drop trigger if exists trg_admin_users_updated on public.admin_users;
create trigger trg_admin_users_updated before update on public.admin_users
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Catalogue: categories, brands, products
-- ---------------------------------------------------------------------
create table if not exists public.product_categories (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar         text not null,
  name_en         text not null,
  description_ar  text,
  description_en  text,
  image_url       text,
  icon            text,
  sort_order      int not null default 0,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.brands (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name                text not null,
  logo_url            text,
  tagline_ar          text,
  tagline_en          text,
  description_ar      text,
  description_en      text,
  distributor_info_ar text,
  distributor_info_en text,
  country             text,
  website_url         text,
  cover_image_url     text,
  images              text[] not null default '{}',
  category_ids        uuid[] not null default '{}',   -- product categories this brand belongs to
  is_authorized       boolean not null default false,  -- authorized distributor (else: spare parts only)
  sort_order          int not null default 0,
  is_published        boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar           text not null,
  name_en           text not null,
  brand_id          uuid references public.brands (id) on delete set null,
  category_id       uuid references public.product_categories (id) on delete set null,
  summary_ar        text,
  summary_en        text,
  description_ar    text,
  description_en    text,
  applications_ar   text,          -- one application per line
  applications_en   text,
  specs             jsonb not null default '[]'::jsonb,   -- [{label_ar,label_en,value}]
  models            jsonb not null default '[]'::jsonb,   -- [{name, details}]
  images            text[] not null default '{}',
  datasheet_url     text,
  is_featured       boolean not null default false,
  is_published      boolean not null default false,
  sort_order        int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint products_specs_is_array  check (jsonb_typeof(specs)  = 'array'),
  constraint products_models_is_array check (jsonb_typeof(models) = 'array')
);
create index if not exists products_brand_idx    on public.products (brand_id);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_pub_idx      on public.products (is_published, sort_order);
create index if not exists products_featured_idx on public.products (is_featured) where is_featured;

-- ---------------------------------------------------------------------
-- Services
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_ar        text not null,
  title_en        text not null,
  summary_ar      text,
  summary_en      text,
  details_ar      text,            -- one point per line
  details_en      text,
  image_url       text,
  icon            text,
  cta_label_ar    text,
  cta_label_en    text,
  cta_href        text,
  is_featured     boolean not null default true,
  is_published    boolean not null default true,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Projects
-- ---------------------------------------------------------------------
create table if not exists public.project_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar     text not null,
  name_en     text not null,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.projects (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_ar          text not null,
  title_en          text not null,
  category_id       uuid references public.project_categories (id) on delete set null,
  location_ar       text,
  location_en       text,
  client_name       text,
  show_client       boolean not null default false,   -- publish client name only with permission
  year              int check (year between 1989 and 2100),
  description_ar    text,
  description_en    text,
  equipment_ar      text,      -- one item per line
  equipment_en      text,
  services_ar       text,      -- one item per line
  services_en       text,
  cover_image_url   text,
  images            text[] not null default '{}',
  is_featured       boolean not null default false,
  is_published      boolean not null default false,
  sort_order        int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists projects_category_idx on public.projects (category_id);
create index if not exists projects_pub_idx      on public.projects (is_published, sort_order);

-- ---------------------------------------------------------------------
-- Website content (page sections, editable from the dashboard)
--   key   : e.g. 'home.hero', 'about.history', 'maintenance.services'
--   data  : jsonb object matching the section schema in src/lib/content-schema.ts
-- ---------------------------------------------------------------------
create table if not exists public.site_content (
  key         text primary key check (key ~ '^[a-z]+\.[a-z_]+$'),
  page        text not null,
  data        jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  is_visible  boolean not null default true,
  sort_order  int not null default 0,
  updated_by  uuid references auth.users (id) on delete set null,
  updated_at  timestamptz not null default now()
);
create index if not exists site_content_page_idx on public.site_content (page, sort_order);

-- ---------------------------------------------------------------------
-- Contact information (single row, id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.contact_info (
  id                        int primary key default 1 check (id = 1),
  phones                    text[] not null default '{}',
  whatsapp                  text,
  email                     text,
  address_ar                text,
  address_en                text,
  maintenance_address_ar    text,
  maintenance_address_en    text,
  map_url                   text,   -- Google Maps share link
  map_embed_url             text,   -- Google Maps embed (iframe src)
  maintenance_map_url       text,
  working_hours_ar          text,
  working_hours_en          text,
  facebook_url              text,
  instagram_url             text,
  linkedin_url              text,
  youtube_url               text,
  tiktok_url                text,
  notify_email              text,   -- receives new-lead emails (optional)
  updated_at                timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Media library
-- ---------------------------------------------------------------------
create table if not exists public.media (
  id           uuid primary key default gen_random_uuid(),
  bucket       text not null default 'media',
  path         text not null unique,
  url          text not null,
  file_name    text not null,
  mime_type    text not null check (mime_type in ('image/jpeg','image/png','image/webp','image/avif','image/svg+xml','image/gif')),
  size_bytes   bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  width        int,
  height       int,
  alt_ar       text,
  alt_en       text,
  folder       text not null default 'general' check (folder ~ '^[a-z0-9-]{1,40}$'),
  version      int not null default 1,
  uploaded_by  uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists media_folder_idx on public.media (folder, created_at desc);

-- ---------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------
create sequence if not exists public.lead_ref_seq start 1001;

create table if not exists public.leads (
  id                  uuid primary key default gen_random_uuid(),
  ref                 int not null unique default nextval('public.lead_ref_seq'),
  type                public.lead_type not null,
  status              public.lead_status not null default 'new',
  full_name           text not null check (char_length(full_name) between 2 and 120),
  company_name        text check (char_length(company_name) <= 160),
  phone               text not null check (phone ~ '^\+?[0-9 ()-]{7,20}$'),
  email               text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject             text check (char_length(subject) <= 200),
  message             text check (char_length(message) <= 5000),
  product_id          uuid references public.products (id) on delete set null,
  product_name        text check (char_length(product_name) <= 200),
  product_category    text check (char_length(product_category) <= 120),
  product_model       text check (char_length(product_model) <= 120),
  equipment_type      text check (char_length(equipment_type) <= 120),
  quantity            text check (char_length(quantity) <= 60),
  location            text check (char_length(location) <= 200),
  problem_description text check (char_length(problem_description) <= 5000),
  attachments         jsonb not null default '[]'::jsonb check (jsonb_typeof(attachments) = 'array'),
  locale              text not null default 'ar' check (locale in ('ar','en')),
  source_page         text check (char_length(source_page) <= 300),
  client_key          uuid not null unique,              -- idempotency key: blocks duplicate submissions
  ip_hash             text,
  user_agent          text,
  is_read             boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_status_idx  on public.leads (status);
create index if not exists leads_type_idx    on public.leads (type);
create index if not exists leads_phone_idx   on public.leads (phone);
create index if not exists leads_unread_idx  on public.leads (is_read) where not is_read;
create index if not exists leads_ip_idx      on public.leads (ip_hash, created_at desc);

create table if not exists public.lead_notes (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 4000),
  author_id   uuid references auth.users (id) on delete set null default auth.uid(),
  author_name text,
  created_at  timestamptz not null default now()
);
create index if not exists lead_notes_lead_idx on public.lead_notes (lead_id, created_at desc);

create table if not exists public.lead_status_history (
  id           uuid primary key default gen_random_uuid(),
  lead_id      uuid not null references public.leads (id) on delete cascade,
  from_status  public.lead_status,
  to_status    public.lead_status not null,
  changed_by   uuid references auth.users (id) on delete set null,
  changed_by_name text,
  created_at   timestamptz not null default now()
);
create index if not exists lead_history_lead_idx on public.lead_status_history (lead_id, created_at desc);

-- Record every status change (and the initial status) automatically.
create or replace function public.log_lead_status()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  actor_name text;
begin
  select coalesce(full_name, email) into actor_name from public.admin_users where id = auth.uid();
  if tg_op = 'INSERT' then
    insert into public.lead_status_history (lead_id, from_status, to_status, changed_by, changed_by_name)
    values (new.id, null, new.status, null, null);
  elsif new.status is distinct from old.status then
    insert into public.lead_status_history (lead_id, from_status, to_status, changed_by, changed_by_name)
    values (new.id, old.status, new.status, auth.uid(), actor_name);
  end if;
  return new;
end $$;

drop trigger if exists trg_leads_status on public.leads;
create trigger trg_leads_status after insert or update of status on public.leads
  for each row execute function public.log_lead_status();
revoke execute on function public.log_lead_status() from public, anon, authenticated;

-- Fill note author name from admin profile.
create or replace function public.fill_note_author()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.author_id := auth.uid();
  select coalesce(full_name, email) into new.author_name from public.admin_users where id = auth.uid();
  return new;
end $$;

drop trigger if exists trg_lead_notes_author on public.lead_notes;
create trigger trg_lead_notes_author before insert on public.lead_notes
  for each row execute function public.fill_note_author();
revoke execute on function public.fill_note_author() from public, anon, authenticated;

-- Admins may only change workflow columns of a lead, never what the customer submitted.
create or replace function public.guard_lead_update()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.role() = 'service_role' then return new; end if;
  if (new.type, new.full_name, new.company_name, new.phone, new.email, new.subject, new.message,
      new.product_id, new.product_name, new.product_category, new.product_model, new.equipment_type,
      new.quantity, new.location, new.problem_description, new.attachments, new.client_key, new.created_at)
     is distinct from
     (old.type, old.full_name, old.company_name, old.phone, old.email, old.subject, old.message,
      old.product_id, old.product_name, old.product_category, old.product_model, old.equipment_type,
      old.quantity, old.location, old.problem_description, old.attachments, old.client_key, old.created_at)
  then
    raise exception 'Only status and read-state of a lead can be changed';
  end if;
  return new;
end $$;

drop trigger if exists trg_leads_guard on public.leads;
create trigger trg_leads_guard before update on public.leads
  for each row execute function public.guard_lead_update();

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['product_categories','brands','products','services','project_categories',
                           'projects','media','leads','contact_info'] loop
    execute format('drop trigger if exists trg_%1$s_updated on public.%1$s', t);
    execute format('create trigger trg_%1$s_updated before update on public.%1$s
                    for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

drop trigger if exists trg_site_content_updated on public.site_content;
create or replace function public.touch_site_content()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  new.updated_by = auth.uid();
  return new;
end $$;
create trigger trg_site_content_updated before insert or update on public.site_content
  for each row execute function public.touch_site_content();

-- ---------------------------------------------------------------------
-- Dashboard statistics (one round-trip)
-- ---------------------------------------------------------------------
create or replace function public.dashboard_stats(days int default 30)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;
  select jsonb_build_object(
    'total',        (select count(*) from leads),
    'unread',       (select count(*) from leads where not is_read),
    'by_status',    (select coalesce(jsonb_object_agg(status, c), '{}') from (select status, count(*) c from leads group by status) s),
    'by_type',      (select coalesce(jsonb_object_agg(type, c), '{}')   from (select type,   count(*) c from leads group by type) s),
    'products',     (select count(*) from products),
    'products_published', (select count(*) from products where is_published),
    'projects',     (select count(*) from projects),
    'projects_published', (select count(*) from projects where is_published),
    'per_day',      (select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'count', coalesce(c, 0)) order by d), '[]')
                       from generate_series((now() at time zone 'Africa/Cairo')::date - (days - 1),
                                            (now() at time zone 'Africa/Cairo')::date, interval '1 day') d
                       left join (select (created_at at time zone 'Africa/Cairo')::date as lead_day, count(*) as c
                                    from leads group by 1) l on l.lead_day = d::date)
  ) into result;
  return result;
end $$;
revoke all on function public.dashboard_stats(int) from public;
grant execute on function public.dashboard_stats(int) to authenticated;

-- Is a media URL referenced anywhere on the site?
create or replace function public.media_in_use(p_url text)
returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() and (
       exists (select 1 from products   where p_url = any(images) or datasheet_url = p_url)
    or exists (select 1 from brands     where logo_url = p_url or cover_image_url = p_url or p_url = any(images))
    or exists (select 1 from services   where image_url = p_url)
    or exists (select 1 from projects   where cover_image_url = p_url or p_url = any(images))
    or exists (select 1 from product_categories where image_url = p_url)
    or exists (select 1 from site_content where position(p_url in data::text) > 0)
  )
$$;
revoke all on function public.media_in_use(text) from public;
grant execute on function public.media_in_use(text) to authenticated;

-- =====================================================================
--  Row Level Security
-- =====================================================================
alter table public.admin_users          enable row level security;
alter table public.product_categories   enable row level security;
alter table public.brands               enable row level security;
alter table public.products             enable row level security;
alter table public.services             enable row level security;
alter table public.project_categories   enable row level security;
alter table public.projects             enable row level security;
alter table public.site_content         enable row level security;
alter table public.contact_info         enable row level security;
alter table public.media                enable row level security;
alter table public.leads                enable row level security;
alter table public.lead_notes           enable row level security;
alter table public.lead_status_history  enable row level security;

-- drop old policies so the script can be re-run
do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- admin_users: admins see the team; only owners manage it; users can read themselves
create policy admin_users_select on public.admin_users for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy admin_users_owner_write on public.admin_users for all to authenticated
  using (public.has_admin_role('owner')) with check (public.has_admin_role('owner'));

-- Public content tables: anyone reads published rows, admins read & write everything
create policy categories_public_read on public.product_categories for select to anon, authenticated
  using (is_published or public.is_admin());
create policy categories_admin_write on public.product_categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy brands_public_read on public.brands for select to anon, authenticated
  using (is_published or public.is_admin());
create policy brands_admin_write on public.brands for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy products_public_read on public.products for select to anon, authenticated
  using (is_published or public.is_admin());
create policy products_admin_write on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy services_public_read on public.services for select to anon, authenticated
  using (is_published or public.is_admin());
create policy services_admin_write on public.services for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy project_categories_public_read on public.project_categories for select to anon, authenticated
  using (true);
create policy project_categories_admin_write on public.project_categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy projects_public_read on public.projects for select to anon, authenticated
  using (is_published or public.is_admin());
create policy projects_admin_write on public.projects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy site_content_public_read on public.site_content for select to anon, authenticated
  using (is_visible or public.is_admin());
create policy site_content_admin_write on public.site_content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- contact_info: public read of everything except notify_email is handled by a view below
create policy contact_admin_read on public.contact_info for select to authenticated
  using (public.is_admin());
create policy contact_admin_write on public.contact_info for update to authenticated
  using (public.has_admin_role('admin')) with check (public.has_admin_role('admin'));

create policy media_public_read on public.media for select to anon, authenticated using (true);
create policy media_admin_insert on public.media for insert to authenticated with check (public.is_admin());
create policy media_admin_update on public.media for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy media_admin_delete on public.media for delete to authenticated
  using (public.has_admin_role('admin'));

-- Leads: NO public access at all. Public submissions are inserted by the server
-- (Next.js route handler using the service-role key after validation).
create policy leads_admin_read on public.leads for select to authenticated using (public.is_admin());
create policy leads_admin_update on public.leads for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy leads_admin_delete on public.leads for delete to authenticated
  using (public.has_admin_role('admin'));

create policy lead_notes_admin_read on public.lead_notes for select to authenticated using (public.is_admin());
create policy lead_notes_admin_insert on public.lead_notes for insert to authenticated with check (public.is_admin());
create policy lead_notes_author_delete on public.lead_notes for delete to authenticated
  using (author_id = auth.uid() or public.has_admin_role('admin'));

create policy lead_history_admin_read on public.lead_status_history for select to authenticated
  using (public.is_admin());

-- Visitors may read contact details, but only the public columns (column-level grant below
-- hides notify_email from the anon role).
create policy contact_public_read on public.contact_info for select to anon using (true);
drop view if exists public.public_contact_info;

-- Table privileges (RLS still applies on top)
grant usage on schema public to anon, authenticated;
grant select on public.product_categories, public.brands, public.products, public.services,
                public.project_categories, public.projects, public.site_content, public.media
  to anon, authenticated;
grant insert, update, delete on public.product_categories, public.brands, public.products, public.services,
                public.project_categories, public.projects, public.site_content, public.media
  to authenticated;
grant select, update on public.contact_info to authenticated;
grant select, update, delete on public.leads to authenticated;
grant select, insert, delete on public.lead_notes to authenticated;
grant select on public.lead_status_history to authenticated;
grant select, insert, update, delete on public.admin_users to authenticated;
revoke all on public.leads from anon;
revoke all on public.lead_notes from anon;
revoke all on public.lead_status_history from anon;
revoke all on public.contact_info from anon;
grant select (id, phones, whatsapp, email, address_ar, address_en, maintenance_address_ar, maintenance_address_en,
              map_url, map_embed_url, maintenance_map_url, working_hours_ar, working_hours_en,
              facebook_url, instagram_url, linkedin_url, youtube_url, tiktok_url, updated_at)
  on public.contact_info to anon;
revoke all on public.admin_users from anon;

-- =====================================================================
--  Storage buckets & policies
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 10485760,
     array['image/jpeg','image/png','image/webp','image/avif','image/svg+xml','image/gif']),
  ('lead-attachments', 'lead-attachments', false, 52428800,
     array['image/jpeg','image/png','image/webp','image/heic','image/heif',
           'video/mp4','video/quicktime','video/webm','video/3gpp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media_public_read"   on storage.objects;
drop policy if exists "media_admin_insert"  on storage.objects;
drop policy if exists "media_admin_update"  on storage.objects;
drop policy if exists "media_admin_delete"  on storage.objects;
drop policy if exists "lead_files_admin_read" on storage.objects;
drop policy if exists "lead_files_admin_delete" on storage.objects;

create policy "media_public_read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');
create policy "media_admin_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy "media_admin_update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());
create policy "media_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.has_admin_role('admin'));

-- Lead attachments: uploaded only through server-issued signed upload URLs; readable only by admins.
create policy "lead_files_admin_read" on storage.objects for select to authenticated
  using (bucket_id = 'lead-attachments' and public.is_admin());
create policy "lead_files_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'lead-attachments' and public.has_admin_role('admin'));
