-- Tests for the pack entrypoints in the api schema, run with `npm run db:test`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users (id, email) values
  ('33333333-3333-3333-3333-333333333333', 'entry-owner@example.com');
insert into public.question_packs (id, owner_id, title, is_public) values
  ('bbbbbbbb-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 'Entry public', true),
  ('bbbbbbbb-0000-0000-0000-000000000002', '33333333-3333-3333-3333-333333333333', 'Entry private', false);
insert into public.questions (pack_id, position, prompt, choices, correct_index) values
  ('bbbbbbbb-0000-0000-0000-000000000001', 0, 'Q?', array['a','b','c'], 2);

-- Call as a signed-out visitor, the way the API's public client does
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select ok(
  api.packs_list('{}') @> '[{"id":"bbbbbbbb-0000-0000-0000-000000000001","title":"Entry public","questionCount":1}]',
  'packs_list includes public packs with a question count'
);
select ok(
  not (api.packs_list('{}') @> '[{"id":"bbbbbbbb-0000-0000-0000-000000000002"}]'),
  'packs_list leaves out private packs'
);
select is(
  api.pack_get('{"packId":"bbbbbbbb-0000-0000-0000-000000000001"}') -> 'questions' -> 0 -> 'choices',
  '["a","b","c"]'::jsonb,
  'pack_get returns the questions'
);
select ok(
  not (api.pack_get('{"packId":"bbbbbbbb-0000-0000-0000-000000000001"}')::text ilike '%correct%'),
  'pack_get never includes the answer'
);
select is(
  api.pack_get('{"packId":"bbbbbbbb-0000-0000-0000-000000000002"}'), null,
  'a private pack looks the same as a missing one'
);
select is(api.pack_get('{"packId":"not-a-uuid"}'), null, 'a malformed id returns null, not an error');
select is(api.pack_get('{}'), null, 'a missing id returns null');

select * from finish();
rollback;
