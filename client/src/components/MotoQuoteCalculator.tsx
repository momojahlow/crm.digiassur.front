import { useMemo, useState } from "react";
import { Calculator, Info, ShieldCheck } from "lucide-react";
import { AUTO_CRM_STEPS, calculateMotoQuote, MOTO_CATEGORIES, type InsuranceDuration, type MotoCategory } from "@/lib/morocco-insurance-quotes";

const formatDh = (value: number) => `${new Intl.NumberFormat("fr-MA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} DH`;

export default function MotoQuoteCalculator() {
  const [category, setCategory] = useState<MotoCategory>(3);
  const [duration, setDuration] = useState<InsuranceDuration>("Annuelle");
  const [crmCoefficient, setCrmCoefficient] = useState(1);
  const quote = useMemo(() => calculateMotoQuote(category, duration, crmCoefficient), [category, duration, crmCoefficient]);
  const categoryLabel = MOTO_CATEGORIES.find((item) => item.code === category)?.description ?? "";

  return (
    <section className="moto-quote-section" id="moto-calculateur" aria-labelledby="moto-quote-title">
      <div className="page-width">
        <div className="moto-quote-heading">
          <div>
            <span className="section-kicker">Moto · calcul indicatif</span>
            <h2 id="moto-quote-title">Estimez votre formule RC + Défense &amp; Recours.</h2>
            <p>Choisissez la catégorie de votre moto et la durée indiquées sur votre demande d’assurance.</p>
          </div>
          <span className="moto-quote-heading-icon"><Calculator size={23} aria-hidden="true" /></span>
        </div>

        <div className="moto-quote-layout">
          <div className="moto-quote-controls">
            <label className="auto-estimator-control" htmlFor="moto-category">
              <span>Catégorie de puissance fiscale</span>
              <select id="moto-category" value={category} onChange={(event) => setCategory(Number(event.target.value) as MotoCategory)}>
                {MOTO_CATEGORIES.map((item) => <option key={item.code} value={item.code}>Catégorie {item.code} — {item.description}</option>)}
              </select>
              <small>Utilisez la catégorie correspondant aux documents de votre véhicule.</small>
            </label>
            <label className="auto-estimator-control" htmlFor="moto-crm">
              <span>Malus (coefficient CRM ACAPS)</span>
              <select id="moto-crm" value={crmCoefficient.toFixed(2)} onChange={(event) => setCrmCoefficient(Number(event.target.value))}>
                {AUTO_CRM_STEPS.map(({ value, label }) => <option key={value} value={value.toFixed(2)}>{value.toFixed(2)} — {label}{value === 1 ? " (valeur par défaut)" : ""}</option>)}
              </select>
              <small>Le CRM multiplie la RC de base avant durée et taxes; 1,00 est le taux neutre.</small>
            </label>
            <label className="auto-estimator-control" htmlFor="moto-duration">
              <span>Durée du contrat</span>
              <select id="moto-duration" value={duration} onChange={(event) => setDuration(event.target.value as InsuranceDuration)}>
                <option value="Annuelle">Annuelle (12 mois)</option>
                <option value="Semestrielle">Semestrielle (6 mois)</option>
                <option value="Trimestrielle">Trimestrielle (3 mois)</option>
              </select>
            </label>
            <p className="moto-category-note"><Info size={16} aria-hidden="true" /> Les plages de cylindrée communiquées pour les catégories 3 et 4 se chevauchent à 125 cm³. En cas de doute, faites confirmer la catégorie applicable par Digiassur ou l’assureur.</p>
          </div>

          <div className="moto-quote-result" aria-live="polite" aria-label="Résultat indicatif du calcul Moto">
            <div className="moto-quote-total">
              <span className="section-kicker">Prime Moto TTC indicative</span>
              <strong>{formatDh(quote.total)}</strong>
              <span>Catégorie {quote.category} · {duration.toLowerCase()} · CRM {quote.crm.toFixed(2).replace(".", ",")} · {categoryLabel}</span>
            </div>
            <dl className="moto-quote-breakdown">
              <div><dt>RC annuelle de base</dt><dd>{formatDh(quote.rcAnnual)}</dd></div>
              <div><dt>CRM appliqué à la RC</dt><dd>× {quote.crm.toFixed(2).replace(".", ",")}</dd></div>
              <div><dt>RC annuelle après CRM</dt><dd>{formatDh(quote.rcAnnualAfterCrm)}</dd></div>
              <div><dt>Coefficient de durée</dt><dd>× {quote.durationRatio.toFixed(2).replace(".", ",")}</dd></div>
              <div><dt>RC nette proratisée</dt><dd>{formatDh(quote.rcNet)}</dd></div>
              <div><dt>Défense &amp; Recours</dt><dd>Incluse · 0,00 DH</dd></div>
              <div><dt>Taxe RC · 16,5 %</dt><dd>{formatDh(quote.taxeRc)}</dd></div>
              <div><dt>EVCAT · 4,5 %</dt><dd>{formatDh(quote.evcat)}</dd></div>
              <div><dt>CNPAC · fixe, non proratisé</dt><dd>{formatDh(quote.cnpac)}</dd></div>
            </dl>
          </div>
        </div>

        <p className="moto-quote-disclaimer"><ShieldCheck size={16} aria-hidden="true" /> Calcul appliqué selon les règles et taux fournis pour cette démonstration; montant indicatif à confirmer avec Digiassur ou l’assureur. Ce résultat n’est pas un devis contractuel.</p>
      </div>
    </section>
  );
}
