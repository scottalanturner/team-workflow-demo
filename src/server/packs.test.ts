import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/public", () => ({ createPublicClient: vi.fn() }));
const { getPublicPack, listPublicPacks } = await import("./packs");

// A stand-in Supabase client that records which entrypoint was called and with what.
function fakeClient(result: { data: unknown; error: unknown }) {
  const rpc = vi.fn().mockResolvedValue(result);
  const schema = vi.fn().mockReturnValue({ rpc });
  return { client: { schema } as never, schema, rpc };
}

describe("listPublicPacks", () => {
  it("calls api.packs_list with a JSON input", async () => {
    const { client, schema, rpc } = fakeClient({ data: [], error: null });
    expect(await listPublicPacks(client)).toEqual([]);
    expect(schema).toHaveBeenCalledWith("api");
    expect(rpc).toHaveBeenCalledWith("packs_list", { input: {} });
  });

  it("throws database errors for the route to handle", async () => {
    const { client } = fakeClient({ data: null, error: new Error("boom") });
    await expect(listPublicPacks(client)).rejects.toThrow("boom");
  });
});

describe("getPublicPack", () => {
  it("passes the id inside the JSON input, never as its own parameter", async () => {
    const { client, rpc } = fakeClient({ data: null, error: null });
    expect(await getPublicPack("abc", client)).toBeNull();
    expect(rpc).toHaveBeenCalledWith("pack_get", { input: { packId: "abc" } });
  });
});
