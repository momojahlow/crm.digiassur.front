import { describe, expect, it } from "vitest";
import { getInsuranceProduct } from "./insurance-products";

const expectedCrmValues = ["0.50", "0.60", "0.70", "0.80", "0.90", "1.00", "1.20", "1.40"];

describe("Champ CRM des parcours Auto et Moto", () => {
  it.each(["auto", "moto"] as const)("configure taux_crm requis pour %s avec 1,00 par défaut", (slug) => {
    const crmField = getInsuranceProduct(slug)?.detailFields.find((field) => field.name === "taux_crm");
    expect(crmField).toMatchObject({ type: "select", required: true, defaultValue: "1.00" });
    expect(crmField?.options).toEqual(expectedCrmValues);
    expect(crmField?.optionLabels?.["1.00"]).toContain("valeur par défaut");
  });
});
