-- =============================================================================
-- Godsfavour Innocent Portfolio & CMS — Initial PostgreSQL Schema & RLS
-- Target: Supabase (PostgreSQL 15+)
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Administrator Authorization Table & Helper
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

drop policy if exists "Admins can view own admin record" on public.admin_users;
create policy "Admins can view own admin record"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Profiles
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id text primary key,
  full_name text not null,
  headline text not null default '',
  positioning_statement text not null default '',
  philosophy_statement text not null default '',
  biography text not null default '',
  location text not null default 'Nigeria',
  email text not null,
  phone text not null default '',
  profile_image text,
  cv_file text,
  website text not null default 'https://godsfavour.faiiya.com.ng',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "Public can read profile" on public.profiles;
create policy "Public can read profile"
  on public.profiles for select to anon, authenticated using (true);

drop policy if exists "Admins can manage profile" on public.profiles;
create policy "Admins can manage profile"
  on public.profiles for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 3. Social Links
-- -----------------------------------------------------------------------------
create table if not exists public.social_links (
  id text primary key,
  platform text not null,
  url text not null check (url ~ '^https?://'),
  display_order integer not null default 0,
  is_visible boolean not null default true
);

alter table public.social_links enable row level security;

drop policy if exists "Public can read visible social links" on public.social_links;
create policy "Public can read visible social links"
  on public.social_links for select to anon, authenticated
  using (is_visible = true or public.is_admin());

drop policy if exists "Admins can manage social links" on public.social_links;
create policy "Admins can manage social links"
  on public.social_links for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. Ventures
-- -----------------------------------------------------------------------------
create table if not exists public.ventures (
  id text primary key,
  name text not null,
  slug text not null unique,
  description text not null default '',
  industry text not null default '',
  my_role text not null default '',
  status text not null default '',
  website_url text check (website_url is null or website_url ~ '^https?://'),
  logo_url text,
  cover_image text,
  product_direction jsonb not null default '[]'::jsonb,
  founded_date date,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  verification_status text not null default 'needs_verification'
    check (verification_status in ('needs_verification', 'verified', 'published')),
  display_order integer not null default 0
);

create index if not exists idx_ventures_published_order on public.ventures (is_published, display_order);

alter table public.ventures enable row level security;

drop policy if exists "Public can read published ventures" on public.ventures;
create policy "Public can read published ventures"
  on public.ventures for select to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins can manage ventures" on public.ventures;
create policy "Admins can manage ventures"
  on public.ventures for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. Projects
-- -----------------------------------------------------------------------------
create table if not exists public.projects (
  id text primary key,
  title text not null,
  slug text not null unique,
  short_description text not null default '',
  full_description text not null default '',
  category text not null,
  status text not null,
  contribution_type text not null,
  role_description text not null default '',
  challenge text not null default '',
  objectives text not null default '',
  approach text not null default '',
  solution text not null default '',
  features jsonb not null default '[]'::jsonb,
  outcomes text not null default '',
  technology_stack jsonb not null default '[]'::jsonb,
  live_url text check (live_url is null or live_url ~ '^https?://'),
  github_url text check (github_url is null or github_url ~ '^https?://'),
  cover_image text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  verification_status text not null default 'needs_verification'
    check (verification_status in ('needs_verification', 'verified', 'published')),
  verification_notes text not null default '',
  display_order integer not null default 0,
  start_date date,
  completion_date date,
  venture_slug text references public.ventures(slug) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_published_order on public.projects (is_published, display_order);
create index if not exists idx_projects_category on public.projects (category);
create index if not exists idx_projects_featured on public.projects (is_featured) where is_published = true;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins can manage projects" on public.projects;
create policy "Admins can manage projects"
  on public.projects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 6. Project Gallery
-- -----------------------------------------------------------------------------
create table if not exists public.project_gallery (
  id text primary key,
  project_id text not null references public.projects(id) on delete cascade,
  image_url text not null,
  caption text not null default '',
  display_order integer not null default 0
);

create index if not exists idx_project_gallery_project on public.project_gallery (project_id, display_order);

alter table public.project_gallery enable row level security;

drop policy if exists "Public can read gallery of published projects" on public.project_gallery;
create policy "Public can read gallery of published projects"
  on public.project_gallery for select to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_gallery.project_id and p.is_published = true
    )
  );

drop policy if exists "Admins can manage project gallery" on public.project_gallery;
create policy "Admins can manage project gallery"
  on public.project_gallery for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 7. Skills
-- -----------------------------------------------------------------------------
create table if not exists public.skills (
  id text primary key,
  name text not null,
  category text not null,
  description text not null default '',
  proficiency_label text,
  related_project_slugs jsonb not null default '[]'::jsonb,
  display_order integer not null default 0,
  is_visible boolean not null default true
);

alter table public.skills enable row level security;

drop policy if exists "Public can read visible skills" on public.skills;
create policy "Public can read visible skills"
  on public.skills for select to anon, authenticated
  using (is_visible = true or public.is_admin());

drop policy if exists "Admins can manage skills" on public.skills;
create policy "Admins can manage skills"
  on public.skills for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 8. Experiences
-- -----------------------------------------------------------------------------
create table if not exists public.experiences (
  id text primary key,
  organisation text not null,
  role text not null,
  description text not null default '',
  start_date date,
  end_date date,
  is_current boolean not null default false,
  display_order integer not null default 0,
  is_published boolean not null default false
);

alter table public.experiences enable row level security;

drop policy if exists "Public can read published experiences" on public.experiences;
create policy "Public can read published experiences"
  on public.experiences for select to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins can manage experiences" on public.experiences;
create policy "Admins can manage experiences"
  on public.experiences for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 9. Education
-- -----------------------------------------------------------------------------
create table if not exists public.education (
  id text primary key,
  institution text not null,
  qualification text not null,
  field_of_study text not null default '',
  start_date date,
  end_date date,
  description text not null default '',
  is_published boolean not null default false
);

alter table public.education enable row level security;

drop policy if exists "Public can read published education" on public.education;
create policy "Public can read published education"
  on public.education for select to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins can manage education" on public.education;
create policy "Admins can manage education"
  on public.education for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 10. Currently Building
-- -----------------------------------------------------------------------------
create table if not exists public.currently_building (
  id text primary key,
  title text not null,
  description text not null default '',
  status text not null default 'In development',
  related_project_id text references public.projects(id) on delete set null,
  related_venture_id text references public.ventures(id) on delete set null,
  visual_url text,
  updated_at timestamptz not null default now(),
  is_visible boolean not null default true
);

drop trigger if exists trg_currently_building_updated_at on public.currently_building;
create trigger trg_currently_building_updated_at
  before update on public.currently_building
  for each row execute function public.set_updated_at();

alter table public.currently_building enable row level security;

drop policy if exists "Public can read visible active builds" on public.currently_building;
create policy "Public can read visible active builds"
  on public.currently_building for select to anon, authenticated
  using (is_visible = true or public.is_admin());

drop policy if exists "Admins can manage currently building" on public.currently_building;
create policy "Admins can manage currently building"
  on public.currently_building for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 11. Testimonials
-- -----------------------------------------------------------------------------
create table if not exists public.testimonials (
  id text primary key,
  client_name text not null,
  client_role text not null default '',
  company text not null default '',
  testimonial text not null,
  photo text,
  is_approved boolean not null default false,
  is_visible boolean not null default false
);

alter table public.testimonials enable row level security;

drop policy if exists "Public can read approved visible testimonials" on public.testimonials;
create policy "Public can read approved visible testimonials"
  on public.testimonials for select to anon, authenticated
  using ((is_approved = true and is_visible = true) or public.is_admin());

drop policy if exists "Admins can manage testimonials" on public.testimonials;
create policy "Admins can manage testimonials"
  on public.testimonials for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 12. Contact Messages (Public INSERT only; Admin SELECT/UPDATE/DELETE)
-- -----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  subject text not null check (char_length(trim(subject)) between 3 and 160),
  enquiry_category text not null default 'General Enquiry',
  message text not null check (char_length(trim(message)) between 15 and 3000),
  created_at timestamptz not null default now(),
  status text not null default 'unread' check (status in ('unread', 'read', 'replied', 'archived'))
);

create index if not exists idx_contact_messages_status_date
  on public.contact_messages (status, created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Public can submit validated contact enquiries" on public.contact_messages;
create policy "Public can submit validated contact enquiries"
  on public.contact_messages for insert to anon, authenticated
  with check (status = 'unread');

drop policy if exists "Only admins can read contact enquiries" on public.contact_messages;
create policy "Only admins can read contact enquiries"
  on public.contact_messages for select to authenticated
  using (public.is_admin());

drop policy if exists "Only admins can update or delete contact enquiries" on public.contact_messages;
create policy "Only admins can update or delete contact enquiries"
  on public.contact_messages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Only admins can delete contact enquiries" on public.contact_messages;
create policy "Only admins can delete contact enquiries"
  on public.contact_messages for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 13. Site Settings
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id text primary key,
  setting_key text not null unique,
  setting_value text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select to anon, authenticated using (true);

drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings"
  on public.site_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 14. Harmless Read-Only Health Check RPC (for optional monitoring workflow)
-- -----------------------------------------------------------------------------
create or replace function public.health_check()
returns jsonb
language sql
stable
security invoker
as $$
  select jsonb_build_object(
    'status', 'ok',
    'checked_at', now()
  );
$$;

grant execute on function public.health_check() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 15. Supabase Storage Buckets & Policies
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'portfolio-public',
    'portfolio-public',
    true,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf']
  ),
  (
    'portfolio-private',
    'portfolio-private',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
on conflict (id) do nothing;

drop policy if exists "Public can view public portfolio assets" on storage.objects;
create policy "Public can view public portfolio assets"
  on storage.objects for select to public
  using (bucket_id = 'portfolio-public');

drop policy if exists "Admins can manage public portfolio assets" on storage.objects;
create policy "Admins can manage public portfolio assets"
  on storage.objects for all to authenticated
  using (bucket_id = 'portfolio-public' and public.is_admin())
  with check (bucket_id = 'portfolio-public' and public.is_admin());

drop policy if exists "Admins can manage private portfolio assets" on storage.objects;
create policy "Admins can manage private portfolio assets"
  on storage.objects for all to authenticated
  using (bucket_id = 'portfolio-private' and public.is_admin())
  with check (bucket_id = 'portfolio-private' and public.is_admin());

-- -----------------------------------------------------------------------------
-- 16. Explicit Least-Privilege Table & Function Grants (Required alongside RLS)
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

-- Public read-only tables for anon; full DML for authenticated (strictly gated by RLS is_admin())
grant select on table
  public.profiles,
  public.social_links,
  public.ventures,
  public.projects,
  public.project_gallery,
  public.skills,
  public.experiences,
  public.education,
  public.currently_building,
  public.testimonials,
  public.site_settings
to anon;

grant select, insert, update, delete on table
  public.profiles,
  public.social_links,
  public.ventures,
  public.projects,
  public.project_gallery,
  public.skills,
  public.experiences,
  public.education,
  public.currently_building,
  public.testimonials,
  public.site_settings
to authenticated;

-- Contact messages: anon can INSERT only (never read/update/delete); admins manage via RLS
grant insert on table public.contact_messages to anon;
grant select, insert, update, delete on table public.contact_messages to authenticated;

-- Admin membership table: authenticated can SELECT own row only (RLS enforced); anon has no access
revoke all on table public.admin_users from anon;
grant select on table public.admin_users to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.health_check() to anon, authenticated;

-- Refresh Supabase PostgREST API schema cache immediately
notify pgrst, 'reload schema';
