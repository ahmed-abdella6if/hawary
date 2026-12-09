-- AL HAWARY — security hardening (from Supabase Security Advisor). Safe to re-run.
-- Already included in schema.sql for new installs.

-- 1. Pin search_path on trigger helpers.
alter function public.touch_updated_at()   set search_path = public;
alter function public.guard_lead_update()  set search_path = public;
alter function public.touch_site_content() set search_path = public;

-- 2. Trigger-only functions must not be exposed as API endpoints.
revoke execute on function public.fill_note_author() from public, anon, authenticated;
revoke execute on function public.log_lead_status()  from public, anon, authenticated;
