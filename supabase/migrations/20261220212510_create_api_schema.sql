-- The api schema: the only door into the database from outside.
--
-- It holds entrypoint functions only (no tables, views or helpers). Each one
-- is a single use case that takes one JSON object and returns one JSON object,
-- checks who is calling, and is granted to a named role in the migration that
-- creates it. See AGENTS.md, "Database access".

-- "if not exists": production had the schema created by hand first, so it
-- could be exposed in the Data API settings before this migration ran.
create schema if not exists api;
comment on schema api is 'Entrypoint functions only. The only schema exposed to clients.';

-- Roles need USAGE to call anything inside; EXECUTE is still granted per function.
grant usage on schema api to anon, authenticated, service_role;

-- New functions start with no grant at all, so a forgotten GRANT fails closed.
alter default privileges for role postgres revoke execute on functions from public;
alter default privileges for role postgres in schema api revoke execute on functions from anon, authenticated, service_role;
