import { connection } from "next/server";
import { listPublicPacks } from "@/server/packs";
import { internalError } from "@/lib/api/v1/responses";

// GET /api/v1/packs: see api/openapi.yaml (operationId: listPacks)
export async function GET() {
  await connection(); // always answer from live data, never a build-time snapshot
  try {
    return Response.json({ data: await listPublicPacks() });
  } catch (err) {
    return internalError(err);
  }
}
