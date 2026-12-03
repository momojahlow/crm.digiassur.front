import { useEffect, useState } from "react";
import { ArrowRight, Headphones, MessageCircle, Phone, ShieldCheck, X } from "lucide-react";
import { Link } from "wouter";

type HelpTopic = "auto" | "quote" | "privacy" | "human";

const answers: Record<HelpTopic, { question: string; answer: string }> = {
  auto: {
    question: "Comment obtenir une estimation Auto ?",
    answer: "Utilisez le calculateur Auto sur l’accueil ou la page Auto. Il estime Start, Go et Fast selon les règles de cette démonstration; faites confirmer le montant et les garanties par Digiassur ou l’assureur.",
  },
  quote: {
    question: "Le montant affiché est-il un devis ferme ?",
    answer: "Le montant affiché est un repère calculé à partir des règles de cette démonstration, pas un devis ferme ni un tarif actuel vérifié. Une cotation doit être confirmée par Digiassur ou l’assureur.",
  },
  privacy: {
    question: "Mes informations sont-elles envoyées ?",
    answer: "Non. Les réponses saisies dans le préparateur restent dans votre navigateur et ne sont ni transmises ni enregistrées par cette démonstration.",
  },
  human: {
    question: "Puis-je parler à un conseiller ?",
    answer: "Ce widget est un assistant automatisé à réponses prédéfinies; aucun conseiller n’est connecté. Le formulaire de contact de cette démo n’envoie rien. Pour parler à quelqu’un, appelez directement le numéro Digiassur.",
  },
};

export default function HelpWidget() {
  const [open, setOpen] = useState(false);
  const [activeTopic, setActiveTopic] = useState<HelpTopic | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="help-widget-root">
      {open && (
        <section className="help-widget-panel" id="help-widget-panel" role="dialog" aria-modal="false" aria-labelledby="help-widget-title">
          <div className="help-widget-header">
            <span className="help-widget-avatar"><Headphones size={20} aria-hidden="true" /></span>
            <div><strong id="help-widget-title">Aide Digiassur</strong><small><ShieldCheck size={12} aria-hidden="true" /> Assistant automatisé · pas de conseiller connecté</small></div>
            <button className="help-widget-close" type="button" aria-label="Fermer l’aide" onClick={() => setOpen(false)}><X size={19} /></button>
          </div>
          <div className="help-widget-body">
            <p className="help-widget-greeting">Bonjour. Choisissez votre question pour obtenir une réponse immédiate.</p>
            <div className="help-widget-topics">
              {(Object.keys(answers) as HelpTopic[]).map((topic) => (
                <button key={topic} className={`help-widget-topic${activeTopic === topic ? " is-active" : ""}`} type="button" aria-pressed={activeTopic === topic} onClick={() => setActiveTopic(topic)}>{answers[topic].question}</button>
              ))}
            </div>
            {activeTopic && <div className="help-widget-answer" role="status"><strong>{answers[activeTopic].question}</strong><p>{answers[activeTopic].answer}</p></div>}
          </div>
          <div className="help-widget-footer">
            <a className="help-widget-phone" href="tel:+212522368182"><Phone size={15} aria-hidden="true" /> Appeler Digiassur</a>
            <Link href="/contactez-nous" className="help-widget-contact" onClick={() => setOpen(false)}>Formulaire démo <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        </section>
      )}
      <button className={`help-widget-trigger${open ? " is-open" : ""}`} type="button" aria-expanded={open} aria-controls="help-widget-panel" onClick={() => setOpen((current) => !current)}>
        {open ? <X size={21} aria-hidden="true" /> : <MessageCircle size={20} aria-hidden="true" />}
        <span>{open ? "Fermer" : "Besoin d’aide ?"}</span>
      </button>
    </div>
  );
}
