import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import Home from "./page";

// The pack list talks to the database. End-to-end tests cover it; here we
// only check the page's own content.
vi.mock("./pack-list", () => ({ PackList: () => <p>packs</p> }));

it("shows the app name", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { name: "Trivia Battle" })).toBeInTheDocument();
});
