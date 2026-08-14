-- ============================================================================
-- Website Kelurahan Taroada Maros — Supabase schema
-- Run this whole file once in: Supabase Dashboard > SQL Editor > New query
--
-- Design:
--  - NOT using Supabase Auth. Admin session = a custom JWT minted by a
--    Postgres function (login_admin) and verified by another function
--    (is_valid_admin_token) on every write. The client only ever uses the
--    anon key; the service_role key is never used by the app.
--  - The client sends its session token back on every request via a plain
--    HTTP header `x-admin-token`. RLS policies read that header with
--    current_setting('request.headers', true) and call
--    is_valid_admin_token() to decide whether to allow the write.
--  - Public content tables are readable by anyone (it's a public gov
--    profile site) but only writable by a verified admin token.
--  - Citizen-submitted tables (letter_requests, complaints, guestbook) can
--    be inserted by anyone, but only guestbook is publicly readable — the
--    others are admin-only reads, with narrow RPCs for citizens to check
--    their own status.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0. EXTENSIONS
-- ----------------------------------------------------------------------------
create extension if not exists pgcrypto with schema extensions;
create extension if not exists pgjwt with schema extensions;

-- ----------------------------------------------------------------------------
-- 1. ADMIN AUTH (custom table + JWT, no Supabase Auth, no service_role)
-- ----------------------------------------------------------------------------

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
-- Intentionally NO policies here: admin_users is never readable/writable via
-- the REST API directly, only through the SECURITY DEFINER functions below.

-- NOTE: change this secret if you want (must match in BOTH functions below),
-- then everyone currently logged in will need to log in again.
-- This is a private application-level secret, unrelated to your Supabase
-- project's own JWT secret / anon / service_role keys.
-- Generated with: openssl rand -hex 32
--   f74d158330862129c00a4fe1bc8ad65185305f99aceb10f5e7db0780cf6b1965

create or replace function public.login_admin(p_username text, p_password text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_secret text := 'f74d158330862129c00a4fe1bc8ad65185305f99aceb10f5e7db0780cf6b1965';
  v_admin record;
  v_token text;
begin
  select id, username, password_hash into v_admin
  from public.admin_users
  where username = p_username;

  if not found then
    -- constant-time-ish: still do a dummy crypt so timing doesn't reveal
    -- whether the username exists
    perform extensions.crypt(p_password, '$2a$06$abcdefghijklmnopqrstuv');
    return null;
  end if;

  if v_admin.password_hash <> extensions.crypt(p_password, v_admin.password_hash) then
    return null;
  end if;

  v_token := extensions.sign(
    json_build_object(
      'sub', v_admin.id,
      'username', v_admin.username,
      'role', 'admin',
      'iat', extract(epoch from now())::bigint,
      'exp', extract(epoch from now())::bigint + 60 * 60 * 8 -- 8 hour session
    ),
    v_secret
  );

  return v_token;
end;
$$;

comment on function public.login_admin(text, text) is
  'Checks username/password against admin_users and returns a signed JWT session token, or NULL if invalid.';

grant execute on function public.login_admin(text, text) to anon;

create or replace function public.is_valid_admin_token(p_token text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_secret text := 'f74d158330862129c00a4fe1bc8ad65185305f99aceb10f5e7db0780cf6b1965';
  v_valid boolean;
  v_payload json;
begin
  if p_token is null or length(p_token) = 0 then
    return false;
  end if;

  select valid, payload into v_valid, v_payload
  from extensions.verify(p_token, v_secret);

  if not coalesce(v_valid, false) then
    return false;
  end if;

  if (v_payload ->> 'role') is distinct from 'admin' then
    return false;
  end if;

  if (v_payload ->> 'exp')::bigint < extract(epoch from now())::bigint then
    return false;
  end if;

  return true;
exception when others then
  return false;
end;
$$;

comment on function public.is_valid_admin_token(text) is
  'Verifies a session token minted by login_admin(). Used inside RLS policies via the x-admin-token request header.';

grant execute on function public.is_valid_admin_token(text) to anon, authenticated;

-- Shorthand used by every RLS policy below.
create or replace function public.current_admin_ok()
returns boolean
language sql
stable
as $$
  select public.is_valid_admin_token(
    (current_setting('request.headers', true)::json ->> 'x-admin-token')
  );
$$;

grant execute on function public.current_admin_ok() to anon, authenticated;

-- Seed the admin account (change the password later with a fresh
-- extensions.crypt() call if you want).
insert into public.admin_users (username, password_hash)
values ('admintaroada', extensions.crypt('Taroada2026', extensions.gen_salt('bf')))
on conflict (username) do nothing;

-- ----------------------------------------------------------------------------
-- 2. PUBLIC CONTENT TABLES (public read, admin-only write)
-- ----------------------------------------------------------------------------

create table if not exists public.news (
  id text primary key,
  title text not null,
  content text not null,
  date text not null,
  category text not null,
  image text,
  views integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id text primary key,
  title text not null,
  date text not null,
  image text,
  description text,
  category text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.umkm (
  id text primary key,
  name text not null,
  owner text not null,
  category text not null,
  description text,
  contact text,
  image text,
  address text,
  created_at timestamptz not null default now()
);

create table if not exists public.budget_projects (
  id text primary key,
  name text not null,
  category text not null,
  budget bigint not null default 0,
  realization bigint not null default 0,
  year integer not null,
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.infografis (
  id text primary key,
  title text not null,
  image text,
  filename text,
  updated_at timestamptz not null default now()
);

create table if not exists public.publications (
  id text primary key,
  title text not null,
  category text,
  size text,
  date text,
  formatted_date text,
  downloads integer not null default 0,
  cover text,
  pdf_url text,
  filename text,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.ppid_documents (
  id text primary key,
  title text not null,
  category text,
  category_label text,
  description text,
  date text,
  downloads integer not null default 0,
  file_size text,
  file_type text,
  pdf_url text,
  filename text,
  created_at timestamptz not null default now()
);

create table if not exists public.service_contacts (
  id text primary key,
  title text not null,
  phone text not null,
  description text,
  category text,
  created_at timestamptz not null default now()
);

create table if not exists public.stats_datasets (
  key text primary key, -- e.g. 'umur', 'pendidikan', 'pekerjaan', 'infra_pendidikan', 'infra_kesehatan'
  title text not null,
  headers jsonb not null default '[]'::jsonb,
  rows jsonb not null default '[]'::jsonb,
  totals jsonb not null default '[]'::jsonb,
  chart_data jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Singleton row (Wilayah / Sejarah & Lontara / Visi & Misi editable text)
create table if not exists public.profile_content (
  id boolean primary key default true check (id),
  wilayah jsonb not null default '{}'::jsonb,
  sejarah jsonb not null default '{}'::jsonb,
  visimisi jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Small free-form key/value store (currently just the public WhatsApp number)
create table if not exists public.site_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

alter table public.news enable row level security;
alter table public.gallery enable row level security;
alter table public.umkm enable row level security;
alter table public.budget_projects enable row level security;
alter table public.infografis enable row level security;
alter table public.publications enable row level security;
alter table public.ppid_documents enable row level security;
alter table public.service_contacts enable row level security;
alter table public.stats_datasets enable row level security;
alter table public.profile_content enable row level security;
alter table public.site_settings enable row level security;

-- Public read + admin-only write, identical shape for every table above.
do $$
declare
  t text;
begin
  foreach t in array array[
    'news', 'gallery', 'umkm', 'budget_projects', 'infografis',
    'publications', 'ppid_documents', 'service_contacts', 'stats_datasets',
    'profile_content', 'site_settings'
  ]
  loop
    execute format('drop policy if exists "%1$s_public_read" on public.%1$s', t);
    execute format('create policy "%1$s_public_read" on public.%1$s for select to anon, authenticated using (true)', t);

    execute format('drop policy if exists "%1$s_admin_insert" on public.%1$s', t);
    execute format('create policy "%1$s_admin_insert" on public.%1$s for insert to anon, authenticated with check (public.current_admin_ok())', t);

    execute format('drop policy if exists "%1$s_admin_update" on public.%1$s', t);
    execute format('create policy "%1$s_admin_update" on public.%1$s for update to anon, authenticated using (public.current_admin_ok()) with check (public.current_admin_ok())', t);

    execute format('drop policy if exists "%1$s_admin_delete" on public.%1$s', t);
    execute format('create policy "%1$s_admin_delete" on public.%1$s for delete to anon, authenticated using (public.current_admin_ok())', t);
  end loop;
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. CITIZEN-SUBMITTED TABLES
-- ----------------------------------------------------------------------------

-- Layanan Surat (letter/document requests). Every letter type (SKTM, surat
-- domisili, surat kematian, pengantar nikah, ...) has a different set of
-- optional fields, so the type-specific fields are kept together as jsonb
-- in `data`, with a few columns pulled out for lookups/RLS/admin filtering.
create table if not exists public.letter_requests (
  id text primary key,
  tracking_code text not null unique,
  type text not null,
  applicant_name text not null,
  applicant_nik text not null,
  status text not null default 'Pending',
  data jsonb not null default '{}'::jsonb, -- full LetterRequest payload
  created_at timestamptz not null default now()
);

create index if not exists letter_requests_nik_idx on public.letter_requests (applicant_nik);

alter table public.letter_requests enable row level security;

drop policy if exists "letter_requests_public_insert" on public.letter_requests;
create policy "letter_requests_public_insert"
on public.letter_requests for insert
to anon, authenticated
with check (true);

drop policy if exists "letter_requests_admin_read" on public.letter_requests;
create policy "letter_requests_admin_read"
on public.letter_requests for select
to anon, authenticated
using (public.current_admin_ok());

drop policy if exists "letter_requests_admin_update" on public.letter_requests;
create policy "letter_requests_admin_update"
on public.letter_requests for update
to anon, authenticated
using (public.current_admin_ok())
with check (public.current_admin_ok());

drop policy if exists "letter_requests_admin_delete" on public.letter_requests;
create policy "letter_requests_admin_delete"
on public.letter_requests for delete
to anon, authenticated
using (public.current_admin_ok());

-- Citizens never get direct SELECT on letter_requests (it would leak every
-- applicant's NIK/phone/address to anyone). Instead they look up their own
-- request through this narrow RPC, by tracking code OR NIK.
create or replace function public.get_letter_request_status(p_query text)
returns setof public.letter_requests
language sql
stable
security definer
set search_path = public
as $$
  select *
  from public.letter_requests
  where lower(tracking_code) = lower(trim(p_query))
     or applicant_nik = trim(p_query)
  order by created_at desc;
$$;

grant execute on function public.get_letter_request_status(text) to anon, authenticated;

-- Pengaduan (public complaints). No public listing in the app today (only
-- an admin search + admin management list), so reads stay admin-only.
create table if not exists public.complaints (
  id text primary key,
  tracking_code text,
  full_name text not null,
  email text,
  phone text,
  address text,
  title text not null,
  description text not null,
  category text,
  attachment_name text,
  attachment_url text,
  status text not null default 'Pending',
  admin_note text,
  created_at timestamptz not null default now()
);

alter table public.complaints enable row level security;

drop policy if exists "complaints_public_insert" on public.complaints;
create policy "complaints_public_insert"
on public.complaints for insert
to anon, authenticated
with check (true);

drop policy if exists "complaints_admin_read" on public.complaints;
create policy "complaints_admin_read"
on public.complaints for select
to anon, authenticated
using (public.current_admin_ok());

drop policy if exists "complaints_admin_update" on public.complaints;
create policy "complaints_admin_update"
on public.complaints for update
to anon, authenticated
using (public.current_admin_ok())
with check (public.current_admin_ok());

drop policy if exists "complaints_admin_delete" on public.complaints;
create policy "complaints_admin_delete"
on public.complaints for delete
to anon, authenticated
using (public.current_admin_ok());

-- Buku Tamu (guestbook). This one IS shown publicly in full on the page
-- today, so it stays publicly readable.
create table if not exists public.guestbook (
  id text primary key,
  nama text,
  asal text,
  hp text,
  keperluan text,
  tanggal text,
  created_at timestamptz not null default now()
);

alter table public.guestbook enable row level security;

drop policy if exists "guestbook_public_read" on public.guestbook;
create policy "guestbook_public_read"
on public.guestbook for select
to anon, authenticated
using (true);

drop policy if exists "guestbook_public_insert" on public.guestbook;
create policy "guestbook_public_insert"
on public.guestbook for insert
to anon, authenticated
with check (true);

drop policy if exists "guestbook_admin_delete" on public.guestbook;
create policy "guestbook_admin_delete"
on public.guestbook for delete
to anon, authenticated
using (public.current_admin_ok());

-- ----------------------------------------------------------------------------
-- 4. STORAGE (images + documents)
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'taroada-public', 'taroada-public', true, 5242880,
  array['image/png','image/jpeg','image/webp','image/gif','application/pdf']
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'taroada-attachments', 'taroada-attachments', false, 5242880,
  array['image/png','image/jpeg','image/webp','application/pdf']
)
on conflict (id) do nothing;

drop policy if exists "taroada_public_read" on storage.objects;
create policy "taroada_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'taroada-public');

drop policy if exists "taroada_public_admin_insert" on storage.objects;
create policy "taroada_public_admin_insert"
on storage.objects for insert
to anon, authenticated
with check (bucket_id = 'taroada-public' and public.current_admin_ok());

drop policy if exists "taroada_public_admin_update" on storage.objects;
create policy "taroada_public_admin_update"
on storage.objects for update
to anon, authenticated
using (bucket_id = 'taroada-public' and public.current_admin_ok())
with check (bucket_id = 'taroada-public' and public.current_admin_ok());

drop policy if exists "taroada_public_admin_delete" on storage.objects;
create policy "taroada_public_admin_delete"
on storage.objects for delete
to anon, authenticated
using (bucket_id = 'taroada-public' and public.current_admin_ok());

-- Attachments bucket: anyone can upload (citizens attaching evidence to a
-- complaint), only a verified admin can list/download/delete.
drop policy if exists "taroada_attachments_public_insert" on storage.objects;
create policy "taroada_attachments_public_insert"
on storage.objects for insert
to anon, authenticated
with check (bucket_id = 'taroada-attachments');

drop policy if exists "taroada_attachments_admin_read" on storage.objects;
create policy "taroada_attachments_admin_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'taroada-attachments' and public.current_admin_ok());

drop policy if exists "taroada_attachments_admin_delete" on storage.objects;
create policy "taroada_attachments_admin_delete"
on storage.objects for delete
to anon, authenticated
using (bucket_id = 'taroada-attachments' and public.current_admin_ok());

-- ============================================================================
-- Done. Sanity checks you can run after this script:
--   select public.login_admin('admintaroada', 'Taroada2026');   -- should return a long token string
--   select public.login_admin('admintaroada', 'salah');         -- should return null
-- ============================================================================
