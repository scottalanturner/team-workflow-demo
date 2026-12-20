import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/server/packs", () => ({ listPublicPacks: vi.fn(), getPublicPack: vi.fn() }));

const packs = await import("@/server/packs");
const list = await import("./route");
const detail = await import("./[packId]/route");

const ctx = (packId: string) =>
  ({ params: Promise.resolve({ packId }) }) as Parameters<typeof detail.GET>[1];
const ID = "20000000-0000-0000-0000-000000000001";

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/packs", () => {
  it("wraps the packs in a data envelope", async () => {
    vi.mocked(packs.listPublicPacks).mockResolvedValue([
      { id: ID, title: "Space", description: "", questionCount: 3 },
    ]);
    const res = await list.GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      data: [{ id: ID, title: "Space", description: "", questionCount: 3 }],
    });
  });

  it("hides database errors behind a generic 500", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(packs.listPublicPacks).mockRejectedValue(new Error("relation does not exist"));
    const res = await list.GET();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: { code: "internal", message: "Something went wrong." },
    });
  });
});

describe("GET /api/v1/packs/{packId}", () => {
  it("rejects an id that isn't a UUID", async () => {
    const res = await detail.GET({} as never, ctx("nope"));
    expect(res.status).toBe(400);
    expect(packs.getPublicPack).not.toHaveBeenCalled();
  });

  it("returns 404 for a missing or private pack", async () => {
    vi.mocked(packs.getPublicPack).mockResolvedValue(null);
    const res = await detail.GET({} as never, ctx(ID));
    expect(res.status).toBe(404);
    expect((await res.json()).error.code).toBe("not_found");
  });

  it("returns the pack", async () => {
    const pack = { id: ID, title: "Space", description: "", questionCount: 0, questions: [] };
    vi.mocked(packs.getPublicPack).mockResolvedValue(pack);
    const res = await detail.GET({} as never, ctx(ID));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: pack });
  });
});
