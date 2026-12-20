import { expect, it } from "vitest";
import { estimateMinutes, formatPlayTime } from "./play-time";

it("is 0 minutes for 0 questions", () => {
  expect(estimateMinutes(0)).toBe(0);
  expect(formatPlayTime(0)).toBe("~0 min");
});

it("uses 20 seconds per question", () => {
  expect(estimateMinutes(3)).toBe(1);
  expect(estimateMinutes(9)).toBe(3);
});

it("rounds up to whole minutes", () => {
  expect(estimateMinutes(1)).toBe(1);
  expect(estimateMinutes(4)).toBe(2);
  expect(formatPlayTime(10)).toBe("~4 min");
});

it("treats invalid counts as 0", () => {
  expect(estimateMinutes(-5)).toBe(0);
  expect(estimateMinutes(Number.NaN)).toBe(0);
});
