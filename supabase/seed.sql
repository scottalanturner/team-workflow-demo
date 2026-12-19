-- Seed data for local development and CI. `npm run db:reset` wipes the local
-- database, reruns every migration, then runs this file.
-- Never run this against production: the passwords below are public.

-- Two demo accounts you can sign in with locally (password: password123)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
) values
  ('00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000001',
   'authenticated', 'authenticated', 'host@example.com',
   extensions.crypt('password123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"display_name":"Quizmaster"}',
   now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000002',
   'authenticated', 'authenticated', 'player@example.com',
   extensions.crypt('password123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"display_name":"Speedy"}',
   now(), now(), '', '', '', '');

insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
select gen_random_uuid(), id, id::text,
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users
where email in ('host@example.com', 'player@example.com');

-- Profiles are created by the sign-up trigger, so packs can reference them now.
insert into public.question_packs (id, owner_id, title, description, is_public) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001',
   'Web Dev Speed Round', 'How well do you know the stack you are building on?', true),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001',
   'Space and Science', 'Rockets, planets and things that glow.', true),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001',
   'Draft: Movie Night', 'Still writing this one.', false);

insert into public.questions (pack_id, position, prompt, choices, correct_index) values
  ('20000000-0000-0000-0000-000000000001', 0, 'What does the "S" in HTTPS stand for?',
   array['Secure', 'Static', 'Server', 'Session'], 0),
  ('20000000-0000-0000-0000-000000000001', 1, 'Which HTTP status code means "Not Found"?',
   array['200', '301', '404', '500'], 2),
  ('20000000-0000-0000-0000-000000000001', 2, 'Which company created React?',
   array['Google', 'Meta', 'Microsoft', 'Vercel'], 1),
  ('20000000-0000-0000-0000-000000000001', 3, 'What does SQL stand for?',
   array['Structured Query Language', 'Simple Question List', 'Server Query Logic', 'Stored Quick Lookup'], 0),
  ('20000000-0000-0000-0000-000000000001', 4, 'Which git command creates a new branch and switches to it?',
   array['git branch -d', 'git switch -c', 'git merge', 'git stash'], 1),

  ('20000000-0000-0000-0000-000000000002', 0, 'Which planet has the most known moons?',
   array['Earth', 'Mars', 'Saturn', 'Venus'], 2),
  ('20000000-0000-0000-0000-000000000002', 1, 'Roughly how long does sunlight take to reach Earth?',
   array['8 seconds', '8 minutes', '8 hours', '8 days'], 1),
  ('20000000-0000-0000-0000-000000000002', 2, 'What gas do plants absorb from the air?',
   array['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Helium'], 2),

  ('20000000-0000-0000-0000-000000000003', 0, 'Which movie features a DeLorean time machine?',
   array['Back to the Future', 'Jaws', 'Alien', 'Tron'], 0);
