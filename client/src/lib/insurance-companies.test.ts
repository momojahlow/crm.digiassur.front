import { describe, expect, it } from "vitest";
import { INSURANCE_COMPANIES } from "./insurance-companies";

describe("Référentiel des compagnies d’assurance", () => {
  it("contient exactement les 18 noms et codes fournis, dans l’ordre communiqué", () => {
    expect(INSURANCE_COMPANIES).toEqual([
      { name: "ATLANTA SANAD", code: "ATL" },
      { name: "Wafa Assurance", code: "WAF" },
      { name: "RMA", code: "RMA" },
      { name: "Sanlam", code: "SAN" },
      { name: "Africa first assistance", code: "AFA" },
      { name: "Axa Assurance", code: "AXA" },
      { name: "Marocaine Vie", code: "MVIE" },
      { name: "MCMA", code: "MCMA" },
      { name: "Allianz Assurance Maroc", code: "ALZ" },
      { name: "MAMDA", code: "MAMDA" },
      { name: "CAT", code: "CAT" },
      { name: "Maroc Assistance internationale", code: "MAI" },
      { name: "MATU", code: "MATU" },
      { name: "Wafa IMA Assistance", code: "WIMA" },
      { name: "Euler Hermes ACMAR", code: "EHAC" },
      { name: "Axa Assistance", code: "AXA_ASS" },
      { name: "RMA Assistance", code: "RMA_ASS" },
      { name: "Autre", code: "AUTRE" },
    ]);
  });

  it("garde des codes uniques et exploitables comme valeurs de formulaire", () => {
    const codes = INSURANCE_COMPANIES.map((company) => company.code);
    expect(codes).toHaveLength(18);
    expect(new Set(codes).size).toBe(18);
    expect(codes.every((code) => code.trim().length > 0)).toBe(true);
  });
});
