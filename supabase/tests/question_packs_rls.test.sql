-- Database tests for the security model, run with `npm run db:test`.
--
-- Layer 1: clients hold no privileges on tables, so they can't reach them at
-- all; only api entrypoints can (see api_pack_entrypoints.test.sql).
-- Layer 2: row level security is a backstop in case a grant ever slips in.
-- To test it, this file grants table access temporarily, inside the
-- transaction, and checks what each user could then see. Everything rolls back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

-- Layer 1: no client privileges
select is_empty(
  $$select 1 from information_schema.role_table_grants
    where table_schema = 'public' and grantee in ('anon', 'authenticated')$$,
  'anon and authenticated hold no privileges on public tables'
);
select ok(
  not has_function_privilege('anon', 'public.handle_new_user()', 'execute')
  and not has_function_privilege('authenticated', 'public.handle_new_user()', 'execute'),
  'clients cannot call internal public functions'
);
select is_empty(
  $$select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity$$,
  'row level security is on for every public table'
);

set local role authenticated;
select throws_ok(
  'select * from public.question_packs', '42501', null,
  'a signed-in client cannot read the packs table directly'
);
reset role;
set local role anon;
select throws_ok(
  'select * from public.questions', '42501', null,
  'a signed-out client cannot read the questions table directly'
);
reset role;

-- Layer 2: row level security backstop
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'owner@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'other@example.com');
insert into public.question_packs (id, owner_id, title, is_public) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Public pack', true),
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Private pack', false);
insert into public.questions (pack_id, position, prompt, choices, correct_index) values
  ('aaaaaaaa-0000-0000-0000-000000000002', 0, 'Secret question?', array['a','b'], 0);

grant select, insert, update on public.question_packs to authenticated;
grant select, insert on public.questions to authenticated;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);

select results_eq(
  $$select title from public.question_packs where owner_id = '11111111-1111-1111-1111-111111111111' order by title$$,
  array['Public pack'],
  'RLS: other users see public packs but not private ones'
);
select is_empty(
  $$select 1 from public.questions where pack_id = 'aaaaaaaa-0000-0000-0000-000000000002'$$,
  'RLS: other users cannot read questions in a private pack'
);
select throws_ok(
  $$insert into public.question_packs (owner_id, title) values ('11111111-1111-1111-1111-111111111111', 'Forged')$$,
  '42501', null,
  'RLS: users cannot create a pack owned by someone else'
);
update public.question_packs set title = 'Hacked' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select is(
  (select title from public.question_packs where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  'Public pack',
  'RLS: users cannot edit packs they do not own'
);

select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
select results_eq(
  $$select title from public.question_packs where owner_id = '11111111-1111-1111-1111-111111111111' order by title$$,
  array['Private pack', 'Public pack'],
  'RLS: owners see their private packs too'
);
select lives_ok(
  $$insert into public.questions (pack_id, position, prompt, choices, correct_index)
    values ('aaaaaaaa-0000-0000-0000-000000000002', 1, 'Another?', array['x','y','z'], 2)$$,
  'RLS: owners can add questions to their pack'
);

select * from finish();
rollback;
