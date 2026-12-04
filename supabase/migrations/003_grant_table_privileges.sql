-- =============================================================================
-- Fix: Grant Least-Privilege Table Access for Supabase anon & authenticated Roles
-- Run this in Supabase SQL Editor if you see: "permission denied for table profiles"
-- Row Level Security (RLS) still strictly restricts what rows each role can see/edit.
-- =============================================================================

grant usage on schema public to anon, authenticated;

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

grant insert on table public.contact_messages to anon;
grant select, insert, update, delete on table public.contact_messages to authenticated;

revoke all on table public.admin_users from anon;
grant select on table public.admin_users to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.health_check() to anon, authenticated;

notify pgrst, 'reload schema';
