-- 003: let the server-side secret key (service_role) read and write the site tables.
-- Newer Supabase projects don't grant table access to service_role automatically.
-- Without this, website forms can't save requests and server scripts get
-- "permission denied for table ...". Safe to run more than once.

grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
