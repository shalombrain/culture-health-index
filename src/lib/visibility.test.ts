import { describe, expect, it } from "vitest";
import { resultsVisible } from "@/lib/visibility";

describe("resultsVisible", () => {
  const open = (teamSize: number) => ({ status: "open" as const, teamSize });
  const closed = (teamSize: number) => ({ status: "closed" as const, teamSize });

  it("hides results while open and the team hasn't all answered", () => {
    expect(resultsVisible(open(18), 5)).toBe(false);
    expect(resultsVisible(open(18), 17)).toBe(false);
  });
  it("shows results once everyone in the team size has answered", () => {
    expect(resultsVisible(open(18), 18)).toBe(true);
  });
  it("shows results once closed with enough responses", () => {
    expect(resultsVisible(closed(18), 5)).toBe(true);
  });
  it("never shows results below the minimum, even when closed", () => {
    expect(resultsVisible(closed(18), 4)).toBe(false);
    expect(resultsVisible(open(3), 3)).toBe(false);
  });
});
