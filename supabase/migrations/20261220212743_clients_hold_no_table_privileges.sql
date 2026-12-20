-- Clients (anon, authenticated) hold no privileges on tables, sequences or
-- functions in public. Every read and write a client causes goes through an
-- api entrypoint, so authorization lives in one function per use case and a
-- forgotten or too-wide row policy can't leak data through /rest/v1.
-- Row level security stays on every table as a backstop.

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

-- Keep new objects that way.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from public, anon, authenticated;

-- Fail the migration if any client grant survived.
do $$
declare
  v_leftover text;
begin
  select string_agg(format('%s on %s', privilege_type, table_name), ', ')
  into v_leftover
  from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'authenticated');

  if v_leftover is not null then
    raise exception 'Clients still hold table privileges: %', v_leftover;
  end if;
end;
$$;
