import "server-only";
import { createPublicClient } from "@/lib/supabase/public";
import type { Pack, PackSummary } from "@/lib/api/v1/types";

// Data access for question packs. Only API route handlers call this, so the
// database stays behind the API.

type PackRow = {
  id: string;
  title: string;
  description: string;
  questions: { count: number }[];
};

type QuestionRow = {
  id: string;
  position: number;
  prompt: string;
  choices: string[];
};

export function toPackSummary(row: PackRow): PackSummary {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    questionCount: row.questions[0]?.count ?? 0,
  };
}

export function toPack(row: PackRow, questions: QuestionRow[]): Pack {
  return {
    ...toPackSummary(row),
    // Pick fields explicitly so the answer (correct_index) can never leak.
    questions: questions.map(({ id, position, prompt, choices }) => ({
      id,
      position,
      prompt,
      choices,
    })),
  };
}

export async function listPublicPacks(): Promise<PackSummary[]> {
  const { data, error } = await createPublicClient()
    .from("question_packs")
    .select("id, title, description, questions(count)")
    .eq("is_public", true)
    .order("title");
  if (error) throw error;
  return data.map(toPackSummary);
}

export async function getPublicPack(id: string): Promise<Pack | null> {
  const supabase = createPublicClient();
  const { data: pack, error } = await supabase
    .from("question_packs")
    .select("id, title, description, questions(count)")
    .eq("id", id)
    .eq("is_public", true)
    .maybeSingle();
  if (error) throw error;
  if (!pack) return null;

  const { data: questions, error: qError } = await supabase
    .from("questions")
    .select("id, position, prompt, choices")
    .eq("pack_id", id)
    .order("position");
  if (qError) throw qError;
  return toPack(pack, questions);
}
