import { afterEach, describe, expect, it, vi } from "vitest";
import { submitAutoQuoteDraft, type AutoQuoteDraft } from "./auto-quote-api";

const sampleDraft: AutoQuoteDraft = {
  vehicle: {
    energy: "Diesel",
    fiscalPower: 6,
    estimatedNewValueDh: 180000,
    usage: "other",
  },
  duration: "Annuelle",
  history: {
    claimFreeMonths: 24,
    qualifiesFor24MonthBonus: true,
    materialClaimsLast12Months: 0,
    bodilyClaimsLast12Months: 0,
  },
  crm: { coefficient: 0.9, indicative: true },
  contact: { fullName: "Test", phone: "0612345678" },
};

describe("Auto quote API simulation", () => {
  afterEach(() => vi.useRealTimers());

  it("returns a clearly marked simulation receipt", async () => {
    vi.useFakeTimers();
    const pending = submitAutoQuoteDraft(sampleDraft);
    await vi.advanceTimersByTimeAsync(650);
    const receipt = await pending;

    expect(receipt.mode).toBe("simulation");
    expect(receipt.reference).toMatch(/^SIM-AUTO-/);
  });
});
