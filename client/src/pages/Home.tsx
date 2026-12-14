import { ArrowRight, CarFront, HeartPulse, House, Plane, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import DigiassurFooter from "@/components/DigiassurFooter";
import DigiassurHeader from "@/components/DigiassurHeader";
import DigiassurHero from "@/components/DigiassurHero";
import AutoQuoteEstimator from "@/components/AutoQuoteEstimator";
import InsuranceExplorer from "@/components/InsuranceExplorer";
import InsuranceSelectionGuide from "@/components/InsuranceSelectionGuide";
import TrustSection from "@/components/TrustSection";
import { INSURANCES } from "@/lib/insurance-products";
import "./digiassur.css";

const demonstrations = [
  { slug: "auto", title: "Auto", text: "Parcourez les informations sur le véhicule, son année et son usage.", icon: CarFront },
  { slug: "habitation", title: "Habitation", text: "Découvrez les renseignements utiles sur le logement et votre statut.", icon: House },
  { slug: "voyage", title: "Voyage", text: "Explorez les étapes liées à la destination, aux dates et aux voyageurs.", icon: Plane },
] as const;

const comparisonChecks = [
  { number: "01", title: "Garanties et exclusions", text: "Que couvre l’offre — et dans quels cas ne s’applique-t-elle pas ?" },
  { number: "02", title: "Franchise et plafonds", text: "Que peut-il rester à votre charge, et jusqu’à quel montant êtes-vous indemnisé ?" },
  { number: "03", title: "Coût total", text: "Quel montant payez-vous, à quelle fréquence et pour quels services ?" },
];

export default function Home() {
  return (
    <div className="digiassur-site home-page">
      <DigiassurHeader />
      <main>
        <DigiassurHero />
        <section className="home-intro page-width" aria-labelledby="home-intro-title">
          <div className="home-intro-copy">
            <span className="section-kicker">Des repères avant de choisir</span>
            <h2 id="home-intro-title">Les bons réflexes pour comparer.</h2>
            <p>Ne regardez pas seulement le prix : vérifiez ce qui est couvert, ce qui peut rester à votre charge et le coût total du contrat.</p>
          </div>
          <aside className="home-intro-checklist" aria-labelledby="home-intro-checklist-title">
            <div className="home-intro-card-heading">
              <span className="home-intro-card-mark"><ShieldCheck size={21} aria-hidden="true" /></span>
              <div><span className="home-intro-card-kicker">Votre mini-checklist</span><h3 id="home-intro-checklist-title">3 points à vérifier</h3></div>
              <span className="home-intro-card-count">AVANT DE CHOISIR</span>
            </div>
            <ol className="home-intro-checks">
              {comparisonChecks.map(({ number, title, text }) => (
                <li key={number}>
                  <span className="home-intro-check-number">{number}</span>
                  <div><h4>{title}</h4><p>{text}</p></div>
                  <ShieldCheck size={17} aria-hidden="true" />
                </li>
              ))}
            </ol>
            <div className="home-intro-auto">
              <span className="home-intro-auto-icon"><CarFront size={19} aria-hidden="true" /></span>
              <div><strong>Vous avez déjà des offres Auto ?</strong><p>Comparez jusqu’à trois propositions reçues.</p></div>
              <Link href="/comparateur-auto" className="home-intro-auto-link">Comparer mes offres <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <p className="home-intro-note">Les conditions écrites dans chaque contrat restent la référence.</p>
          </aside>
        </section>
        <InsuranceExplorer />
        <AutoQuoteEstimator />
        <InsuranceSelectionGuide />
        <section className="simulations-section" id="simulations" aria-labelledby="simulations-title">
          <div className="page-width">
            <div className="section-heading">
              <div><span className="section-kicker">Pour découvrir les étapes</span><h2 id="simulations-title">Parcours de démonstration</h2></div>
              <p>Ces formulaires illustrent les informations à préparer. Ils ne calculent pas de tarif, ne constituent pas un devis et ne transmettent aucune demande.</p>
            </div>
            <div className="simulations-grid">
              {demonstrations.map(({ slug, title, text, icon: Icon }) => (
                <article className="simulation-card" key={slug}>
                  <span className="simulation-card-icon"><Icon size={25} /></span>
                  <span className="simulation-card-kicker">Démonstration · {INSURANCES.find((item) => item.slug === slug)?.name}</span>
                  <h3>Parcours {title}</h3>
                  <p>{text}</p>
                  <Link href={`/devis/${slug}`} className="text-link">Voir les étapes <ArrowRight size={15} /></Link>
                </article>
              ))}
            </div>
            <p className="demo-privacy-note"><ShieldCheck size={16} aria-hidden="true" /> Les réponses restent dans cette démonstration locale; elles ne sont ni envoyées ni enregistrées.</p>
          </div>
        </section>
        <TrustSection />
        <section className="home-cta" aria-labelledby="home-cta-title">
          <div className="page-width home-cta-inner">
            <div>
              <span className="section-kicker">À vos côtés</span>
              <h2 id="home-cta-title">Vous hésitez entre plusieurs protections ?</h2>
              <p>Commencez par comparer les garanties, leurs limites, les franchises et les modalités de chaque offre.</p>
            </div>
            <Link className="button button-orange" href="#nos-assurances">Choisir un besoin <ArrowRight size={16} /></Link>
            <span className="cta-watermark"><ShieldCheck size={110} aria-hidden="true" /></span>
          </div>
        </section>
      </main>
      <DigiassurFooter />
    </div>
  );
}
