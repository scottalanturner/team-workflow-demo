import { connection } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

export async function PackList() {
  // Render at request time, not during the build: packs change as people
  // create them, and the build machine has no database to ask.
  await connection();
  const supabase = createPublicClient();
  const { data: packs, error } = await supabase
    .from("question_packs")
    .select("id, title, description, questions(count)")
    .eq("is_public", true)
    .order("title");

  if (error) throw error;
  if (!packs.length) return <p className="text-zinc-500">No public packs yet.</p>;

  return (
    <ul className="grid w-full gap-3 text-left" aria-label="Question packs">
      {packs.map((pack) => (
        <li key={pack.id} className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
          <h3 className="font-semibold">{pack.title}</h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{pack.description}</p>
          <p className="mt-1 text-xs text-zinc-500">
            {pack.questions[0]?.count ?? 0} questions
          </p>
        </li>
      ))}
    </ul>
  );
}
