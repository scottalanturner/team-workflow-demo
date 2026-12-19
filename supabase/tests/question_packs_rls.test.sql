-- Database tests for row level security, run with `npm run db:test`.
-- Each test acts as a specific user by setting the JWT claims Supabase uses,
-- then checks what that user can see and change. Queries filter to this
-- test's own rows, so seed data doesn't affect results. Everything rolls back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'owner@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'other@example.com');

insert into public.question_packs (id, owner_id, title, is_public) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Public pack', true),
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Private pack', false);

insert into public.questions (pack_id, position, prompt, choices, correct_index) values
  ('aaaaaaaa-0000-0000-0000-000000000002', 0, 'Secret question?', array['a','b'], 0);

-- Act as the other user
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);

select results_eq(
  $$select title from public.question_packs where owner_id = '11111111-1111-1111-1111-111111111111' order by title$$,
  array['Public pack'],
  'Other users see public packs but not private ones'
);

select is_empty(
  $$select 1 from public.questions where pack_id = 'aaaaaaaa-0000-0000-0000-000000000002'$$,
  'Other users cannot read questions in a private pack'
);

select throws_ok(
  $$insert into public.question_packs (owner_id, title) values ('11111111-1111-1111-1111-111111111111', 'Forged')$$,
  '42501', null,
  'Users cannot create a pack owned by someone else'
);

update public.question_packs set title = 'Hacked' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select is(
  (select title from public.question_packs where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  'Public pack',
  'Users cannot edit packs they do not own'
);

-- Act as the owner
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

select results_eq(
  $$select title from public.question_packs where owner_id = '11111111-1111-1111-1111-111111111111' order by title$$,
  array['Private pack', 'Public pack'],
  'Owners see their private packs too'
);

select lives_ok(
  $$insert into public.questions (pack_id, position, prompt, choices, correct_index)
    values ('aaaaaaaa-0000-0000-0000-000000000002', 1, 'Another?', array['x','y','z'], 2)$$,
  'Owners can add questions to their pack'
);

-- Act as a signed-out visitor
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select results_eq(
  $$select title from public.question_packs where owner_id = '11111111-1111-1111-1111-111111111111'$$,
  array['Public pack'],
  'Signed-out visitors see only public packs'
);

select * from finish();
rollback;
