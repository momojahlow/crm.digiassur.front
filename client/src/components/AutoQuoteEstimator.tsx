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
import { AUTO_CRM_STEPS, calculateAutoQuotes, type InsuranceDuration } from "@/lib/morocco-insurance-quotes";
import { calculateValeurVenale } from "@/lib/morocco-auto-venal";

type FormValues = {
  energy: AutoQuoteEnergy | "";
  fiscalPower: string;
  vehicleValue: string;
  dateMec: string;
  crmCoefficient: string;
  duration: InsuranceDuration;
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
  dateMec: "",
  crmCoefficient: "1.00",
  duration: "Annuelle",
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

const formatDh = (value: number) => `${new Intl.NumberFormat("fr-MA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} DH`;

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

  const quotes = useMemo(() => {
    if (!submitted || !values.energy) return null;
    return calculateAutoQuotes({
      energy: values.energy,
      fiscalPower: Number(values.fiscalPower),
      newValueDh: Number(values.vehicleValue),
      crm: Number(values.crmCoefficient),
      duration: values.duration,
    });
  }, [submitted, values]);

  const valeurVenale = useMemo(() => {
    if (!submitted || !values.vehicleValue) return null;
    const value = Number(values.vehicleValue);
    if (!Number.isFinite(value) || value <= 0) return null;
    return calculateValeurVenale(value, values.dateMec || undefined);
  }, [submitted, values.vehicleValue, values.dateMec]);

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
    if (!crm || !quotes || !values.energy) return;

    setIsSending(true);
    setSubmissionError("");
    const draft: AutoQuoteDraft = {
      vehicle: {
        energy: values.energy,
        fiscalPower: Number(values.fiscalPower),
        estimatedNewValueDh: Number(values.vehicleValue),
        usage: values.vehicleUsage,
        ...(values.dateMec ? { dateMec: values.dateMec } : {}),
      },
      duration: values.duration,
      history: {
        claimFreeMonths: Number(values.claimFreeMonths),
        qualifiesFor24MonthBonus: values.qualifiesForBonus,
        materialClaimsLast12Months: Number(values.materialClaims),
        bodilyClaimsLast12Months: Number(values.bodilyClaims),
      },
      crm: { coefficient: Number(values.crmCoefficient), indicative: true },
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
            <h2 id="auto-estimator-title">Estimez vos trois offres Auto en moins de 2 minutes.</h2>
            <p>Calculez un repère de prime pour Start, Go et Fast, puis préparez une demande de cotation.</p>
          </div>
          <span className="auto-estimator-time">Environ 2 minutes</span>
        </div>

        <div className="auto-estimator-alert" role="note">
          <Info size={18} aria-hidden="true" />
          <p><strong>Estimation indicative, non contractuelle :</strong> les montants suivent les règles de calcul transmises pour cette démonstration. Ils ne constituent pas un tarif actuel vérifié ni un devis d’assureur; faites confirmer les garanties, taxes et montants avant toute décision.</p>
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
                <span>Date de première mise en circulation</span>
                <input type="date" value={values.dateMec} onChange={(event) => update("dateMec", event.target.value)} />
                <small>Facultative; utilisée pour le calcul de la valeur vénale.</small>
              </label>
              <label className="auto-estimator-control">
                <span>Durée du contrat</span>
                <select value={values.duration} onChange={(event) => update("duration", event.target.value as InsuranceDuration)}>
                  <option value="Annuelle">Annuelle (12 mois)</option>
                  <option value="Semestrielle">Semestrielle (6 mois)</option>
                  <option value="Trimestrielle">Trimestrielle (3 mois)</option>
                </select>
              </label>
              <label className="auto-estimator-control">
                <span>Malus (Coefficient CRM ACAPS)</span>
                <select required value={values.crmCoefficient} onChange={(event) => update("crmCoefficient", event.target.value)}>
                  {AUTO_CRM_STEPS.map(({ value, label }) => <option key={value} value={value.toFixed(2)}>{value.toFixed(2)} — {label}{value === 1 ? " (valeur par défaut)" : ""}</option>)}
                </select>
                <small>Ce coefficient multiplie la RC de base : RC annuelle = RC de base × CRM.</small>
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
              <p><ShieldCheck size={16} aria-hidden="true" /> Le calcul reste dans votre navigateur : rien n’est envoyé ni stocké.</p>
              <button className="button button-orange auto-estimator-submit" type="submit"><CarFront size={17} aria-hidden="true" /> Calculer les 3 offres Auto</button>
            </div>
          </form>

          <aside className="auto-estimator-aside" aria-label="Informations utiles pour une demande de cotation">
            <span className="auto-estimator-aside-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
            <span className="section-kicker">Repères fiables</span>
            <h3>Une estimation, pas un devis.</h3>
            <p>Les primes affichées appliquent le barème transmis et les options Start, Go et Fast. Le tarif contractuel, les garanties, plafonds, franchises et conditions doivent être confirmés par l’assureur ou le courtier.</p>
            <a className="auto-estimator-call" href="tel:+212522368182">Appeler Digiassur : (+212) 522 36 81 82</a>
          </aside>
        </div>

        {crm && quotes && (
          <section className="auto-estimator-results" aria-labelledby="auto-estimator-results-title" aria-live="polite">
            <div className="auto-estimator-results-heading">
              <div><span className="section-kicker">Résultat indicatif, à confirmer</span><h3 id="auto-estimator-results-title">Vos trois primes Auto et votre repère CRM</h3></div>
              <span className="auto-estimator-result-period">Calcul local · sans envoi</span>
            </div>
            {valeurVenale !== null && <div className="auto-venal-result"><div><span className="section-kicker">Valeur vénale calculée</span><strong>{formatDh(valeurVenale)}</strong></div><p>{values.dateMec ? "Valeur indicative après décote mensuelle composée, avec plancher à 54 %." : "Date de mise en circulation non renseignée : valeur égale à la valeur neuve."}</p></div>}
            <div className="auto-quote-offers-grid" aria-label="Estimations des offres Start, Go et Fast">
              {quotes.map((quote) => (
                <article className={`auto-quote-offer-card auto-quote-offer-${quote.code}`} key={quote.code}>
                  <div className="auto-quote-offer-heading"><span>{quote.label}</span><span>{values.duration} · CRM {quote.crm.toFixed(2).replace(".", ",")}</span></div>
                  <strong className="auto-quote-total">{formatDh(quote.total)} <small>TTC</small></strong>
                  <dl>
                    <div><dt>RC nette</dt><dd>{formatDh(quote.rc)}</dd></div>
                    <div><dt>Garanties annexes</dt><dd>{formatDh(quote.ga)}</dd></div>
                    <div><dt>Taxe RC · 16,5 %</dt><dd>{formatDh(quote.taxeRc)}</dd></div>
                    <div><dt>Taxe GA · 15 %</dt><dd>{formatDh(quote.taxeGa)}</dd></div>
                    <div><dt>EVCAT</dt><dd>{formatDh(quote.evcat)}</dd></div>
                    <div><dt>CNPAC · fixe</dt><dd>{formatDh(quote.cnpac)}</dd></div>
                  </dl>
                  <p className="auto-quote-guarantees">PTA {formatDh(quote.details.pta)} · Incendie/Vol/BDG {formatDh(quote.details.fireTheftGlass)} · DC {formatDh(quote.details.collision)} · TC {formatDh(quote.details.comprehensive)} par an</p>
                </article>
              ))}
            </div>
            <div className="auto-estimator-crm-result">
              <div className="auto-estimator-crm-value"><span>Repère CRM calculé depuis l’historique (distinct du CRM tarifaire saisi)</span><strong>{crm.coefficient.toFixed(2).replace(".", ",")}</strong></div>
              <div className="auto-estimator-crm-explanation">
                {crm.reason === "bonus" && <p>Repère calculé à 0,90 après au moins 24 mois de couverture sans sinistre pertinent, selon la règle indiquée dans l’arrêté n°1053-06.</p>}
                {crm.reason === "neutral" && <p>Repère neutre à 1,00 : les critères saisis ne suffisent pas à appliquer le bonus de 24 mois.</p>}
                {crm.reason === "claims" && <p>Repère calculé à partir de 1,00 avec les majorations indicatives applicables à l’usage déclaré, sur les sinistres signalés des 12 derniers mois.</p>}
                {crm.reason === "claims" && <p className="auto-estimator-crm-breakdown">Majoration matérielle : +{crm.materialIncrease.toFixed(2).replace(".", ",")} · corporelle : +{crm.bodilyIncrease.toFixed(2).replace(".", ",")}{crm.capApplied ? " · plafond 2,50 appliqué" : ""}</p>}
                <p><strong>À vérifier :</strong> ce calcul pédagogique ne confirme ni la responsabilité retenue ni le coefficient de votre police. L’assureur doit valider votre historique, l’usage et le CRM applicable.</p>
              </div>
            </div>
            <div className="auto-estimator-no-premium"><Info size={17} aria-hidden="true" /><p><strong>À confirmer avant souscription.</strong> Le calcul utilise la valeur neuve pour les seuils DC/TC; la valeur vénale affichée est un repère distinct. Validez le CRM, les garanties, les taxes et la prime avec un assureur.</p></div>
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
