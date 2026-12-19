import { describe, expect, it } from "vitest";
import {
  generateJoinCode,
  JOIN_CODE_ALPHABET,
  JOIN_CODE_LENGTH,
  normalizeJoinCode,
} from "./join-code";

describe("generateJoinCode", () => {
  it("makes a code of the right length from the safe alphabet", () => {
    const code = generateJoinCode();
    expect(code).toHaveLength(JOIN_CODE_LENGTH);
    for (const ch of code) expect(JOIN_CODE_ALPHABET).toContain(ch);
  });

  it("is deterministic for a given random source", () => {
    expect(generateJoinCode(() => 0)).toBe("AAAAAA");
  });
});

describe("normalizeJoinCode", () => {
  it("uppercases and strips spaces and dashes", () => {
    expect(normalizeJoinCode("ac d-e f g")).toBe("ACDEFG");
  });

  it("rejects the wrong length", () => {
    expect(normalizeJoinCode("ACDEF")).toBeNull();
    expect(normalizeJoinCode("ACDEFGH")).toBeNull();
  });

  it("rejects look-alike characters", () => {
    expect(normalizeJoinCode("ACDEF0")).toBeNull();
    expect(normalizeJoinCode("ACDEFO")).toBeNull();
  });
});
