import React, { useMemo } from "react";
import { FileCheck2, Lock, Scale, ShieldCheck } from "lucide-react";
import type { PageId } from "../components/Navbar";
import { PageWithToc } from "../components/PageTocRail";
import { useI18n } from "../i18n/I18nContext";

export const PrivacyPage: React.FC<{ onNavigate: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale } = useI18n();

  const sections = [
    {
      id: "privacy-forms",
      icon: Lock,
      color: "text-forest",
      title: locale === "fr" ? "Données de formulaires (Collaborer & Hub)" : "Form Data (Collaborate & Hub)",
      body:
        locale === "fr"
          ? "Les informations transmises via les formulaires (nom, email, organisation, lien de dépôt ou motivation) servent exclusivement à répondre à votre demande de collaboration ou à examiner votre soumission communautaire. Elles ne sont jamais vendues ni cédées à des tiers. Vous pouvez demander leur suppression à tout moment."
          : "Details submitted through our forms (name, email, affiliation, repository link, or message) are used solely to reply to your collaboration request or review your Hub submission. They are never sold or shared with third parties, and you may request deletion at any time.",
    },
    {
      id: "privacy-voice",
      icon: ShieldCheck,
      color: "text-tealbrand",
      title: locale === "fr" ? "Voix, transcriptions anonymisées & zéro clonage" : "Voice, Anonymized Transcripts & Zero Cloning",
      body:
        locale === "fr"
          ? "Sur la démo vocale R&D, vous gardez la main en deux choix simples : les échanges texte et transcriptions anonymisés (sans compte ni IP, avec masquage automatique des emails, téléphones, adresses IP et numéros de carte) sont activés par défaut pour corriger les erreurs de l'assistant, et désactivables en un clic (0 écriture disque si décoché). Les enregistrements audio de votre voix restent strictement opt-in (décochés par défaut) avec un engagement absolu zéro clonage : ils ne servent jamais à cloner, imiter ou modifier votre voix, uniquement à améliorer la reconnaissance du Lingala. Vous pouvez aussi supprimer votre session à tout moment via le bouton « Effacer »."
          : "On the R&D voice demo, you stay in control with two simple choices: anonymized text exchanges and transcripts (no account or IP, with automatic masking of emails, phone numbers, IP addresses, and card numbers) are enabled by default to help diagnose assistant errors, and can be disabled in one click (0 disk writes when unchecked). Raw voice audio recordings remain strictly opt-in (unchecked by default) with an absolute zero-cloning guarantee: never used to clone, imitate, or alter your voice, solely to improve Lingala speech recognition. You can also delete your session anytime via the \"Delete\" button.",
    },
    {
      id: "privacy-licenses",
      icon: Scale,
      color: "text-ochre",
      title: locale === "fr" ? "Licences open-source & cadre non commercial V1" : "Open-Source Licenses & Non-Commercial V1 Scope",
      body:
        locale === "fr"
          ? "Le prototype vocal V1 (Lingala) est une démonstration R&D non commerciale intégrant des briques open-source dont certaines sont sous licence non commerciale (ex. NLLB-200 CC-BY-NC 4.0 ; se référer également aux cartes modèles Sunbird ASR et UBC-NLP Simba-TTS). Nos prochaines briques (V2 Fang fine-tunée et Sprint 2 OCR) ciblent des bases permissives (Apache 2.0 / MIT)."
          : "The V1 voice prototype (Lingala) is a non-commercial R&D demonstration combining open-source components, some under non-commercial licenses (e.g., NLLB-200 CC-BY-NC 4.0; see also Sunbird ASR and UBC-NLP Simba-TTS model cards). Our upcoming modules (V2 fine-tuned Fang and Sprint 2 OCR) target permissive Apache 2.0 / MIT bases.",
    },
    {
      id: "privacy-limits",
      icon: FileCheck2,
      color: "text-forest",
      title: locale === "fr" ? "Limites & contrôle humain" : "Limits & Human Oversight",
      body:
        locale === "fr"
          ? "Les réponses générées sur les thèmes de santé ou de démarches administratives sont informatives et ne remplacent jamais l'avis d'un professionnel de santé ou d'une autorité officielle. L'évaluation continue avec des locuteurs natifs reste obligatoire avant tout usage critique."
          : "Generated answers on health symptoms or civic procedures are purely informational and never replace a qualified healthcare worker or official authority. Ongoing evaluation with native speakers remains mandatory before any critical deployment.",
    },
  ];

  const tocSections = useMemo(
    () => sections.map((s) => ({ id: s.id, label: s.title })),
    [locale]
  );

  return (
    <PageWithToc currentPage="privacy" sections={tocSections} onNavigate={onNavigate}>
    <div className="space-y-10 animate-fade-up">
      <div className="space-y-3">
        <div className="font-mono text-sm font-semibold uppercase tracking-[0.16em] text-forest">
          DeepAtomize · {locale === "fr" ? "Confiance & Transparence" : "Trust & Transparency"}
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
          {locale === "fr" ? "Confidentialité, Consentement & Licences" : "Privacy, Consent & Licenses"}
        </h1>
        <p className="max-w-3xl text-lg leading-relaxed text-muted">
          {locale === "fr"
            ? "La confiance est une condition du produit : voici de manière claire comment nous traitons vos données, nos licences open-source et nos limites actuelles."
            : "Trust is built into the product: here is clearly how we handle form data, open-source licenses, and current system limits."}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.id} id={s.id} className="card-atom scroll-mt-24 space-y-3.5 p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-canvas">
                <Icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <h2 className="font-display text-xl font-bold text-ink">{s.title}</h2>
              <p className="text-base leading-relaxed text-muted">{s.body}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => onNavigate("collaborate")} className="btn-pill-primary">
          {locale === "fr" ? "Nous contacter / Collaborer" : "Contact / Collaborate"}
        </button>
        <button type="button" onClick={() => onNavigate("publications")} className="btn-pill-outline">
          {locale === "fr" ? "Voir les benchmarks & manifeste" : "View benchmarks & manifesto"}
        </button>
      </div>
    </div>
    </PageWithToc>
  );
};
