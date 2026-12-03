import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, CarFront, Info, ShieldCheck } from "lucide-react";
import {
  submitAutoQuoteDraft,
  type AutoQuoteDraft,
  type AutoQuoteEnergy,
  type AutoQuoteSimulationReceipt,
} from "@/lib/auto-quote-api";
import { calculateMoroccoAutoCrm, type AutoClaimUsage } from "@/lib/morocco-auto-crm";
import { INSURANCE_COMPANIES, type InsuranceCompanyCode } from "@/lib/insurance-companies";

type FormValues = {
  energy: AutoQuoteEnergy | "";
  fiscalPower: string;
  vehicleValue: string;
  vehicleUsage: AutoClaimUsage;
  claimFreeMonths: string;
  qualifiesForBonus: boolean;
  materialClaims: string;
  bodilyClaims: string;
};

type ContactValues = {
  fullName: string;
  phone: string;
  email: string;
  preferredInsurerCode: InsuranceCompanyCode | "";
};

const initialValues: FormValues = {
  energy: "",
  fiscalPower: "",
  vehicleValue: "",
  vehicleUsage: "other",
  claimFreeMonths: "24",
  qualifiesForBonus: false,
  materialClaims: "0",
  bodilyClaims: "0",
};

const initialContact: ContactValues = {
  fullName: "",
  phone: "",
  email: "",
  preferredInsurerCode: "",
};

export default function AutoQuoteEstimator() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [contact, setContact] = useState<ContactValues>(initialContact);
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [receipt, setReceipt] = useState<AutoQuoteSimulationReceipt | null>(null);
  const [submissionError, setSubmissionError] = useState("");

  const crm = useMemo(() => {
    if (!submitted) return null;
    return calculateMoroccoAutoCrm({
      usage: values.vehicleUsage,
      claimFreeMonths: Number(values.claimFreeMonths),
      qualifiesFor24MonthBonus: values.qualifiesForBonus,
      materialClaimsLast12Months: Number(values.materialClaims),
      bodilyClaimsLast12Months: Number(values.bodilyClaims),
    });
  }, [submitted, values]);

  function update<Key extends keyof FormValues>(key: Key, value: FormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setSubmitted(false);
    setReceipt(null);
    setSubmissionError("");
  }

  function updateContact<Key extends keyof ContactValues>(key: Key, value: ContactValues[Key]) {
    setContact((current) => ({ ...current, [key]: value }));
    setReceipt(null);
    setSubmissionError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setReceipt(null);
    setSubmissionError("");
  }

  async function handleRequestSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!crm || !values.energy) return;

    setIsSending(true);
    setSubmissionError("");
    const draft: AutoQuoteDraft = {
      vehicle: {
        energy: values.energy,
        fiscalPower: Number(values.fiscalPower),
        estimatedNewValueDh: Number(values.vehicleValue),
        usage: values.vehicleUsage,
      },
      history: {
        claimFreeMonths: Number(values.claimFreeMonths),
        qualifiesFor24MonthBonus: values.qualifiesForBonus,
        materialClaimsLast12Months: Number(values.materialClaims),
        bodilyClaimsLast12Months: Number(values.bodilyClaims),
      },
      crm: { coefficient: crm.coefficient, indicative: true },
      contact: {
        fullName: contact.fullName.trim(),
        phone: contact.phone.trim(),
        ...(contact.email.trim() ? { email: contact.email.trim() } : {}),
      },
      ...(contact.preferredInsurerCode ? { preferredInsurerCode: contact.preferredInsurerCode } : {}),
    };

    try {
      const result = await submitAutoQuoteDraft(draft);
      setReceipt(result);
      setContact(initialContact);
    } catch {
      setSubmissionError("La simulation a échoué. Aucune donnée n’a été envoyée ni enregistrée.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="auto-estimator-section" id="estimer-auto" aria-labelledby="auto-estimator-title">
      <div className="page-width">
        <div className="auto-estimator-heading">
          <div>
            <span className="section-kicker">Auto · préparation de devis</span>
            <h2 id="auto-estimator-title">Préparez votre demande en moins de 2 minutes.</h2>
            <p>Quelques repères sur le véhicule et vos antécédents pour préparer une demande de cotation mieux renseignée.</p>
          </div>
          <span className="auto-estimator-time">Environ 2 minutes</span>
        </div>

        <div className="auto-estimator-alert" role="note">
          <Info size={18} aria-hidden="true" />
          <p><strong>Pas de prix inventé :</strong> les tarifs RC sont fixés par les assureurs et les options dépendent du contrat. Les barèmes transmis ne sont pas confirmés comme tarifs actuels. Cet outil prépare vos informations et indique un CRM indicatif; il ne calcule ni prime TTC ni devis contractuel.</p>
        </div>

        <div className="auto-estimator-layout">
          <form className="auto-estimator-form" onSubmit={handleSubmit}>
            <div className="auto-estimator-fields">
              <label className="auto-estimator-control">
                <span>Énergie <b aria-hidden="true">*</b></span>
                <select required value={values.energy} onChange={(event) => update("energy", event.target.value as FormValues["energy"])}>
                  <option value="">Choisir l’énergie</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Essence">Essence</option>
                  <option value="Electrique">Électrique</option>
                  <option value="Hybrid">Hybride</option>
                </select>
              </label>
              <label className="auto-estimator-control">
                <span>Puissance fiscale (CV) <b aria-hidden="true">*</b></span>
                <input required type="number" inputMode="numeric" min="1" step="1" placeholder="Ex. 6" value={values.fiscalPower} onChange={(event) => update("fiscalPower", event.target.value)} />
              </label>
              <label className="auto-estimator-control">
                <span>Valeur neuve approximative (DHS) <b aria-hidden="true">*</b></span>
                <input required type="number" inputMode="decimal" min="1" step="1000" placeholder="Ex. 180 000" value={values.vehicleValue} onChange={(event) => update("vehicleValue", event.target.value)} />
              </label>
              <label className="auto-estimator-control">
                <span>Usage du véhicule <b aria-hidden="true">*</b></span>
                <select value={values.vehicleUsage} onChange={(event) => update("vehicleUsage", event.target.value as AutoClaimUsage)}>
                  <option value="other">Usage courant (hors transport public de voyageurs)</option>
                  <option value="passenger-transport">Transport public de voyageurs</option>
                </select>
              </label>
              <label className="auto-estimator-control">
                <span>Mois assurés sans sinistre pertinent</span>
                <input type="number" inputMode="numeric" min="0" max="120" step="1" value={values.claimFreeMonths} onChange={(event) => update("claimFreeMonths", event.target.value)} />
                <small>Pour le bonus indicatif : 24 mois continus, avec au plus 30 jours d’interruption.</small>
              </label>
              <label className="auto-estimator-control">
                <span>Sinistres matériels pertinents · 12 derniers mois</span>
                <input type="number" inputMode="numeric" min="0" max="20" step="1" value={values.materialClaims} onChange={(event) => update("materialClaims", event.target.value)} />
                <small>À compter seulement si votre responsabilité peut être engagée.</small>
              </label>
              <label className="auto-estimator-control">
                <span>Sinistres corporels pertinents · 12 derniers mois</span>
                <input type="number" inputMode="numeric" min="0" max="20" step="1" value={values.bodilyClaims} onChange={(event) => update("bodilyClaims", event.target.value)} />
                <small>Comptez chaque sinistre une seule fois, même s’il comporte des dommages matériels.</small>
              </label>
              <label className="auto-estimator-checkbox">
                <input type="checkbox" checked={values.qualifiesForBonus} onChange={(event) => update("qualifiesForBonus", event.target.checked)} />
                <span>Je confirme une couverture continue (ou interruption unique ≤ 30 jours) pendant la période sans sinistre indiquée.</span>
              </label>
            </div>
            <div className="auto-estimator-submit-row">
              <p><ShieldCheck size={16} aria-hidden="true" /> Les champs restent dans votre navigateur : rien n’est envoyé ni stocké.</p>
              <button className="button button-orange auto-estimator-submit" type="submit"><CarFront size={17} aria-hidden="true" /> Voir mon repère CRM</button>
            </div>
          </form>

          <aside className="auto-estimator-aside" aria-label="Informations utiles pour une demande de cotation">
            <span className="auto-estimator-aside-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
            <span className="section-kicker">Repères fiables</span>
            <h3>Le prix final dépend du contrat.</h3>
            <p>La RC est tarifée par l’assureur. Les garanties complémentaires dépendent du produit, de leurs plafonds, franchises et conditions. Pour obtenir un prix ferme, demandez une cotation à l’assureur ou au courtier.</p>
            <a className="auto-estimator-call" href="tel:+212522368182">Appeler Digiassur : (+212) 522 36 81 82</a>
          </aside>
        </div>

        {crm && (
          <section className="auto-estimator-results" aria-labelledby="auto-estimator-results-title" aria-live="polite">
            <div className="auto-estimator-results-heading">
              <div><span className="section-kicker">Résultat indicatif, à confirmer</span><h3 id="auto-estimator-results-title">Votre repère CRM</h3></div>
              <span className="auto-estimator-result-period">Calcul local · sans envoi</span>
            </div>
            <div className="auto-estimator-crm-result">
              <div className="auto-estimator-crm-value"><span>Coefficient CRM indicatif</span><strong>{crm.coefficient.toFixed(2).replace(".", ",")}</strong></div>
              <div className="auto-estimator-crm-explanation">
                {crm.reason === "bonus" && <p>Repère calculé à 0,90 après au moins 24 mois de couverture sans sinistre pertinent, selon la règle indiquée dans l’arrêté n°1053-06.</p>}
                {crm.reason === "neutral" && <p>Repère neutre à 1,00 : les critères saisis ne suffisent pas à appliquer le bonus de 24 mois.</p>}
                {crm.reason === "claims" && <p>Repère calculé à partir de 1,00 avec les majorations indicatives applicables à l’usage déclaré, sur les sinistres signalés des 12 derniers mois.</p>}
                {crm.reason === "claims" && <p className="auto-estimator-crm-breakdown">Majoration matérielle : +{crm.materialIncrease.toFixed(2).replace(".", ",")} · corporelle : +{crm.bodilyIncrease.toFixed(2).replace(".", ",")}{crm.capApplied ? " · plafond 2,50 appliqué" : ""}</p>}
                <p><strong>À vérifier :</strong> ce calcul pédagogique ne confirme ni la responsabilité retenue ni le coefficient de votre police. L’assureur doit valider votre historique, l’usage et le CRM applicable.</p>
              </div>
            </div>
            <div className="auto-estimator-no-premium"><Info size={17} aria-hidden="true" /><p><strong>Aucune prime n’est affichée.</strong> La grille RC communiquée correspond à un barème historique; les tarifs actuels et les prix des garanties optionnelles doivent provenir d’une cotation en vigueur de l’assureur.</p></div>
            <a className="text-link auto-estimator-report-link" href="tel:+212522368182">Appeler Digiassur pour demander une cotation <ArrowRight size={15} /></a>

            <div className="auto-request-panel">
              <span className="section-kicker">Étape finale · envoi simulé</span>
              <h4>Préparer une demande de cotation</h4>
              <p>Indiquez comment vous contacter. Cette version simule le futur appel API : aucun appel réseau n’est effectué et aucune donnée n’est envoyée ou enregistrée.</p>
              {receipt ? (
                <div className="auto-request-success" role="status" aria-live="polite">
                  <strong>Simulation terminée — aucune demande réelle n’a été créée.</strong>
                  <span>Référence de test : {receipt.reference}</span>
                  <p>Votre nom et vos coordonnées ont été effacés de cette simulation.</p>
                </div>
              ) : (
                <form className="auto-estimator-form auto-request-form" onSubmit={handleRequestSubmit} aria-busy={isSending}>
                  <div className="auto-estimator-fields auto-request-fields">
                    <label className="auto-estimator-control" htmlFor="auto-contact-name">
                      <span>Nom et prénom <b aria-hidden="true">*</b></span>
                      <input id="auto-contact-name" required autoComplete="name" maxLength={120} value={contact.fullName} onChange={(event) => updateContact("fullName", event.target.value)} />
                    </label>
                    <label className="auto-estimator-control" htmlFor="auto-contact-phone">
                      <span>Téléphone <b aria-hidden="true">*</b></span>
                      <input id="auto-contact-phone" required type="tel" inputMode="tel" autoComplete="tel" minLength={9} maxLength={20} pattern="[+0-9 ()-]{9,20}" title="Saisissez un numéro de téléphone valide." placeholder="Ex. 06 12 34 56 78" value={contact.phone} onChange={(event) => updateContact("phone", event.target.value)} />
                    </label>
                    <label className="auto-estimator-control" htmlFor="auto-contact-email">
                      <span>E-mail (facultatif)</span>
                      <input id="auto-contact-email" type="email" inputMode="email" autoComplete="email" maxLength={254} value={contact.email} onChange={(event) => updateContact("email", event.target.value)} />
                    </label>
                    <label className="auto-estimator-control" htmlFor="auto-preferred-insurer">
                      <span>Compagnie souhaitée (facultatif)</span>
                      <select id="auto-preferred-insurer" value={contact.preferredInsurerCode} onChange={(event) => updateContact("preferredInsurerCode", event.target.value as ContactValues["preferredInsurerCode"])}>
                        <option value="">Je n’ai pas de préférence</option>
                        {INSURANCE_COMPANIES.map((company) => <option key={company.code} value={company.code}>{company.name} ({company.code})</option>)}
                      </select>
                      <small>Le choix est indicatif; disponibilité et garanties sont à confirmer.</small>
                    </label>
                  </div>
                  <div className="auto-estimator-submit-row">
                    <p><Info size={16} aria-hidden="true" /> Simulation locale uniquement : pas de transmission, de stockage ou de suivi réel.</p>
                    <button className="button button-orange auto-estimator-submit" type="submit" disabled={isSending}>
                      {isSending ? "Simulation en cours…" : "Simuler l’envoi à l’API"} <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                  {submissionError && <p className="auto-request-error" role="alert">{submissionError}</p>}
                </form>
              )}
            </div>
          </section>
        )}
        <p className="auto-estimator-source-note">Règle CRM résumée d’après l’article 19 de l’annexe I de l’arrêté n°1053-06, Bulletin officiel n°5436. <a href="/docs/regles-de-calcul-devis-auto-maroc.md">Consulter les règles et leurs sources</a>.</p>
      </div>
    </section>
  );
}
