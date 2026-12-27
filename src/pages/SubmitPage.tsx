import React, { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import type { PageId } from "../components/Navbar";
import { PageWithToc } from "../components/PageTocRail";
import { useI18n } from "../i18n/I18nContext";
import { UI_TEXT } from "../i18n/translations";
import { submitRequest, type SubmissionPayload } from "../lib/api";

type KindOption = Exclude<SubmissionPayload["kind"], "collaboration">;

export const SubmitPage: React.FC<{ onNavigate?: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale, t } = useI18n();

  const [kind, setKind] = useState<KindOption>("hub_dataset");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [language, setLanguage] = useState("OCR / Documents (Multilingue)");
  const [sector, setSector] = useState("Éducation / École / Famille");
  const [resourceUrl, setResourceUrl] = useState("");
  const [license, setLicense] = useState("CC-BY 4.0");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [websiteHp, setWebsiteHp] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const isHubDeposit = kind === "hub_dataset" || kind === "hub_model" || kind === "hub_project";

  const kinds: Array<{ id: KindOption; fr: string; en: string }> = [
    { id: "hub_dataset", fr: "Déposer un Dataset", en: "Submit a Dataset" },
    { id: "hub_model", fr: "Déposer un Modèle", en: "Submit a Model" },
    { id: "hub_project", fr: "Déposer un Projet", en: "Submit a Project" },
    { id: "course_request", fr: "Demander une Formation", en: "Request a Course" },
    { id: "pilot_solution", fr: "Pilote Voix / Documents / Recherche", en: "Voice / Documents / Search Pilot" },
    { id: "fang_community", fr: "Sprint V2 Fang / Locuteur", en: "V2 Fang Sprint / Speaker" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setSubmitting(true);
    try {
      const res = await submitRequest({
        kind,
        name: name.trim(),
        email: email.trim(),
        organization: organization.trim(),
        language,
        sector,
        resource_url: resourceUrl.trim(),
        license: license.trim(),
        message: message.trim(),
        consent,
        website_hp: websiteHp,
      });
      setStatusMsg({
        ok: true,
        text:
          locale === "fr"
            ? res.id
              ? `Soumission enregistrée (#${res.id}). Merci pour votre contribution !`
              : "Soumission envoyée. Merci pour votre contribution !"
            : res.id
            ? `Submission recorded (#${res.id}). Thank you for contributing!`
            : "Submission sent. Thank you for contributing!",
      });
      setMessage("");
      setResourceUrl("");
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

  const tocSections = useMemo(
    () => [
      { id: "submit-type", label: locale === "fr" ? "Type de soumission" : "Submission type" },
      { id: "submit-details", label: locale === "fr" ? "Détails & Ressource" : "Details & Resource" },
    ],
    [locale]
  );

  const submitSidebarExtra = (
    <div className="card-atom space-y-2.5 p-4">
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
        {locale === "fr" ? "Repères de dépôt" : "Submission checklist"}
      </div>
      <ul className="space-y-2 text-xs leading-relaxed text-muted">
        <li>
          <span className="font-semibold text-ink">{locale === "fr" ? "Licences ouvertes :" : "Open licenses:"}</span>{" "}
          CC-BY 4.0, CC0, MIT, Apache 2.0.
        </li>
        <li>
          <span className="font-semibold text-ink">{locale === "fr" ? "Relecture humaine :" : "Human review:"}</span>{" "}
          {locale === "fr"
            ? "chaque ressource est vérifiée avant publication sur le Hub."
            : "every resource is reviewed before publication on the Hub."}
        </li>
        <li>
          <span className="font-semibold text-ink">{locale === "fr" ? "Benchmarks :" : "Benchmarks:"}</span>{" "}
          {locale === "fr"
            ? "indiquez la tâche, la taille et les langues si vous proposez un dataset."
            : "include task, size, and languages when proposing a dataset."}
        </li>
      </ul>
    </div>
  );

  return (
    <PageWithToc currentPage="submit" sections={tocSections} onNavigate={onNavigate} extra={submitSidebarExtra}>
    <div className="space-y-10 animate-fade-up">
      <div className="space-y-3">
        <div className="font-mono text-sm font-semibold uppercase tracking-[0.16em] text-ochre">
          DeepAtomize Hub &amp; {locale === "fr" ? "Projets Ouverts" : "Open Projects"}
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
          {t(UI_TEXT.submit.title)}
        </h1>
        <p className="max-w-3xl text-lg leading-relaxed text-muted">{t(UI_TEXT.submit.subtitle)}</p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="card-atom space-y-6 p-6 sm:p-9">
        {/* Anti-spam honeypot (invisible aux humains) */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="submit-hp">Leave blank</label>
          <input
            id="submit-hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={websiteHp}
            onChange={(e) => setWebsiteHp(e.target.value)}
          />
        </div>
        {/* Kind Grid */}
        <div id="submit-type" className="scroll-mt-24 space-y-3">
          <div className="text-base font-semibold text-ink">
            {locale === "fr" ? "Type de soumission ou de demande" : "Submission or request type"}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
            {kinds.map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setKind(k.id)}
                className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all ${
                  kind === k.id
                    ? "border-2 border-forest bg-forest/12 text-forest"
                    : "border-line bg-canvas text-muted hover:text-ink"
                }`}
              >
                {locale === "fr" ? k.fr : k.en}
              </button>
            ))}
          </div>
        </div>

        {/* Core Fields */}
        <div id="submit-details" className="grid scroll-mt-24 gap-5 text-sm sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-semibold text-muted">{locale === "fr" ? "Nom complet *" : "Full name *"}</label>
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Amina Mba"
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
              placeholder="nom@organisation.org"
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-muted">
              {locale === "fr" ? "Organisation / École / Laboratoire / Indépendant" : "Organization / School / Lab / Independent"}
            </label>
            <input
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder={locale === "fr" ? "Ex. Université, mairie, entreprise, indépendant..." : "e.g. University, clinic, enterprise, independent..."}
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-muted">
              {locale === "fr" ? "Modalité / Langue visée" : "Modality / Target language"}
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
            >
              <option value="OCR / Documents (Multilingue)">
                {locale === "fr" ? "Numérisation de documents (Sprint 2)" : "Document digitization (Sprint 2)"}
              </option>
              <option value="Fang">
                {locale === "fr" ? "Voix · Fang (Sprint 1 · V2 prioritaire)" : "Voice · Fang (Sprint 1 · V2 priority)"}
              </option>
              <option value="Lingala">
                {locale === "fr" ? "Voix · Lingala" : "Voice · Lingala"}
              </option>
              <option value="Texte / Recherche documentaire">
                {locale === "fr" ? "Texte · Recherche documentaire & Assistants" : "Text · Document Search & Assistants"}
              </option>
              <option value="Image / Vidéo / Autre langue">
                {locale === "fr" ? "Image / Vidéo / Autre langue peu représentée" : "Image / Video / Other underrepresented language"}
              </option>
            </select>
          </div>

          {isHubDeposit ? (
            <>
              <div className="space-y-1.5">
                <label className="font-semibold text-muted">
                  {locale === "fr" ? "Lien dépôt (GitHub / Hugging Face / Zenodo)" : "Repository URL (GitHub / HF / Zenodo)"}
                </label>
                <input
                  type="url"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-semibold text-muted">{locale === "fr" ? "Licence ouverte" : "Open license"}</label>
                <input
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  placeholder="CC-BY 4.0 / Apache 2.0 / MIT"
                  className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
                />
              </div>
            </>
          ) : (
            <div className="space-y-1.5 sm:col-span-2">
              <label className="font-semibold text-muted">{locale === "fr" ? "Domaine" : "Sector"}</label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink focus:border-forest focus:outline-none"
              >
                <option value="Éducation / École / Famille">
                  {locale === "fr" ? "Éducation / École / Famille" : "Education / School / Family"}
                </option>
                <option value="Santé / Prévention / Dépistage">
                  {locale === "fr" ? "Santé / Prévention / Dépistage" : "Health / Prevention / Screening"}
                </option>
                <option value="Services publics / Démarches & Archives OCR">
                  {locale === "fr" ? "Services publics / Démarches & Archives OCR" : "Public services / Civic archives & OCR"}
                </option>
                <option value="Entreprise / Factures & RAG privé">
                  {locale === "fr" ? "Entreprise / Factures & RAG privé" : "Enterprise / Invoices & Private RAG"}
                </option>
                <option value="Recherche / Communauté Open-Source">
                  {locale === "fr" ? "Recherche / Communauté Open-Source" : "Research / Open-Source Community"}
                </option>
              </select>
            </div>
          )}
        </div>

        <div className="space-y-1.5 text-sm">
          <label className="font-semibold text-muted">
            {locale === "fr" ? "Description détaillée *" : "Detailed description *"}
          </label>
          <textarea
            required
            minLength={10}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              locale === "fr"
                ? "Décrivez la ressource (texte, voix, OCR, image, vidéo, évaluation) ou votre besoin (pilote numérisation, formation, RAG local, contribution Fang)..."
                : "Describe the resource (text, voice, OCR, image, video, evaluation) or your request (digitization pilot, course, local RAG, Fang contribution)..."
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
              ? "Je confirme le consentement explicite pour le traitement de cette demande et le respect des droits/licences des ressources proposées."
              : "I confirm explicit consent to process this request and verify that any submitted resources respect contributor consent and licenses."}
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
              ? "Validation humaine avant publication sur le Hub"
              : "Human review before publication on the Hub"}
          </span>
          <button type="submit" disabled={submitting} className="btn-pill-primary disabled:opacity-50">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>{locale === "fr" ? "Envoyer" : "Submit"}</span>
          </button>
        </div>
      </form>
    </div>
    </PageWithToc>
  );
};
