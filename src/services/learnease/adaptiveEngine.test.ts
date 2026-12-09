import { describe, expect, it } from "vitest";
import { adaptLesson } from "./adaptiveEngine";

describe("adaptLesson", () => {
  const preferredMode = "visual" as const;

  it("simplifies and switches mode after two wrong answers", () => {
    expect(adaptLesson({
      wrongInARow: 2,
      simplifyClicks: 0,
      idleSeconds: 0,
      fastAndCorrect: false,
      preferredMode,
    })?.message).toContain("Two tricky answers");
    expect(adaptLesson({
      wrongInARow: 2,
      simplifyClicks: 0,
      idleSeconds: 0,
      fastAndCorrect: false,
      preferredMode,
    })?.message).toContain("visual mode");
  });

  it("suggests shorter text after repeated simplify requests", () => {
    expect(adaptLesson({
      wrongInARow: 0,
      simplifyClicks: 3,
      idleSeconds: 0,
      fastAndCorrect: false,
      preferredMode,
    })?.message).toContain("shorter text");
  });

  it("does not adapt before a rule threshold is reached", () => {
    expect(adaptLesson({
      wrongInARow: 1,
      simplifyClicks: 1,
      idleSeconds: 15,
      fastAndCorrect: false,
      preferredMode,
    })).toBeNull();
  });
});
