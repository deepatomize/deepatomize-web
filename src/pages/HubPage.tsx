import React, { useMemo, useState } from "react";
import { Box, Cpu, Database, Search, Sparkles, Upload } from "lucide-react";
import type { PageId } from "../components/Navbar";
import { PageWithToc } from "../components/PageTocRail";
import { HUB_ITEMS, type HubItemKind } from "../content/hubItems";
import { useI18n } from "../i18n/I18nContext";
import { UI_TEXT } from "../i18n/translations";

export const HubPage: React.FC<{ onNavigate: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale, t } = useI18n();
  const [filterKind, setFilterKind] = useState<"all" | HubItemKind>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HUB_ITEMS.filter((item) => {
      if (filterKind !== "all" && item.kind !== filterKind) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.domainTag[locale].toLowerCase().includes(q) ||
        item.description[locale].toLowerCase().includes(q) ||
        item.task[locale].toLowerCase().includes(q)
      );
    });
  }, [filterKind, query, locale]);

  const kindIcon = (kind: HubItemKind) => {
    if (kind === "dataset") return Database;
    if (kind === "model") return Cpu;
    return Box;
  };

  const tocSections = useMemo(
    () => [
      { id: "hub-search", label: locale === "fr" ? "Filtres & Recherche" : "Filters & Search" },
      { id: "hub-catalog", label: locale === "fr" ? `Catalogue (${filtered.length})` : `Catalog (${filtered.length})` },
    ],
    [filtered.length, locale]
  );

  const hubStatsExtra = (
    <div className="card-atom space-y-2.5 p-4">
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
        {locale === "fr" ? "Répartition Hub" : "Hub Breakdown"}
      </div>
      {(
        [
          ["all", locale === "fr" ? "Total ressources" : "Total resources", HUB_ITEMS.length],
          ["dataset", "Datasets", HUB_ITEMS.filter((i) => i.kind === "dataset").length],
          ["model", locale === "fr" ? "Modèles" : "Models", HUB_ITEMS.filter((i) => i.kind === "model").length],
          ["project", locale === "fr" ? "Projets" : "Projects", HUB_ITEMS.filter((i) => i.kind === "project").length],
        ] as const
      ).map(([kindId, label, count]) => (
        <button
          key={kindId}
          type="button"
          onClick={() => setFilterKind(kindId)}
          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            filterKind === kindId
              ? "bg-forest/12 text-forest"
              : "text-muted hover:bg-canvas hover:text-ink"
          }`}
        >
          <span>{label}</span>
          <span className="font-mono text-[11px]">{count}</span>
        </button>
      ))}
    </div>
  );

  return (
    <PageWithToc currentPage="hub" sections={tocSections} onNavigate={onNavigate} extra={hubStatsExtra}>
    <div className="space-y-10 animate-fade-up">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <div className="font-mono text-sm font-semibold uppercase tracking-[0.16em] text-tealbrand">
            {locale === "fr"
              ? "Écosystème Ouvert & Multimodal · Esprit Hugging Face"
              : "Open Multimodal Ecosystem · Hugging Face Spirit"}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            {t(UI_TEXT.hub.title)}
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-muted">{t(UI_TEXT.hub.subtitle)}</p>
        </div>
        <button type="button" onClick={() => onNavigate("submit")} className="btn-pill-ochre shrink-0 self-start sm:self-auto">
          <Upload className="h-4 w-4" />
          <span>{t(UI_TEXT.hub.ctaDeposit)}</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div id="hub-search" className="card-atom scroll-mt-24 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", locale === "fr" ? "Tout" : "All"],
              ["dataset", "Datasets"],
              ["model", locale === "fr" ? "Modèles" : "Models"],
              ["project", locale === "fr" ? "Projets" : "Projects"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filterKind === id}
              onClick={() => setFilterKind(id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                filterKind === id
                  ? "bg-forest text-white"
                  : "border border-line bg-canvas text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-80">
          <Search className="pointer-events-none absolute left-4 top-3 h-4 w-4 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(UI_TEXT.hub.searchPlaceholder)}
            className="w-full rounded-full border border-line bg-canvas py-2.5 pl-11 pr-4 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div id="hub-catalog" className="grid scroll-mt-24 gap-6 md:grid-cols-2">
        {filtered.map((item) => {
          const Icon = kindIcon(item.kind);
          const highlightBorder =
            item.highlight && item.axis === "ocr"
              ? "border-2 border-ochre"
              : item.highlight
              ? "border-2 border-forest"
              : "";

          return (
            <div
              key={item.id}
              className={`card-atom-hover flex flex-col justify-between gap-5 p-6 sm:p-7 ${highlightBorder}`}
            >
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1 font-mono font-semibold text-ink">
                    <Icon className={`h-4 w-4 ${item.axis === "ocr" ? "text-ochre" : "text-tealbrand"}`} />
                    {item.kind.toUpperCase()} · {t(item.status)}
                  </span>
                  <span className="font-mono font-medium text-muted">{t(item.domainTag)}</span>
                </div>

                <div className="space-y-1">
                  <h2 className="font-mono text-base font-bold text-ink sm:text-lg">{item.name}</h2>
                  <div className={`text-sm font-semibold ${item.axis === "ocr" ? "text-ochre" : "text-forest"}`}>
                    {t(item.task)}
                  </div>
                </div>

                <p className="text-base leading-relaxed text-muted">{t(item.description)}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
                <div className="flex flex-wrap items-center gap-2 text-muted">
                  <span>{t(item.author)}</span>
                  <span>·</span>
                  <span className="font-mono font-medium text-ink">{t(item.sizeOrMetric)}</span>
                </div>

                {item.actionType === "demo" ? (
                  <button
                    type="button"
                    onClick={() => onNavigate("demo")}
                    className="inline-flex items-center gap-1.5 font-semibold text-forest hover:underline"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{locale === "fr" ? "Ouvrir la démo" : "Open Demo"}</span>
                  </button>
                ) : item.actionType === "publications" ? (
                  <button
                    type="button"
                    onClick={() => onNavigate("publications")}
                    className="font-semibold text-tealbrand hover:underline"
                  >
                    {locale === "fr" ? "Voir benchmarks →" : "View benchmarks →"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate("submit")}
                    className="font-semibold text-ochre hover:underline"
                  >
                    {locale === "fr" ? "Contribuer / Déposer →" : "Contribute / Submit →"}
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
