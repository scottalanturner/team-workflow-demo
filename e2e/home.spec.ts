import { expect, test } from "@playwright/test";

test("home page lists public packs from the database", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Trivia Battle" })).toBeVisible();

  const packs = page.getByRole("list", { name: "Question packs" });
  await expect(packs.getByRole("heading", { name: "Web Dev Speed Round" })).toBeVisible();
  await expect(packs.getByRole("heading", { name: "Space and Science" })).toBeVisible();
  await expect(packs.getByText("5 questions")).toBeVisible();
});

test("private packs never reach signed-out visitors", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Web Dev Speed Round" })).toBeVisible();
  await expect(page.getByText("Draft: Movie Night")).toHaveCount(0);
});
