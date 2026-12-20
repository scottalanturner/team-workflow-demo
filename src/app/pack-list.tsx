"use client";

import { useEffect, useState } from "react";
import { formatPlayTime } from "@/lib/play-time";
import type { ApiError, PackSummary } from "@/lib/api/v1/types";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; packs: PackSummary[] };

// The UI is just another API client: it reads packs from /api/v1, the same
// endpoint a phone app or a test would use. It never talks to the database.
export function PackList() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/packs")
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error((body as ApiError).error.message);
        return (body as { data: PackSummary[] }).data;
      })
      .then((packs) => !cancelled && setState({ status: "ready", packs }))
      .catch((err: Error) => !cancelled && setState({ status: "error", message: err.message }));
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "loading") return <p className="text-zinc-500">Loading packs…</p>;
  if (state.status === "error") {
    return <p role="alert" className="text-red-600">Couldn&apos;t load packs: {state.message}</p>;
  }
  if (!state.packs.length) return <p className="text-zinc-500">No public packs yet.</p>;

  return (
    <ul className="grid w-full gap-3 text-left" aria-label="Question packs">
      {state.packs.map((pack) => (
        <li key={pack.id} className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
          <h3 className="font-semibold">{pack.title}</h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{pack.description}</p>
          <p className="mt-1 text-xs text-zinc-500">{pack.questionCount} questions · {formatPlayTime(pack.questionCount)}</p>
        </li>
      ))}
    </ul>
  );
}
