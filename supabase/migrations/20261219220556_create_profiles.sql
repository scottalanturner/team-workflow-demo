-- Profiles: the public face of a signed-in user (the name shown on the
-- leaderboard). Supabase Auth owns auth.users; we never write to it directly.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'One row per signed-in user, created automatically on sign-up.';

-- Row Level Security: with RLS on, a table returns nothing until a policy
-- allows it. Policies are the app's security rules, enforced by Postgres.
alter table public.profiles enable row level security;

create policy "Anyone can read profiles"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create a profile whenever someone signs up. The display name comes from the
-- sign-up form's metadata, or falls back to the part of the email before @.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 40)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
