import type { NextRequest } from "next/server";
import { getPublicPack } from "@/server/packs";
import { apiError, internalError } from "@/lib/api/v1/responses";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// GET /api/v1/packs/{packId}: see api/openapi.yaml (operationId: getPack)
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/v1/packs/[packId]">) {
  const { packId } = await ctx.params;
  if (!UUID.test(packId)) {
    return apiError(400, "bad_request", "packId must be a UUID.");
  }
  try {
    const pack = await getPublicPack(packId);
    if (!pack) return apiError(404, "not_found", "No public pack with that id.");
    return Response.json({ data: pack });
  } catch (err) {
    return internalError(err);
  }
}
