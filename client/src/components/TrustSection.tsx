import { HeartHandshake, Headphones, ShieldCheck } from "lucide-react";
import { INSURANCE_COMPANIES } from "@/lib/insurance-companies";

const promises = [
  { title: "Des repères lisibles", text: "Comprendre garanties, limites et exclusions avant de choisir.", icon: ShieldCheck },
  { title: "Un accompagnement humain", text: "Une équipe à l’écoute pour vous guider dans vos démarches.", icon: HeartHandshake },
  { title: "Une relation de proximité", text: "Digiassur, courtier digital basé à Casablanca.", icon: Headphones },
];

export default function TrustSection() {
  return (
    <>
      <section className="partners-section" aria-label="Référentiel des compagnies et organismes d’assurance communiqué par Digiassur">
        <div className="page-width">
          <div className="partners-heading">
            <span className="section-kicker">Référentiel communiqué</span>
            <h2>Compagnies & organismes référencés</h2>
            <p>Les noms et codes ci-dessous sont ceux fournis par Digiassur. La disponibilité d’une offre Auto et le statut de partenaire sont à confirmer selon votre demande.</p>
          </div>
          <div className="company-reference-grid">
            {INSURANCE_COMPANIES.map((company) => (
              <article className="company-reference-card" key={company.code}>
                <span className="company-reference-name">{company.name}</span>
                <code>{company.code}</code>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="promise-section" aria-label="Repères pour choisir son assurance">
        <div className="page-width promise-grid">{promises.map(({ title, text, icon: Icon }) => <article className="promise-card" key={title}><span className="promise-icon"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
    </>
  );
}
