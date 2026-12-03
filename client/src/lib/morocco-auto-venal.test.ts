import { describe, expect, it } from "vitest";
import { calculateValeurVenale } from "./morocco-auto-venal";

const today = new Date(2025, 0, 15);

describe("calculateValeurVenale", () => {
  it("reproduit les cinq montants du cas obligatoire pour une valeur neuve de 200 000 DH", () => {
    expect(calculateValeurVenale(200000, "2025-01-15", today)).toBe(200000);
    expect(calculateValeurVenale(200000, "2024-01-15", today)).toBe(166826);
    expect(calculateValeurVenale(200000, "2023-01-15", today)).toBe(147872);
    expect(calculateValeurVenale(200000, "2020-07-15", today)).toBe(109381);
    expect(calculateValeurVenale(200000, "2020-01-15", today)).toBe(108000);
  });

  it("compte seulement les mois complets et ne décote pas une date future", () => {
    expect(calculateValeurVenale(200000, "2024-01-16", today)).toBe(calculateValeurVenale(200000, "2024-02-15", today));
    expect(calculateValeurVenale(200000, "2025-02-01", today)).toBe(200000);
  });

  it("retourne la valeur neuve si elle est non positive, ou si la date est absente/invalide", () => {
    expect(calculateValeurVenale(0, "2024-01-15", today)).toBe(0);
    expect(calculateValeurVenale(-5, "2024-01-15", today)).toBe(-5);
    expect(calculateValeurVenale(200000)).toBe(200000);
    expect(calculateValeurVenale(200000, "2024-02-30", today)).toBe(200000);
    expect(calculateValeurVenale(200000, "not-a-date", today)).toBe(200000);
  });
});
