import "server-only";
import { createPublicClient } from "@/lib/supabase/public";
import type { Pack, PackSummary } from "@/lib/api/v1/types";

// Data access for question packs. Every call goes through an `api` schema
// entrypoint that takes one JSON object and returns one JSON object in the
// API's response shape. This layer never reads tables. The database decides
// what the caller may see (public packs only, no answers).

type Client = ReturnType<typeof createPublicClient>;

export async function listPublicPacks(client: Client = createPublicClient()): Promise<PackSummary[]> {
  const { data, error } = await client.schema("api").rpc("packs_list", { input: {} });
  if (error) throw error;
  return data as PackSummary[];
}

export async function getPublicPack(
  packId: string,
  client: Client = createPublicClient(),
): Promise<Pack | null> {
  const { data, error } = await client.schema("api").rpc("pack_get", { input: { packId } });
  if (error) throw error;
  return (data as Pack | null) ?? null;
}
