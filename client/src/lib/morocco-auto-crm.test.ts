import { describe, expect, it } from "vitest";
import { calculateMoroccoAutoCrm } from "./morocco-auto-crm";

describe("calculateMoroccoAutoCrm", () => {
  it("returns the 0.90 bonus after 24 claim-free months when continuity is confirmed", () => {
    expect(calculateMoroccoAutoCrm({
      usage: "other",
      claimFreeMonths: 24,
      qualifiesFor24MonthBonus: true,
      materialClaimsLast12Months: 0,
      bodilyClaimsLast12Months: 0,
    }).coefficient).toBe(0.9);
  });

  it("keeps coefficient 1 when fewer than 24 claim-free months are reported", () => {
    expect(calculateMoroccoAutoCrm({
      usage: "other",
      claimFreeMonths: 23,
      qualifiesFor24MonthBonus: true,
      materialClaimsLast12Months: 0,
      bodilyClaimsLast12Months: 0,
    }).coefficient).toBe(1);
  });

  it("adds 0.20 for a material claim for other usage", () => {
    expect(calculateMoroccoAutoCrm({
      usage: "other",
      claimFreeMonths: 0,
      qualifiesFor24MonthBonus: false,
      materialClaimsLast12Months: 1,
      bodilyClaimsLast12Months: 0,
    }).coefficient).toBe(1.2);
  });

  it("adds 0.30 for a bodily claim for other usage", () => {
    expect(calculateMoroccoAutoCrm({
      usage: "other",
      claimFreeMonths: 0,
      qualifiesFor24MonthBonus: false,
      materialClaimsLast12Months: 0,
      bodilyClaimsLast12Months: 1,
    }).coefficient).toBe(1.3);
  });

  it("uses the lower statutory increases for passenger transport", () => {
    const material = calculateMoroccoAutoCrm({
      usage: "passenger-transport",
      claimFreeMonths: 0,
      qualifiesFor24MonthBonus: false,
      materialClaimsLast12Months: 1,
      bodilyClaimsLast12Months: 0,
    });
    const bodily = calculateMoroccoAutoCrm({
      usage: "passenger-transport",
      claimFreeMonths: 0,
      qualifiesFor24MonthBonus: false,
      materialClaimsLast12Months: 0,
      bodilyClaimsLast12Months: 1,
    });
    expect(material.coefficient).toBe(1.15);
    expect(bodily.coefficient).toBe(1.2);
  });

  it("caps the coefficient at 2.50", () => {
    const result = calculateMoroccoAutoCrm({
      usage: "other",
      claimFreeMonths: 0,
      qualifiesFor24MonthBonus: false,
      materialClaimsLast12Months: 0,
      bodilyClaimsLast12Months: 6,
    });
    expect(result.coefficient).toBe(2.5);
    expect(result.capApplied).toBe(true);
  });
});
