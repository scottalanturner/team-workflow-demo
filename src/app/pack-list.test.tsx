import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PackList } from "./pack-list";

afterEach(() => vi.unstubAllGlobals());

function mockFetch(status: number, body: unknown) {
  const fetch = vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

it("loads packs from the v1 API", async () => {
  const fetch = mockFetch(200, {
    data: [{ id: "1", title: "Space", description: "Rockets", questionCount: 3 }],
  });
  render(<PackList />);
  expect(await screen.findByRole("heading", { name: "Space" })).toBeInTheDocument();
  expect(screen.getByText("3 questions · ~1 min")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith("/api/v1/packs");
});

it("shows the API's error message", async () => {
  mockFetch(500, { error: { code: "internal", message: "Something went wrong." } });
  render(<PackList />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong.");
});
