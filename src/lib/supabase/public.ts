import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

// A client with no signed-in user. Row level security limits it to what a
// signed-out visitor may see, such as public question packs.
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing Supabase env vars. Copy .env.example to .env.local (see README).",
    );
  }
  return createClient<Database>(url, key, { auth: { persistSession: false } });
}
