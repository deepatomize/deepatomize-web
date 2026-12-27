import React, { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Code2, Globe2, Handshake, Loader2, Mic, Send, Users } from "lucide-react";
import type { PageId } from "../components/Navbar";
import { PageWithToc } from "../components/PageTocRail";
import { useI18n } from "../i18n/I18nContext";
import { UI_TEXT } from "../i18n/translations";
import { submitRequest } from "../lib/api";

interface RoleOption {
  id: string;
  fr: string;
  en: string;
}

const COLLAB_ROLES: RoleOption[] = [
  { id: "ml_engineer", fr: "Ingénieur IA / Développement", en: "AI / Software Engineer" },
  { id: "linguist_native", fr: "Locuteur natif / Linguiste", en: "Native Speaker / Linguist" },
  { id: "ocr_vision", fr: "Numérisation / Image / Vidéo", en: "Digitization / Image / Video" },
  { id: "fullstack_design", fr: "Web / Produit / Design", en: "Web / Product / Design" },
  { id: "education_health", fr: "Éducation / Santé / Terrain", en: "Education / Health / Field" },
  { id: "research_partner", fr: "Chercheur / Laboratoire / Institution", en: "Researcher / Lab / Institution" },
  { id: "other", fr: "Autre (à préciser)", en: "Other (specify)" },
];

export const CollaboratePage: React.FC<{ onNavigate?: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale, t } = useI18n();

  const [selectedRoles, setSelectedRoles] = useState<string[]>(["ml_engineer"]);
  const [customRole, setCustomRole] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [focusArea, setFocusArea] = useState("Sprint 1 · Voix & Langues (Lingala / Fang / Autres)");
  const [customFocus, setCustomFocus] = useState("");
  const [availability, setAvailability] = useState("Quelques heures / semaine");
  const [profileUrl, setProfileUrl] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [websiteHp, setWebsiteHp] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const hasOtherRole = selectedRoles.includes("other");
  const hasOtherFocus = focusArea === "Autre sujet / Proposition libre";

  const toggleRole = (id: string) => {
    setSelectedRoles((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((r) => r !== id) : prev) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setSubmitting(true);

    const roleLabels = selectedRoles
      .map((id) => {
        if (id === "other") {
          const detail = customRole.trim();
          return detail
            ? `${locale === "fr" ? "Autre" : "Other"}: ${detail}`
            : locale === "fr"
            ? "Autre"
            : "Other";
        }
        const found = COLLAB_ROLES.find((r) => r.id === id);
        return found ? (locale === "fr" ? found.fr : found.en) : id;
      })
      .join(", ");

    const effectiveFocus =
      hasOtherFocus && customFocus.trim()
        ? `${locale === "fr" ? "Autre" : "Other"}: ${customFocus.trim()}`
        : focusArea;

    try {
      const res = await submitRequest({
        kind: "collaboration",
        name: name.trim(),
        email: email.trim(),
        organization: organization.trim(),
        language: effectiveFocus,
        sector: `${roleLabels} | ${availability}`,
        resource_url: profileUrl.trim(),
        license: "Collaboration ouverte",
        message: message.trim(),
        consent,
        website_hp: websiteHp,
      });
      setStatusMsg({
        ok: true,
        text:
          locale === "fr"
            ? res.id
              ? `Proposition de collaboration enregistrée (#${res.id}). Merci ! Notre équipe revient vers vous rapidement.`
              : "Proposition de collaboration envoyée. Merci ! Notre équipe revient vers vous rapidement."
            : res.id
            ? `Collaboration request recorded (#${res.id}). Thank you! Our team will get back to you soon.`
            : "Collaboration request sent. Thank you! Our team will get back to you soon.",
      });
      setMessage("");
      setCustomRole("");
      setCustomFocus("");
    } catch {
      setStatusMsg({
        ok: false,
        text:
          locale === "fr"
            ? "L'envoi est temporairement indisponible (serveur en veille ou hors connexion). Réessayez dans un instant."
            : "Submission is temporarily unavailable (server sleeping or offline). Please try again shortly.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const tracks = [
    {
      icon: Code2,
      color: "text-forest",
      title: locale === "fr" ? "Open-Source & Ingénierie" : "Open-Source & Engineering",
      desc:
        locale === "fr"
          ? "Transcription vocale, génération audio, numérisation de documents, recherche documentaire privée et nouveaux projets modulaires."
          : "Voice transcription, audio generation, document digitization, private document search, and new modular projects.",
    },
    {
      icon: Mic,
      color: "text-ochre",
      title: locale === "fr" ? "Langues, Terrain & Évaluation" : "Languages, Field & Evaluation",
      desc:
        locale === "fr"
          ? "Locuteurs natifs (Lingala, Fang et autres langues peu représentées), enseignants, soignants et évaluateurs pour tester l'utilité réelle."
          : "Native speakers (Lingala, Fang, and other underrepresented languages), teachers, clinicians, and evaluators testing real-world usefulness.",
    },
    {
      icon: Globe2,
      color: "text-tealbrand",
      title: locale === "fr" ? "Partenariats & Recherche Ouverte" : "Partnerships & Open Research",
      desc:
        locale === "fr"
          ? "Laboratoires, écoles, associations, collectivités ou mécènes souhaitant co-construire des biens communs numériques ouverts à tous."
          : "Labs, schools, NGOs, public teams, or sponsors looking to co-build open digital commons accessible worldwide.",
    },
  ];

  const tocSections = useMemo(
    () => [
      { id: "collab-tracks", label: locale === "fr" ? "3 façons de contribuer" : "3 ways to contribute" },
      { id: "collab-form", label: locale === "fr" ? "Formulaire d'appel" : "Collaboration form" },
    ],
    [locale]
  );

  const collabSidebarExtra = (
    <div className="card-atom space-y-2.5 p-4">
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
        {locale === "fr" ? "Chantiers ouverts" : "Open priorities"}
      </div>
      <ul className="space-y-1.5 text-xs text-muted">
        <li className="flex items-start gap-2">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
          <span>{locale === "fr" ? "Sprint 1 V2 · Collecte & tests Fang" : "Sprint 1 V2 · Fang collection & eval"}</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ochre" />
          <span>{locale === "fr" ? "Sprint 2 · OCR & documents dégradés" : "Sprint 2 · OCR & degraded docs"}</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-tealbrand" />
          <span>{locale === "fr" ? "Observatoire Benchmarks (7 tâches)" : "Benchmarks Observatory (7 tasks)"}</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
          <span>{locale === "fr" ? "Formations fondamentales (ML, DL)" : "Foundational courses (ML, DL)"}</span>
        </li>
      </ul>
    </div>
  );

  return (
    <PageWithToc currentPage="collaborate" sections={tocSections} onNavigate={onNavigate} extra={collabSidebarExtra}>
    <div className="space-y-10 animate-fade-up">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 font-mono text-sm font-semibold uppercase tracking-[0.16em] text-forest">
          <Handshake className="h-4 w-4" />
          <span>{locale === "fr" ? "Communauté ouverte & internationale" : "Open International Community"}</span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
          {t(UI_TEXT.collaborate.title)}
        </h1>
        <p className="max-w-3xl text-lg leading-relaxed text-muted">{t(UI_TEXT.collaborate.subtitle)}</p>
      </div>

      {/* 3 Ways to Collaborate */}
      <div id="collab-tracks" className="grid scroll-mt-24 gap-5 md:grid-cols-3">
        {tracks.map((tr) => {
          const Icon = tr.icon;
          return (
            <div key={tr.title} className="card-atom space-y-3 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-canvas">
                <Icon className={`h-5 w-5 ${tr.color}`} />
              </div>
              <h2 className="font-display text-xl font-bold text-ink">{tr.title}</h2>
              <p className="text-base leading-relaxed text-muted">{tr.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Collaboration Form */}
      <form id="collab-form" onSubmit={(e) => void handleSubmit(e)} className="card-atom scroll-mt-24 space-y-6 p-6 sm:p-9">
        {/* Anti-spam honeypot (invisible aux humains) */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="collab-hp">Leave blank</label>
          <input
            id="collab-hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={websiteHp}
            onChange={(e) => setWebsiteHp(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2.5 border-b border-line pb-4">
          <Users className="h-5 w-5 text-forest" />
          <h2 className="font-display text-2xl font-bold text-ink">
            {locale === "fr" ? "Formulaire d'appel à collaborer" : "Collaboration Sign-Up Form"}
          </h2>
        </div>

        {/* Multi-select Role Chips */}
        <div className="space-y-3">
          <div className="text-base font-semibold text-ink">
            {locale === "fr"
              ? "Comment souhaitez-vous contribuer ? (plusieurs choix possibles)"
              : "How would you like to contribute? (multi-select)"}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {COLLAB_ROLES.map((r) => {
              const active = selectedRoles.includes(r.id);
              return (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleRole(r.id)}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all ${
                    active
                      ? "border-2 border-forest bg-forest/10 text-forest"
                      : "border-line bg-canvas text-muted hover:text-ink"
                  }`}
                >
                  {locale === "fr" ? r.fr : r.en}
                </button>
              );
            })}
          </div>

          {hasOtherRole && (
            <div className="space-y-1.5 pt-1 text-sm">
              <label htmlFor="collab-custom-role" className="font-semibold text-forest">
                {locale === "fr"
                  ? "Précisez comment vous souhaitez contribuer *"
                  : "Specify how you would like to contribute *"}
              </label>
              <input
                id="collab-custom-role"
                required
                minLength={2}
                maxLength={120}
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder={
                  locale === "fr"
                    ? "Ex. Vulgarisation, juridique open-source, traduction Wolof, montage vidéo, tests utilisateurs..."
                    : "e.g. Science communication, open-source legal, Wolof translation, video editing, user testing..."
                }
                className="w-full rounded-xl border-2 border-forest/40 bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="grid gap-5 text-sm sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-semibold text-muted">{locale === "fr" ? "Nom complet *" : "Full name *"}</label>
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={locale === "fr" ? "Ex. Nadia Diallo, Thomas Martin..." : "e.g. Nadia Diallo, Alex Chen..."}
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-muted">{locale === "fr" ? "Email *" : "Email *"}</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prenom@domaine.org"
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-muted">
              {locale === "fr" ? "Affiliation / Pays / Ville (optionnel)" : "Affiliation / Country / City (optional)"}
            </label>
            <input
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder={locale === "fr" ? "Ex. Université, indépendant, association, Libreville, Paris..." : "e.g. University, independent, NGO, Libreville, Montreal..."}
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-muted">
              {locale === "fr" ? "Projet ou modalité prioritaire" : "Preferred sprint or modality"}
            </label>
            <select
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
            >
              <option value="Sprint 1 · Voix & Langues (Lingala / Fang / Autres)">
                {locale === "fr" ? "Sprint 1 · Voix & Langues (Lingala, Fang, autres)" : "Sprint 1 · Voice & Languages (Lingala, Fang, others)"}
              </option>
              <option value="Sprint 2 · OCR & Numérisation Documentaire">
                {locale === "fr" ? "Sprint 2 · OCR & Numérisation Documentaire" : "Sprint 2 · Local OCR & Document Digitization"}
              </option>
              <option value="RAG, Agents & Benchmarks Multimodaux">
                {locale === "fr" ? "RAG, Agents & Benchmarks Multimodaux (texte/image/vidéo)" : "RAG, Agents & Multimodal Benchmarks (text/image/video)"}
              </option>
              <option value="Formations, Documentation & Communauté Hub">
                {locale === "fr" ? "Formations, Documentation & Communauté Hub" : "Courses, Documentation & Hub Community"}
              </option>
              <option value="Partenariat / Recherche / Financement ouvert">
                {locale === "fr" ? "Partenariat / Recherche / Mécénat ouvert" : "Partnership / Research / Open Sponsorship"}
              </option>
              <option value="Autre sujet / Proposition libre">
                {locale === "fr" ? "Autre sujet / Proposition libre" : "Other topic / Open proposal"}
              </option>
            </select>
            {hasOtherFocus && (
              <input
                type="text"
                maxLength={80}
                value={customFocus}
                onChange={(e) => setCustomFocus(e.target.value)}
                placeholder={
                  locale === "fr" ? "Précisez votre sujet ou modalité..." : "Specify your topic or modality..."
                }
                className="mt-2 w-full rounded-xl border border-forest/40 bg-canvas px-4 py-2.5 text-sm text-ink focus:border-forest focus:outline-none"
              />
            )}
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-muted">{locale === "fr" ? "Disponibilité estimée" : "Estimated availability"}</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
            >
              <option value="Quelques heures / semaine">
                {locale === "fr" ? "Quelques heures / semaine (contributeur)" : "A few hours / week (contributor)"}
              </option>
              <option value="Ponctuel (tests, relecture, feedback)">
                {locale === "fr" ? "Ponctuel (tests natifs, relecture, feedback)" : "Occasional (native testing, review, feedback)"}
              </option>
              <option value="Engagement projet / sprint complet">
                {locale === "fr" ? "Engagement fort sur un sprint / projet" : "Dedicated sprint / project involvement"}
              </option>
              <option value="Partenariat institutionnel / académique">
                {locale === "fr" ? "Partenariat institutionnel ou académique" : "Institutional or academic partnership"}
              </option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-muted">
              {locale === "fr" ? "Lien GitHub / Hugging Face / LinkedIn / Portfolio" : "GitHub / Hugging Face / LinkedIn / Portfolio URL"}
            </label>
            <input
              type="url"
              value={profileUrl}
              onChange={(e) => setProfileUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5 text-sm">
          <label className="font-semibold text-muted">
            {locale === "fr" ? "Votre parcours, compétences ou idée de collaboration *" : "Your background, skills, or collaboration idea *"}
          </label>
          <textarea
            required
            minLength={10}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              locale === "fr"
                ? "Présentez-vous en quelques lignes : ce qui vous motive, les compétences ou langues que vous maîtrisez, ou le projet sur lequel vous aimeriez collaborer..."
                : "Introduce yourself briefly: what motivates you, your skills or languages, or the sprint/project you would like to collaborate on..."
            }
            className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
          />
        </div>

        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted">
          <input
            type="checkbox"
            required
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-4 w-4 accent-forest"
          />
          <span>
            {locale === "fr"
              ? "J'accepte d'être recontacté(e) par l'équipe DeepAtomize dans le cadre de cet appel à collaborer (aucune cession à des tiers)."
              : "I agree to be contacted by the DeepAtomize team regarding this collaboration call (never shared with third parties)."}
          </span>
        </label>

        {statusMsg && (
          <div
            className={`flex items-start gap-2.5 rounded-2xl border p-4 text-sm ${
              statusMsg.ok ? "border-forest/40 bg-forest/10 text-forest" : "border-ochre/40 bg-ochre/10 text-ochre"
            }`}
          >
            {statusMsg.ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /> : <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />}
            <span>{statusMsg.text}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <span className="font-mono text-xs text-muted">
            {locale === "fr"
              ? "Ouvert à tous profils · Réponse par l'équipe DeepAtomize"
              : "Open to all backgrounds · Reviewed by the DeepAtomize team"}
          </span>
          <button type="submit" disabled={submitting} className="btn-pill-primary disabled:opacity-50">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>{locale === "fr" ? "Envoyer ma proposition" : "Send collaboration request"}</span>
          </button>
        </div>
      </form>
    </div>
    </PageWithToc>
  );
};
