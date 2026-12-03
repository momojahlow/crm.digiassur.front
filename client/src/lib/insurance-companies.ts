export const INSURANCE_COMPANIES = [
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
] as const;

export type InsuranceCompanyCode = (typeof INSURANCE_COMPANIES)[number]["code"];
