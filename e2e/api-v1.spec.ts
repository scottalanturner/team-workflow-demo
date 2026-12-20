import { expect, test } from "@playwright/test";

// Contract tests: call the real API like any client would and check the
// responses match api/openapi.yaml.

const PUBLIC_PACK = "20000000-0000-0000-0000-000000000001";
const PRIVATE_PACK = "20000000-0000-0000-0000-000000000003";

test.describe("API v1", () => {
  // The API doesn't depend on screen size, so run it once.
  test.skip(({ isMobile }) => isMobile, "API tests run on desktop only");

  test("GET /api/v1/packs lists public packs", async ({ request }) => {
    const res = await request.get("/api/v1/packs");
    expect(res.status()).toBe(200);
    const { data } = await res.json();
    expect(data).toContainEqual({
      id: PUBLIC_PACK,
      title: "Web Dev Speed Round",
      description: expect.any(String),
      questionCount: 5,
    });
    expect(data.map((p: { id: string }) => p.id)).not.toContain(PRIVATE_PACK);
  });

  test("GET /api/v1/packs/{id} returns questions without answers", async ({ request }) => {
    const res = await request.get(`/api/v1/packs/${PUBLIC_PACK}`);
    expect(res.status()).toBe(200);
    const { data } = await res.json();
    expect(data.questions).toHaveLength(5);
    expect(Object.keys(data.questions[0]).sort()).toEqual(["choices", "id", "position", "prompt"]);
  });

  test("a private pack is a 404, not a leak", async ({ request }) => {
    const res = await request.get(`/api/v1/packs/${PRIVATE_PACK}`);
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({
      error: { code: "not_found", message: expect.any(String) },
    });
  });

  test("a malformed id is a 400", async ({ request }) => {
    const res = await request.get("/api/v1/packs/not-a-uuid");
    expect(res.status()).toBe(400);
    expect((await res.json()).error.code).toBe("bad_request");
  });
});
