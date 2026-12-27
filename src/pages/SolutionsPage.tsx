import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, FileScan, GitBranch, Plug, Sparkles } from "lucide-react";
import type { PageId } from "../components/Navbar";
import { PageWithToc } from "../components/PageTocRail";
import { SOLUTIONS, type SolutionCategory } from "../content/solutions";
import { useI18n } from "../i18n/I18nContext";
import { UI_TEXT } from "../i18n/translations";
import { loadPluggedProjects, type PluggedProjectState } from "../lib/registry";

export const SolutionsPage: React.FC<{ onNavigate: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale, t } = useI18n();
  const [cat, setCat] = useState<"all" | SolutionCategory>("all");
  const [pluggedStates, setPluggedStates] = useState<Record<string, PluggedProjectState>>({});

  useEffect(() => {
    void loadPluggedProjects().then((list) => {
      const map: Record<string, PluggedProjectState> = {};
      for (const item of list) {
        map[item.project.id] = item;
      }
      setPluggedStates(map);
    });
  }, []);

  const items = cat === "all" ? SOLUTIONS : SOLUTIONS.filter((s) => s.category === cat);

  const tocSections = useMemo(
    () => [
      { id: "solutions-arch", label: locale === "fr" ? "Architecture détachée" : "Detached architecture" },
      { id: "solutions-list", label: locale === "fr" ? "Catalogue Projets & Sprints" : "Projects & Sprints catalog" },
      ...items.map((s) => ({ id: `sol-${s.id}`, label: t(s.badge) })),
    ],
    [items, locale, t]
  );

  return (
    <PageWithToc currentPage="solutions" sections={tocSections} onNavigate={onNavigate}>
    <div className="space-y-10 animate-fade-up">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <div className="font-mono text-sm font-semibold uppercase tracking-[0.16em] text-forest">
            DeepAtomize · {locale === "fr" ? "Architecture Détachée & Multimodale" : "Detached & Multimodal Architecture"}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            {t(UI_TEXT.solutions.title)}
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-muted">{t(UI_TEXT.solutions.subtitle)}</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("collaborate")}
          className="btn-pill-primary shrink-0 self-start sm:self-auto"
        >
          <span>{locale === "fr" ? "Collaborer / Proposer un projet" : "Collaborate / Propose a project"}</span>
        </button>
      </div>

      {/* Decoupled Plug-and-Play Registry Explanation Strip */}
      <div id="solutions-arch" className="card-atom scroll-mt-24 flex flex-col gap-3 border-l-4 border-l-forest p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-forest">
            <Plug className="h-4 w-4" />
            <span>{locale === "fr" ? "Site indépendant · Projets IA branchés séparément" : "Independent Website · Separately Plugged AI Projects"}</span>
          </div>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            {locale === "fr"
              ? "Chaque projet évolue dans son propre espace : lorsqu'un modèle vocal ou documentaire est amélioré, sa nouvelle version apparaît automatiquement ici sans jamais modifier le site."
              : "Each project evolves in its own space: whenever a voice or document tool improves, its new version connects here automatically without ever changing the website."}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 py-1.5 font-mono text-xs font-semibold text-ink">
          <GitBranch className="h-3.5 w-3.5 text-tealbrand" />
          projects.json
        </span>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", locale === "fr" ? "Toutes les modalités" : "All Modalities"],
            ["voice", locale === "fr" ? "Sprint 1 · Voix & Langues" : "Sprint 1 · Voice & Languages"],
            ["ocr", locale === "fr" ? "Sprint 2 · Numérisation de documents" : "Sprint 2 · Document Digitization"],
            ["rag", locale === "fr" ? "Recherche & Assistants" : "Search & Assistants"],
            ["data", locale === "fr" ? "Données, Image & Vidéo" : "Data, Image & Video"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={cat === id}
            onClick={() => setCat(id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              cat === id
                ? "bg-forest text-white shadow-sm"
                : "border border-line bg-surface text-muted hover:border-forest/50 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div id="solutions-list" className="grid scroll-mt-24 gap-6 md:grid-cols-2">
        {items.map((sol) => {
          const plugged = sol.registryProjectId ? pluggedStates[sol.registryProjectId] : undefined;
          const borderAccent =
            sol.sprintAccent === "forest"
              ? "border-2 border-forest"
              : sol.sprintAccent === "ochre"
              ? "border-2 border-ochre"
              : "";
          const badgeStyle =
            sol.sprintAccent === "forest"
              ? "bg-forest text-white"
              : sol.sprintAccent === "ochre"
              ? "bg-ochre text-white"
              : "border border-line bg-canvas text-muted";

          return (
            <div
              key={sol.id}
              id={`sol-${sol.id}`}
              className={`card-atom-hover scroll-mt-24 flex flex-col justify-between gap-6 p-7 sm:p-8 ${borderAccent}`}
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider sm:text-sm ${badgeStyle}`}>
                    {t(sol.badge)}
                  </span>
                  <span className="font-mono text-xs font-semibold text-tealbrand sm:text-sm">{sol.tag}</span>
                </div>

                {/* Live Plugged Project Status Chip */}
                {plugged && (
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1 font-mono text-xs">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        plugged.online ? "bg-forest" : "bg-ochre"
                      }`}
                    />
                    <span className="font-semibold text-ink">
                      {plugged.online
                        ? `${plugged.project.id} · v${plugged.liveManifest?.version || plugged.project.version} (${plugged.liveManifest?.git_commit || "live"})`
                        : `${plugged.project.id} · ${locale === "fr" ? "module prêt à brancher" : "ready to plug in"}`}
                    </span>
                  </div>
                )}

                <h2 className="font-display text-2xl font-bold leading-snug text-ink">{t(sol.title)}</h2>
                <p className="text-base leading-relaxed text-muted">{t(sol.description)}</p>

                <ul className="space-y-2.5 pt-1 text-base text-ink">
                  {sol.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`mt-1 h-5 w-5 shrink-0 ${
                          sol.sprintAccent === "ochre" ? "text-ochre" : "text-tealbrand"
                        }`}
                      />
                      <span>{t(h)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-line pt-5">
                {sol.cta === "demo" ? (
                  <>
                    <button type="button" onClick={() => onNavigate("demo")} className="btn-pill-primary !px-5 !py-2.5 !text-sm">
                      <Sparkles className="h-4 w-4" />
                      <span>{locale === "fr" ? "Ouvrir la démo V1.3" : "Open V1.3 Demo"}</span>
                    </button>
                    <button type="button" onClick={() => onNavigate("publications")} className="btn-pill-outline !px-5 !py-2.5 !text-sm">
                      {locale === "fr" ? "Voir les benchmarks" : "View benchmarks"}
                    </button>
                  </>
                ) : sol.cta === "publications" ? (
                  <>
                    <button type="button" onClick={() => onNavigate("publications")} className="btn-pill-ochre !px-5 !py-2.5 !text-sm">
                      <FileScan className="h-4 w-4" />
                      <span>{locale === "fr" ? "Protocole Benchmark OCR" : "OCR Benchmark Protocol"}</span>
                    </button>
                    <button type="button" onClick={() => onNavigate("collaborate")} className="btn-pill-outline !px-5 !py-2.5 !text-sm">
                      <span>{locale === "fr" ? "Collaborer" : "Collaborate"}</span>
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => onNavigate("submit")} className="btn-pill-outline !px-5 !py-2.5 !text-sm">
                    <span>{locale === "fr" ? "Demander un échange / pilote" : "Request a pilot / call"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
    </PageWithToc>
  );
};
