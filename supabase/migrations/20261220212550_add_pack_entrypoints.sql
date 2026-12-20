-- Entrypoints for question packs. Shape for every entrypoint:
--   api.<use_case>(input jsonb) returns jsonb
-- One JSON object in, one JSON object out, never individual parameters, so a
-- new field never changes the function signature. Each returns exactly the
-- response shape in api/openapi.yaml.
--
-- They are SECURITY DEFINER (they run as the owner, past row level security),
-- so each one enforces its own rule. Here: only public packs, and questions
-- never include their answer.

-- GET /api/v1/packs
create function api.packs_list(input jsonb default '{}'::jsonb)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'title', p.title,
        'description', p.description,
        'questionCount', (select count(*) from public.questions q where q.pack_id = p.id)
      )
      order by p.title
    ),
    '[]'::jsonb
  )
  from public.question_packs p
  where p.is_public;
$$;

-- GET /api/v1/packs/{packId}
-- Input: {"packId": "<uuid>"}. Returns null when the pack doesn't exist, isn't
-- public, or the id is malformed, so callers can't tell those apart.
create function api.pack_get(input jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_pack jsonb;
begin
  if coalesce(input ->> 'packId', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return null;
  end if;
  v_id := (input ->> 'packId')::uuid;

  select jsonb_build_object(
    'id', p.id,
    'title', p.title,
    'description', p.description,
    'questionCount', (select count(*) from public.questions q where q.pack_id = p.id),
    'questions', coalesce((
      -- Pick fields explicitly: correct_index must never leave the database here.
      select jsonb_agg(
        jsonb_build_object('id', q.id, 'position', q.position, 'prompt', q.prompt, 'choices', to_jsonb(q.choices))
        order by q.position
      )
      from public.questions q
      where q.pack_id = p.id
    ), '[]'::jsonb)
  )
  into v_pack
  from public.question_packs p
  where p.id = v_id and p.is_public;

  return v_pack;
end;
$$;

-- Public catalog reads: callable signed out (anon) and signed in (authenticated).
grant execute on function api.packs_list(jsonb) to anon;
grant execute on function api.packs_list(jsonb) to authenticated;
grant execute on function api.pack_get(jsonb) to anon;
grant execute on function api.pack_get(jsonb) to authenticated;
