-- Question packs: anyone signed in can build a pack of trivia questions.
-- Public packs can be played by anyone; private packs only by their owner.

create table public.question_packs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  description text not null default '' check (char_length(description) <= 280),
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create index question_packs_owner_id_idx on public.question_packs (owner_id);

-- Multiple choice, so the app can score answers without a human judge.
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  pack_id uuid not null references public.question_packs (id) on delete cascade,
  position int not null check (position >= 0),
  prompt text not null check (char_length(prompt) between 1 and 300),
  choices text[] not null check (array_length(choices, 1) between 2 and 6),
  correct_index int not null,
  check (correct_index >= 0 and correct_index < array_length(choices, 1)),
  unique (pack_id, position)
);

alter table public.question_packs enable row level security;
alter table public.questions enable row level security;

-- Packs
create policy "Read public packs and your own"
  on public.question_packs for select
  using (is_public or (select auth.uid()) = owner_id);

create policy "Create packs you own"
  on public.question_packs for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Update your own packs"
  on public.question_packs for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Delete your own packs"
  on public.question_packs for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

-- Questions follow their pack: readable when the pack is, writable by its owner.
create policy "Read questions in packs you can see"
  on public.questions for select
  using (exists (
    select 1 from public.question_packs p
    where p.id = pack_id and (p.is_public or p.owner_id = (select auth.uid()))
  ));

create policy "Owners manage questions in their packs"
  on public.questions for all
  to authenticated
  using (exists (
    select 1 from public.question_packs p
    where p.id = pack_id and p.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.question_packs p
    where p.id = pack_id and p.owner_id = (select auth.uid())
  ));
