import type { AutoClaimUsage } from "@/lib/morocco-auto-crm";
import type { InsuranceCompanyCode } from "@/lib/insurance-companies";
import type { AutoQuoteEnergy, InsuranceDuration } from "@/lib/morocco-insurance-quotes";
export type { AutoQuoteEnergy } from "@/lib/morocco-insurance-quotes";

export interface AutoQuoteDraft {
  vehicle: {
    energy: AutoQuoteEnergy;
    fiscalPower: number;
    estimatedNewValueDh: number;
    dateMec?: string;
    usage: AutoClaimUsage;
  };
  duration: InsuranceDuration;
  history: {
    claimFreeMonths: number;
    qualifiesFor24MonthBonus: boolean;
    materialClaimsLast12Months: number;
    bodilyClaimsLast12Months: number;
  };
  crm: {
    coefficient: number;
    indicative: true;
  };
  preferredInsurerCode?: InsuranceCompanyCode;
  contact: {
    fullName: string;
    phone: string;
    email?: string;
  };
}

export interface AutoQuoteSimulationReceipt {
  mode: "simulation";
  reference: string;
}

/**
 * Faux adaptateur d’API : ne fait aucun appel réseau et n’enregistre aucune donnée.
 * Remplacer le corps par le vrai POST lorsque l’endpoint sera disponible.
 */
export async function submitAutoQuoteDraft(
  _draft: AutoQuoteDraft
): Promise<AutoQuoteSimulationReceipt> {
  await new Promise<void>((resolve) => setTimeout(resolve, 650));
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return {
    mode: "simulation",
    reference: `SIM-AUTO-${Date.now().toString(36).toUpperCase()}-${suffix}`,
  };
}
