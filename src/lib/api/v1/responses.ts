import type { ApiError } from "./types";

// Every error response has the same shape, so clients handle errors one way.
export function apiError(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } } satisfies ApiError, { status });
}

// Log the real problem on the server; never send database details to clients.
export function internalError(err: unknown) {
  console.error(err);
  return apiError(500, "internal", "Something went wrong.");
}
