export type AutoQuoteEnergy = "Diesel" | "Essence" | "Electrique" | "Hybrid";
export type InsuranceDuration = "Annuelle" | "Semestrielle" | "Trimestrielle";
export type AutoOfferCode = "start" | "go" | "fast";
export type MotoCategory = 1 | 2 | 3 | 4 | 5;

export const AUTO_CRM_STEPS = [
  { value: 0.5, label: "Bonus maximal (-50 %)" },
  { value: 0.6, label: "Bonus -40 %" },
  { value: 0.7, label: "Bonus -30 %" },
  { value: 0.8, label: "Bonus -20 %" },
  { value: 0.9, label: "Bonus -10 %" },
  { value: 1.0, label: "Standard (Neutre)" },
  { value: 1.2, label: "Malus (+20 %)" },
  { value: 1.4, label: "Jeune conducteur / Malus (+40 %)" },
] as const;

export const DURATION_RATIOS: Record<InsuranceDuration, number> = {
  Annuelle: 1,
  Semestrielle: 0.54,
  Trimestrielle: 0.27,
};

export const MOTO_CATEGORIES: { code: MotoCategory; description: string; rcAnnual: number }[] = [
  { code: 1, description: "Vélomoteur ≤ 50 cm³ et ≤ 60 km/h", rcAnnual: 602 },
  { code: 2, description: "Vélomoteur ≤ 50 cm³ et > 60 km/h", rcAnnual: 1217 },
  { code: 3, description: "Deux roues, cylindrée de 50 à 125 cm³", rcAnnual: 1581 },
  { code: 4, description: "Deux roues, cylindrée ≥ 125 cm³", rcAnnual: 2216 },
  { code: 5, description: "Trois roues, cylindrée > 125 cm³", rcAnnual: 1883 },
];

const MOTO_RC_BY_CATEGORY: Record<MotoCategory, number> = {
  1: 602,
  2: 1217,
  3: 1581,
  4: 2216,
  5: 1883,
};

const roundMoney = (amount: number) => Math.round((amount + Number.EPSILON * Math.abs(amount)) * 100) / 100;

export function calculateAutoRcBase(energy: AutoQuoteEnergy, fiscalPower: number): number {
  if (!Number.isInteger(fiscalPower) || fiscalPower < 1) {
    throw new RangeError("La puissance fiscale doit être un entier positif.");
  }

  if (energy === "Diesel") {
    if (fiscalPower <= 4) return 1840;
    if (fiscalPower === 5) return 2238;
    if (fiscalPower <= 7) return 2429;
    return 3490;
  }

  if (fiscalPower <= 6) return 1840;
  if (fiscalPower <= 8) return 2238;
  if (fiscalPower <= 10) return 2429;
  return 3490;
}

export type AutoQuoteInput = {
  energy: AutoQuoteEnergy;
  fiscalPower: number;
  newValueDh: number;
  crm?: number;
  duration: InsuranceDuration;
};

export type AutoQuoteResult = {
  code: AutoOfferCode;
  label: string;
  rcBaseAnnual: number;
  crm: number;
  durationRatio: number;
  rc: number;
  gaAnnual: number;
  ga: number;
  details: { dr: number; pta: number; fireTheftGlass: number; collision: number; comprehensive: number };
  taxeRc: number;
  taxeGa: number;
  evcat: number;
  cnpac: 17;
  total: number;
};

export function calculateAutoQuotes(input: AutoQuoteInput): AutoQuoteResult[] {
  const { energy, fiscalPower, newValueDh, duration } = input;
  const crm = input.crm ?? 1;
  if (!Number.isFinite(newValueDh) || newValueDh <= 0) {
    throw new RangeError("La valeur à neuf doit être un montant positif.");
  }
  if (!Number.isFinite(crm) || crm < 0.5 || crm > 1.4) {
    throw new RangeError("Le CRM doit être compris entre 0,50 et 1,40.");
  }
  const durationRatio = DURATION_RATIOS[duration];
  if (durationRatio === undefined) throw new RangeError("La durée sélectionnée n’est pas valide.");

  const rcBaseAnnual = calculateAutoRcBase(energy, fiscalPower);
  const rc = rcBaseAnnual * crm * durationRatio;
  const cnpac = 17 as const;
  const definitions: { code: AutoOfferCode; label: string; details: AutoQuoteResult["details"] }[] = [
    { code: "start", label: "Start · RC seule", details: { dr: 0, pta: 0, fireTheftGlass: 0, collision: 0, comprehensive: 0 } },
    {
      code: "go",
      label: "Go · intermédiaire",
      details: { dr: 0, pta: 125, fireTheftGlass: 400, collision: newValueDh <= 200000 ? 350 : 500, comprehensive: 0 },
    },
    {
      code: "fast",
      label: "Fast · tous risques",
      details: {
        dr: 0,
        pta: 200,
        fireTheftGlass: 400,
        collision: 0,
        comprehensive: newValueDh <= 100000 ? 800
          : newValueDh <= 150000 ? 950
            : newValueDh <= 200000 ? 1275
              : newValueDh <= 300000 ? 1750
                : newValueDh <= 400000 ? 2450
                  : newValueDh <= 500000 ? 3150
                    : newValueDh * 0.007,
      },
    },
  ];

  return definitions.map(({ code, label, details }) => {
    const gaAnnual = details.dr + details.pta + details.fireTheftGlass + details.collision + details.comprehensive;
    const ga = gaAnnual * durationRatio;
    const taxeRc = rc * 0.165;
    const taxeGa = ga * 0.15;
    const evcat = rc * 0.045 + ga * 0.025;
    return {
      code,
      label,
      rcBaseAnnual,
      crm,
      durationRatio,
      rc,
      gaAnnual,
      ga,
      details,
      taxeRc,
      taxeGa,
      evcat,
      cnpac,
      total: roundMoney(rc + taxeRc + ga + taxeGa + evcat + cnpac),
    };
  });
}

export type MotoQuoteResult = {
  category: MotoCategory;
  rcAnnual: number;
  crm: number;
  rcAnnualAfterCrm: number;
  durationRatio: number;
  rcNet: number;
  defenseRecourse: 0;
  taxeRc: number;
  evcat: number;
  cnpac: 17;
  total: number;
};

export function calculateMotoQuote(category: MotoCategory, duration: InsuranceDuration, crm = 1): MotoQuoteResult {
  const rcAnnual = MOTO_RC_BY_CATEGORY[category];
  const durationRatio = DURATION_RATIOS[duration];
  if (rcAnnual === undefined || durationRatio === undefined) {
    throw new RangeError("La catégorie ou la durée sélectionnée n’est pas valide.");
  }
  if (!Number.isFinite(crm) || crm < 0.5 || crm > 1.4) {
    throw new RangeError("Le CRM doit être compris entre 0,50 et 1,40.");
  }

  const rcAnnualAfterCrm = roundMoney(rcAnnual * crm);
  const rcNet = roundMoney(rcAnnualAfterCrm * durationRatio);
  const taxeRc = roundMoney(rcNet * 0.165);
  const evcat = roundMoney(rcNet * 0.045);
  const cnpac = 17 as const;
  return {
    category,
    rcAnnual,
    crm,
    rcAnnualAfterCrm,
    durationRatio,
    rcNet,
    defenseRecourse: 0,
    taxeRc,
    evcat,
    cnpac,
    total: roundMoney(rcNet + taxeRc + evcat + cnpac),
  };
}
