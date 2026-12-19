import { Suspense } from "react";
import { PackList } from "./pack-list";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <h1 className="text-5xl font-bold tracking-tight">Trivia Battle</h1>
      <p className="text-lg text-zinc-600 dark:text-zinc-400">
        A host starts a round. Everyone joins from their phone with a code and
        races to buzz in first.
      </p>
      <h2 className="mt-6 self-start text-xl font-semibold">Public question packs</h2>
      <Suspense fallback={<p className="text-zinc-500">Loading packs…</p>}>
        <PackList />
      </Suspense>
    </main>
  );
}
