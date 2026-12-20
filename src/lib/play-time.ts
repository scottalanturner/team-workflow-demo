export const SECONDS_PER_QUESTION = 20;

/** Estimated play time in whole minutes, rounded up. 0 questions is 0 minutes. */
export function estimateMinutes(questionCount: number): number {
  if (!Number.isFinite(questionCount) || questionCount <= 0) return 0;
  return Math.ceil((questionCount * SECONDS_PER_QUESTION) / 60);
}

/** Label for a pack card, e.g. `~3 min`. */
export function formatPlayTime(questionCount: number): string {
  return `~${estimateMinutes(questionCount)} min`;
}
