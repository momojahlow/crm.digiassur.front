import { describe, expect, it } from "vitest";
import { AUTO_CRM_STEPS, calculateAutoQuotes, calculateAutoRcBase, calculateMotoQuote, MOTO_CATEGORIES } from "./morocco-insurance-quotes";

describe("Calcul des trois offres Auto", () => {
  it("reproduit les trois primes du cas Auto fourni", () => {
    const [start, go, fast] = calculateAutoQuotes({ energy: "Diesel", fiscalPower: 6, newValueDh: 140000, crm: 1, duration: "Annuelle" });
    expect(start.total).toBe(2956.09);
    expect(go.gaAnnual).toBe(875);
    expect(go.total).toBe(3984.22);
    expect(fast.gaAnnual).toBe(1550);
    expect(fast.total).toBe(4777.34);
  });

  it("applique exactement les tranches RC selon le carburant", () => {
    expect(calculateAutoRcBase("Diesel", 4)).toBe(1840);
    expect(calculateAutoRcBase("Diesel", 5)).toBe(2238);
    expect(calculateAutoRcBase("Diesel", 6)).toBe(2429);
    expect(calculateAutoRcBase("Diesel", 8)).toBe(3490);
    expect(calculateAutoRcBase("Essence", 6)).toBe(1840);
    expect(calculateAutoRcBase("Electrique", 7)).toBe(2238);
    expect(calculateAutoRcBase("Hybrid", 9)).toBe(2429);
    expect(calculateAutoRcBase("Essence", 11)).toBe(3490);
  });

  it("offre les huit paliers CRM demandés et applique chacun à la RC de base", () => {
    expect(AUTO_CRM_STEPS.map(({ value }) => value)).toEqual([0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.4]);
    for (const { value } of AUTO_CRM_STEPS) {
      const [start] = calculateAutoQuotes({ energy: "Diesel", fiscalPower: 6, newValueDh: 140000, crm: value, duration: "Annuelle" });
      expect(start.rc).toBeCloseTo(2429 * value, 10);
    }
  });

  it("applique le CRM et le ratio aux RC/GA, mais garde le CNPAC à 17 DH", () => {
    const [, go] = calculateAutoQuotes({ energy: "Diesel", fiscalPower: 6, newValueDh: 140000, crm: 0.9, duration: "Semestrielle" });
    expect(go.rc).toBeCloseTo(2429 * 0.9 * 0.54, 10);
    expect(go.ga).toBe(875 * 0.54);
    expect(go.cnpac).toBe(17);
  });

  it("applique les seuils GO et FAST, y compris le taux de 0,70 % au-delà de 500 000 DH", () => {
    expect(calculateAutoQuotes({ energy: "Essence", fiscalPower: 6, newValueDh: 200000, duration: "Annuelle" })[1].details.collision).toBe(350);
    expect(calculateAutoQuotes({ energy: "Essence", fiscalPower: 6, newValueDh: 200001, duration: "Annuelle" })[1].details.collision).toBe(500);
    const tiers = [
      [100000, 800], [100001, 950], [150000, 950], [150001, 1275],
      [200001, 1750], [300001, 2450], [400001, 3150], [500001, 3500.007],
    ] as const;
    for (const [newValueDh, expected] of tiers) {
      expect(calculateAutoQuotes({ energy: "Essence", fiscalPower: 6, newValueDh, duration: "Annuelle" })[2].details.comprehensive).toBe(expected);
    }
  });

  it("rejette les entrées hors des limites prévues", () => {
    expect(() => calculateAutoQuotes({ energy: "Diesel", fiscalPower: 6, newValueDh: 140000, crm: 1.41, duration: "Annuelle" })).toThrow(RangeError);
    expect(() => calculateAutoQuotes({ energy: "Diesel", fiscalPower: 0, newValueDh: 140000, duration: "Annuelle" })).toThrow(RangeError);
  });
});

describe("Calcul du devis Moto RC + Défense & Recours", () => {
  it("reproduit le cas Moto catégorie 3 fourni, avec arrondi de chaque taxe", () => {
    const result = calculateMotoQuote(3, "Annuelle");
    expect(result.crm).toBe(1);
    expect(result.rcNet).toBe(1581);
    expect(result.rcAnnualAfterCrm).toBe(1581);
    expect(result.taxeRc).toBe(260.87);
    expect(result.evcat).toBe(71.15);
    expect(result.cnpac).toBe(17);
    expect(result.defenseRecourse).toBe(0);
    expect(result.total).toBe(1930.02);
  });

  it("applique le CRM à la RC annuelle avant les taxes", () => {
    const result = calculateMotoQuote(3, "Annuelle", 0.5);
    expect(result.rcAnnual).toBe(1581);
    expect(result.crm).toBe(0.5);
    expect(result.rcAnnualAfterCrm).toBe(790.5);
    expect(result.rcNet).toBe(790.5);
    expect(result.taxeRc).toBe(130.43);
    expect(result.evcat).toBe(35.57);
    expect(result.total).toBe(973.5);
  });

  it("couvre les cinq catégories et garde le timbre non proratisé", () => {
    expect(MOTO_CATEGORIES.map(({ rcAnnual }) => rcAnnual)).toEqual([602, 1217, 1581, 2216, 1883]);
    const halfYear = calculateMotoQuote(3, "Semestrielle");
    expect(halfYear.rcNet).toBe(853.74);
    expect(halfYear.cnpac).toBe(17);
    expect(halfYear.total).toBe(1050.03);
  });

  it("rejette un coefficient CRM hors de la plage autorisée", () => {
    expect(() => calculateMotoQuote(3, "Annuelle", 1.41)).toThrow(RangeError);
  });
});
