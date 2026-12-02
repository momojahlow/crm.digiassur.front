/**
 * CRM d'indication fondé sur l'article 19 de l'annexe I de l'arrêté marocain
 * n°1053-06 (BO n°5436). Ce module ne calcule pas de prime d'assurance.
 * Une validation de l'assureur reste nécessaire pour les situations réelles.
 */
export type AutoClaimUsage = "other" | "passenger-transport";

export interface MoroccoCrmInput {
  usage: AutoClaimUsage;
  claimFreeMonths: number;
  qualifiesFor24MonthBonus: boolean;
  materialClaimsLast12Months: number;
  bodilyClaimsLast12Months: number;
}

export interface MoroccoCrmResult {
  coefficient: number;
  reason: "bonus" | "claims" | "neutral";
  materialIncrease: number;
  bodilyIncrease: number;
  capApplied: boolean;
}

function safeCount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

/**
 * Coefficient indicatif selon les données déclarées:
 * - 0,9 après 24 mois de couverture sans sinistre pertinent, avec interruption ≤ 30 jours;
 * - si sinistres pertinents sur les 12 derniers mois: 1 + majorations fixes, plafonné à 2,5;
 * - sinon: 1.
 * Les sinistres partiellement responsables ou susceptibles d'engager la responsabilité
 * doivent être validés par l'assureur. Un sinistre corporel est saisi dans une seule catégorie.
 */
export function calculateMoroccoAutoCrm(input: MoroccoCrmInput): MoroccoCrmResult {
  const materialClaims = safeCount(input.materialClaimsLast12Months);
  const bodilyClaims = safeCount(input.bodilyClaimsLast12Months);
  const hasRecentRelevantClaims = materialClaims + bodilyClaims > 0;

  if (!hasRecentRelevantClaims && input.qualifiesFor24MonthBonus && input.claimFreeMonths >= 24) {
    return {
      coefficient: 0.9,
      reason: "bonus",
      materialIncrease: 0,
      bodilyIncrease: 0,
      capApplied: false,
    };
  }

  if (!hasRecentRelevantClaims) {
    return {
      coefficient: 1,
      reason: "neutral",
      materialIncrease: 0,
      bodilyIncrease: 0,
      capApplied: false,
    };
  }

  const passengerTransport = input.usage === "passenger-transport";
  const materialPerClaim = passengerTransport ? 0.15 : 0.2;
  const bodilyPerClaim = passengerTransport ? 0.2 : 0.3;
  const materialIncrease = materialClaims * materialPerClaim;
  const bodilyIncrease = bodilyClaims * bodilyPerClaim;
  const unbounded = 1 + materialIncrease + bodilyIncrease;
  const coefficient = Math.min(2.5, unbounded);

  return {
    coefficient: Number(coefficient.toFixed(2)),
    reason: "claims",
    materialIncrease: Number(materialIncrease.toFixed(2)),
    bodilyIncrease: Number(bodilyIncrease.toFixed(2)),
    capApplied: unbounded > 2.5,
  };
}
