import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { toPack, toPackSummary } = await import("./packs");

const row = {
  id: "p1",
  title: "Space",
  description: "Rockets",
  questions: [{ count: 3 }],
};

describe("toPackSummary", () => {
  it("maps a database row to the API shape", () => {
    expect(toPackSummary(row)).toEqual({
      id: "p1",
      title: "Space",
      description: "Rockets",
      questionCount: 3,
    });
  });

  it("treats a missing count as zero", () => {
    expect(toPackSummary({ ...row, questions: [] }).questionCount).toBe(0);
  });
});

describe("toPack", () => {
  it("never includes the correct answer", () => {
    const question = {
      id: "q1",
      position: 0,
      prompt: "Biggest planet?",
      choices: ["Mars", "Jupiter"],
      correct_index: 1,
    };
    const pack = toPack(row, [question]);
    expect(pack.questions[0]).toEqual({
      id: "q1",
      position: 0,
      prompt: "Biggest planet?",
      choices: ["Mars", "Jupiter"],
    });
    expect(JSON.stringify(pack)).not.toContain("correct");
  });
});
