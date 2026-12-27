import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  Check,
  Database,
  FileText,
  Filter,
  Info,
  Layers,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import type { PageId } from "../components/Navbar";
import {
  DATASET_CATALOG,
  MODEL_BENCHMARKS,
  OBSERVATORY_TASKS,
  type ObservatoryTask,
} from "../content/benchmarks";
import { OPEN_LOCAL_COMPARISON, PUBLICATIONS, type BenchmarkAxis } from "../content/publications";
import { useI18n } from "../i18n/I18nContext";
import { UI_TEXT } from "../i18n/translations";

type MainTab = "models" | "datasets" | "notes";
type SortDir = "asc" | "desc";
type ModelSortCol = "name" | "score" | "latency" | "hardware" | "license";
type DatasetSortCol = "name" | "task" | "size" | "languages" | "license";

function renderInlineCode(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code
        key={idx}
        className="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-sm font-medium text-ink"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

const SortHeader: React.FC<{
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  className?: string;
}> = ({ label, active, dir, onClick, className = "" }) => (
  <th className={`px-4 py-3.5 ${className}`}>
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
        active ? "text-forest" : "text-muted hover:text-ink"
      }`}
    >
      <span>{label}</span>
      {active ? (
        dir === "asc" ? (
          <ArrowUp className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <ArrowDown className="h-3.5 w-3.5 shrink-0" />
        )
      ) : (
        <ArrowUpDown className="h-3 w-3 shrink-0 opacity-50" />
      )}
    </button>
  </th>
);

export const PublicationsPage: React.FC<{ onNavigate: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale, t } = useI18n();

  const [activeTab, setActiveTab] = useState<MainTab>("models");

  // Models Leaderboard state
  const [selectedTask, setSelectedTask] = useState<ObservatoryTask>("translation");
  const [accessFilter, setAccessFilter] = useState<"all" | "open" | "proprietary">("all");
  const [showPlannedSota, setShowPlannedSota] = useState<boolean>(true);
  const [modelSearch, setModelSearch] = useState<string>("");
  const [modelSortCol, setModelSortCol] = useState<ModelSortCol>("score");
  const [modelSortDir, setModelSortDir] = useState<SortDir>("desc");

  // Dataset Catalog state
  const [datasetTask, setDatasetTask] = useState<"all" | ObservatoryTask>("all");
  const [datasetSearch, setDatasetSearch] = useState<string>("");
  const [datasetSortCol, setDatasetSortCol] = useState<DatasetSortCol>("size");
  const [datasetSortDir, setDatasetSortDir] = useState<SortDir>("desc");

  // Audit Notes state
  const [axis, setAxis] = useState<"all" | BenchmarkAxis>("all");

  const activeTaskMeta = OBSERVATORY_TASKS.find((tk) => tk.id === selectedTask) || OBSERVATORY_TASKS[0];

  const handleTaskChange = (nextTask: ObservatoryTask) => {
    const meta = OBSERVATORY_TASKS.find((tk) => tk.id === nextTask);
    setSelectedTask(nextTask);
    setModelSortCol("score");
    setModelSortDir(meta?.lowerIsBetter ? "asc" : "desc");
  };

  const toggleModelSort = (col: ModelSortCol) => {
    if (modelSortCol === col) {
      setModelSortDir((d) => (d === "asc" ? "desc" : "asc"));
      return;
    }
    setModelSortCol(col);
    if (col === "score") {
      setModelSortDir(activeTaskMeta.lowerIsBetter ? "asc" : "desc");
    } else if (col === "latency" || col === "hardware" || col === "name" || col === "license") {
      setModelSortDir("asc");
    }
  };

  const toggleDatasetSort = (col: DatasetSortCol) => {
    if (datasetSortCol === col) {
      setDatasetSortDir((d) => (d === "asc" ? "desc" : "asc"));
      return;
    }
    setDatasetSortCol(col);
    setDatasetSortDir(col === "size" || col === "languages" ? "desc" : "asc");
  };

  const filteredModels = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    const list = MODEL_BENCHMARKS.filter((m) => {
      if (m.task !== selectedTask) return false;
      if (accessFilter !== "all" && m.access !== accessFilter) return false;
      if (!showPlannedSota && m.status === "planned") return false;
      if (!q) return true;
      return (
        m.modelName.toLowerCase().includes(q) ||
        m.license.toLowerCase().includes(q) ||
        m.hardwareDisplay[locale].toLowerCase().includes(q) ||
        m.datasetScope[locale].toLowerCase().includes(q) ||
        m.summaryNote[locale].toLowerCase().includes(q)
      );
    });

    const mult = modelSortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (modelSortCol === "name") return a.modelName.localeCompare(b.modelName) * mult;
      if (modelSortCol === "license") return a.license.localeCompare(b.license) * mult;
      if (modelSortCol === "hardware") return (a.hardwareRank - b.hardwareRank) * mult;
      if (modelSortCol === "latency") {
        if (a.latencyMs === null && b.latencyMs === null) return 0;
        if (a.latencyMs === null) return 1;
        if (b.latencyMs === null) return -1;
        return (a.latencyMs - b.latencyMs) * mult;
      }
      if (a.primaryScore === null && b.primaryScore === null) return 0;
      if (a.primaryScore === null) return 1;
      if (b.primaryScore === null) return -1;
      return (a.primaryScore - b.primaryScore) * mult;
    });
  }, [selectedTask, accessFilter, showPlannedSota, modelSearch, modelSortCol, modelSortDir, locale]);

  const filteredDatasets = useMemo(() => {
    const q = datasetSearch.trim().toLowerCase();
    const list = DATASET_CATALOG.filter((d) => {
      if (datasetTask !== "all" && d.task !== datasetTask) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.languages[locale].toLowerCase().includes(q) ||
        d.domainAndTraits[locale].toLowerCase().includes(q) ||
        d.license.toLowerCase().includes(q)
      );
    });

    const mult = datasetSortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (datasetSortCol === "name") return a.name.localeCompare(b.name) * mult;
      if (datasetSortCol === "task") return a.task.localeCompare(b.task) * mult;
      if (datasetSortCol === "license") return a.license.localeCompare(b.license) * mult;
      if (datasetSortCol === "languages") return (a.languageCountRank - b.languageCountRank) * mult;
      return (a.sizeRank - b.sizeRank) * mult;
    });
  }, [datasetTask, datasetSearch, datasetSortCol, datasetSortDir, locale]);

  const filteredPubs = axis === "all" ? PUBLICATIONS : PUBLICATIONS.filter((p) => p.axis === axis);

  const taskLabelOf = (taskId: ObservatoryTask) => {
    const found = OBSERVATORY_TASKS.find((tk) => tk.id === taskId);
    return found ? t(found.shortLabel) : taskId;
  };

  const mainTabs = [
    {
      id: "models" as MainTab,
      icon: BarChart3,
      label: locale === "fr" ? "Leaderboards Modèles" : "Model Leaderboards",
      count: MODEL_BENCHMARKS.length,
    },
    {
      id: "datasets" as MainTab,
      icon: Database,
      label: locale === "fr" ? "Catalogue Datasets" : "Dataset Catalog",
      count: DATASET_CATALOG.length,
    },
    {
      id: "notes" as MainTab,
      icon: FileText,
      label: locale === "fr" ? "Notes d'Audit & Protocole" : "Audit Notes & Protocol",
      count: PUBLICATIONS.length,
    },
  ];

  const auditAxes: Array<{ id: "all" | BenchmarkAxis; label: string }> = [
    { id: "all", label: locale === "fr" ? "Tous les axes" : "All Axes" },
    { id: "voice", label: locale === "fr" ? "Voix & Langues (Sprint 1)" : "Voice & Languages (Sprint 1)" },
    { id: "ocr", label: locale === "fr" ? "OCR & Documents (Sprint 2)" : "OCR & Documents (Sprint 2)" },
    { id: "rag", label: locale === "fr" ? "Agents & RAG" : "Agents & RAG" },
    { id: "governance", label: locale === "fr" ? "Manifeste & Licences" : "Manifesto & Licenses" },
  ];

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-w-0 space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5">
          <div className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-tealbrand sm:text-sm">
            DeepAtomize Observatory · {locale === "fr" ? "État de l'Art IA Multi-Tâches" : "Multi-Task AI State of the Art"}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
            {t(UI_TEXT.publications.title)}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            {t(UI_TEXT.publications.subtitle)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("submit")}
          className="btn-pill-outline shrink-0 self-start !px-5 !py-2.5 !text-sm lg:self-end"
        >
          <Upload className="h-4 w-4 text-forest" />
          <span>{locale === "fr" ? "Proposer un dataset / benchmark" : "Submit dataset / benchmark"}</span>
        </button>
      </div>

      {/* Mobile / Tablet Compact Switcher (< lg) */}
      <div className="flex flex-wrap gap-2 lg:hidden">
        {mainTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                active
                  ? "bg-forest text-white shadow-sm"
                  : "border border-line bg-surface text-muted hover:border-forest/50 hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <span className={`font-mono text-[11px] ${active ? "text-white/85" : "text-muted"}`}>
                ({tab.count})
              </span>
            </button>
          );
        })}
      </div>

      {/* 2-Column LiveBench / Hugging Face Observatory Layout */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        {/* ===================================================================
            LEFT STICKY OBSERVATORY RAIL (Desktop lg+)
        =================================================================== */}
        <aside className="rail-scroll hidden shrink-0 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:w-64 lg:self-start lg:overflow-y-auto lg:pr-1 xl:w-72">
          <div className="space-y-4">
            {/* 1. Primary Views */}
            <div className="card-atom p-3">
              <div className="mb-2 px-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                {locale === "fr" ? "Vues Observatoire" : "Observatory Views"}
              </div>
              <div className="space-y-1">
                {mainTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold transition-all ${
                        active
                          ? "bg-forest text-white shadow-sm shadow-forest/20"
                          : "text-muted hover:bg-canvas hover:text-ink"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{tab.label}</span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] ${
                          active ? "bg-white/20 text-white" : "bg-canvas text-muted"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Context-Aware Task / Axis Rail */}
            {activeTab === "models" && (
              <>
                <div className="card-atom p-3">
                  <div className="mb-2 flex items-center gap-1.5 px-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                    <Layers className="h-3.5 w-3.5 text-tealbrand" />
                    <span>{locale === "fr" ? "Tâches IA (7)" : "AI Tasks (7)"}</span>
                  </div>
                  <div className="space-y-1">
                    {OBSERVATORY_TASKS.map((tk) => {
                      const active = selectedTask === tk.id;
                      const count = MODEL_BENCHMARKS.filter((m) => m.task === tk.id).length;
                      return (
                        <button
                          key={tk.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleTaskChange(tk.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                            active
                              ? "border border-forest/40 bg-forest/10 text-forest"
                              : "border border-transparent text-muted hover:bg-canvas hover:text-ink"
                          }`}
                        >
                          <span className="truncate">{t(tk.shortLabel)}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                              active ? "bg-forest text-white" : "bg-canvas text-muted"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Model Filters */}
                <div className="card-atom space-y-3 p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                    <Filter className="h-3.5 w-3.5 text-forest" />
                    <span>{locale === "fr" ? "Filtres" : "Filters"}</span>
                  </div>

                  <div className="space-y-1.5">
                    {(
                      [
                        ["all", locale === "fr" ? "Tous les modèles" : "All models"],
                        ["open", locale === "fr" ? "Open-Source / Poids ouverts" : "Open-Source / Open Weights"],
                        ["proprietary", locale === "fr" ? "API Propriétaire" : "Proprietary API"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAccessFilter(id)}
                        className={`block w-full rounded-xl px-3 py-1.5 text-left text-xs font-semibold transition-colors ${
                          accessFilter === id
                            ? "bg-forest/12 text-forest"
                            : "text-muted hover:bg-canvas hover:text-ink"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 border-t border-line pt-3 text-xs font-medium text-ink select-none">
                    <input
                      type="checkbox"
                      checked={showPlannedSota}
                      onChange={(e) => setShowPlannedSota(e.target.checked)}
                      className="h-3.5 w-3.5 accent-forest"
                    />
                    <span>{locale === "fr" ? "Afficher SoTA à évaluer" : "Show planned SoTA"}</span>
                  </label>
                </div>
              </>
            )}

            {activeTab === "datasets" && (
              <div className="card-atom p-3">
                <div className="mb-2 flex items-center gap-1.5 px-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  <Database className="h-3.5 w-3.5 text-tealbrand" />
                  <span>{locale === "fr" ? "Filtrer par tâche" : "Filter by task"}</span>
                </div>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setDatasetTask("all")}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                      datasetTask === "all"
                        ? "border border-forest/40 bg-forest/10 text-forest"
                        : "border border-transparent text-muted hover:bg-canvas hover:text-ink"
                    }`}
                  >
                    <span>{locale === "fr" ? "Toutes les tâches" : "All tasks"}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        datasetTask === "all" ? "bg-forest text-white" : "bg-canvas text-muted"
                      }`}
                    >
                      {DATASET_CATALOG.length}
                    </span>
                  </button>
                  {OBSERVATORY_TASKS.map((tk) => {
                    const active = datasetTask === tk.id;
                    const count = DATASET_CATALOG.filter((d) => d.task === tk.id).length;
                    return (
                      <button
                        key={tk.id}
                        type="button"
                        onClick={() => setDatasetTask(tk.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                          active
                            ? "border border-forest/40 bg-forest/10 text-forest"
                            : "border border-transparent text-muted hover:bg-canvas hover:text-ink"
                        }`}
                      >
                        <span className="truncate">{t(tk.shortLabel)}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                            active ? "bg-forest text-white" : "bg-canvas text-muted"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "notes" && (
              <>
                <div className="card-atom p-3">
                  <div className="mb-2 px-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                    {locale === "fr" ? "Axes d'audit" : "Audit axes"}
                  </div>
                  <div className="space-y-1">
                    {auditAxes.map((ax) => (
                      <button
                        key={ax.id}
                        type="button"
                        onClick={() => setAxis(ax.id)}
                        className={`block w-full rounded-xl px-3 py-1.5 text-left text-xs font-semibold transition-colors ${
                          axis === ax.id
                            ? "bg-forest/12 text-forest"
                            : "text-muted hover:bg-canvas hover:text-ink"
                        }`}
                      >
                        {ax.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="card-atom p-4">
                  <div className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                    {locale === "fr" ? "Sur cette page" : "On this page"}
                  </div>
                  <nav className="space-y-1 border-l border-line">
                    <button
                      type="button"
                      onClick={() => scrollToElement("notes-comparison")}
                      className="block w-full py-1 pl-3 text-left text-xs text-muted transition-colors hover:text-forest"
                    >
                      {locale === "fr" ? "Comparatif stratégique" : "Strategic comparison"}
                    </button>
                    {filteredPubs.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => scrollToElement(`pub-${p.id}`)}
                        className="block w-full truncate py-1 pl-3 text-left text-xs text-muted transition-colors hover:text-forest"
                      >
                        {t(p.tag)}
                      </button>
                    ))}
                  </nav>
                </div>
              </>
            )}

            {/* Quick Action Card */}
            <div className="card-atom space-y-2.5 p-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                {locale === "fr" ? "Raccourcis" : "Quick actions"}
              </div>
              <button
                type="button"
                onClick={() => onNavigate("demo")}
                className="flex w-full items-center gap-2 rounded-xl bg-forest/10 px-3 py-2 text-left text-xs font-semibold text-forest transition-colors hover:bg-forest/15"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>{locale === "fr" ? "Tester le démonstrateur #1" : "Try Demonstrator #1"}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate("collaborate")}
                className="flex w-full items-center gap-2 rounded-xl border border-line bg-canvas px-3 py-2 text-left text-xs font-semibold text-ink transition-colors hover:border-forest/50 hover:text-forest"
              >
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-tealbrand" />
                <span>{locale === "fr" ? "Rejoindre l'Observatoire" : "Join the Observatory"}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* ===================================================================
            RIGHT WIDE MAIN OBSERVATORY WORKSPACE
        =================================================================== */}
        <div className="min-w-0 flex-1 space-y-5">
          {/* =================================================================
              TAB 1 : NEUTRAL MULTI-TASK MODEL LEADERBOARDS
          ================================================================= */}
          {activeTab === "models" && (
            <section className="space-y-5">
              {/* Mobile/Tablet Task Selector (< lg) */}
              <div className="flex flex-wrap gap-2 lg:hidden">
                {OBSERVATORY_TASKS.map((tk) => {
                  const active = selectedTask === tk.id;
                  const count = MODEL_BENCHMARKS.filter((m) => m.task === tk.id).length;
                  return (
                    <button
                      key={tk.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleTaskChange(tk.id)}
                      className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? "border-2 border-forest bg-forest/10 text-forest"
                          : "border-line bg-surface text-muted hover:text-ink"
                      }`}
                    >
                      <span>{t(tk.shortLabel)}</span>
                      <span className="font-mono text-[10px]">({count})</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Task Context Banner */}
              <div className="card-atom flex flex-col gap-4 border-l-4 border-l-tealbrand p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="font-display text-lg font-bold text-ink sm:text-xl">
                    {t(activeTaskMeta.label)}
                  </div>
                  <p className="text-sm leading-relaxed text-muted">{t(activeTaskMeta.benchmarkSummary)}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {(selectedTask === "asr" ||
                    selectedTask === "translation" ||
                    selectedTask === "tts" ||
                    selectedTask === "sts_agent") && (
                    <button
                      type="button"
                      onClick={() => onNavigate("demo")}
                      className="btn-pill-primary !px-4 !py-2 !text-xs"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{locale === "fr" ? "Tester le démonstrateur #1" : "Try Demo #1"}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setDatasetTask(selectedTask);
                      setActiveTab("datasets");
                    }}
                    className="btn-pill-outline !px-4 !py-2 !text-xs"
                  >
                    <Database className="h-3.5 w-3.5 text-tealbrand" />
                    <span>{locale === "fr" ? "Datasets de cette tâche" : "Task datasets"}</span>
                  </button>
                </div>
              </div>

              {/* Search + Mobile Filters Bar */}
              <div className="card-atom flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 lg:hidden">
                    {(
                      [
                        ["all", locale === "fr" ? "Tous" : "All"],
                        ["open", "Open"],
                        ["proprietary", "API"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAccessFilter(id)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          accessFilter === id
                            ? "bg-forest text-white"
                            : "border border-line bg-canvas text-muted"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-canvas px-2.5 py-1 text-xs text-ink">
                      <input
                        type="checkbox"
                        checked={showPlannedSota}
                        onChange={(e) => setShowPlannedSota(e.target.checked)}
                        className="h-3.5 w-3.5 accent-forest"
                      />
                      <span>SoTA</span>
                    </label>
                  </div>

                  <span className="hidden font-mono text-xs text-muted lg:inline">
                    {filteredModels.length}{" "}
                    {locale === "fr"
                      ? filteredModels.length > 1
                        ? "modèles affichés · cliquez sur un en-tête pour trier"
                        : "modèle affiché · cliquez sur un en-tête pour trier"
                      : filteredModels.length > 1
                      ? "models shown · click any header to sort"
                      : "model shown · click any header to sort"}
                  </span>
                </div>

                <div className="relative sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-muted" />
                  <input
                    type="text"
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                    placeholder={
                      locale === "fr"
                        ? "Rechercher modèle, ressource, licence..."
                        : "Search model, resource, license..."
                    }
                    className="w-full rounded-full border border-line bg-canvas py-1.5 pl-8 pr-3 text-xs text-ink focus:border-forest focus:outline-none"
                  />
                </div>
              </div>

              {/* Wide 100% Sortable Community Leaderboard Table */}
              <div className="card-atom overflow-hidden">
                <div className="border-b border-line bg-canvas/60 px-4 py-1.5 font-mono text-[11px] text-muted sm:hidden">
                  {locale === "fr" ? "← Glisser horizontalement pour voir toutes les colonnes →" : "← Swipe horizontally to view all columns →"}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-line bg-canvas/85">
                        <SortHeader
                          label={locale === "fr" ? "Modèle" : "Model"}
                          active={modelSortCol === "name"}
                          dir={modelSortDir}
                          onClick={() => toggleModelSort("name")}
                          className="pl-5"
                        />
                        <SortHeader
                          label={t(activeTaskMeta.primaryMetricLabel)}
                          active={modelSortCol === "score"}
                          dir={modelSortDir}
                          onClick={() => toggleModelSort("score")}
                        />
                        <SortHeader
                          label={locale === "fr" ? "Latence p50" : "p50 Latency"}
                          active={modelSortCol === "latency"}
                          dir={modelSortDir}
                          onClick={() => toggleModelSort("latency")}
                        />
                        <SortHeader
                          label={locale === "fr" ? "Ressources" : "Resources"}
                          active={modelSortCol === "hardware"}
                          dir={modelSortDir}
                          onClick={() => toggleModelSort("hardware")}
                        />
                        <SortHeader
                          label={locale === "fr" ? "Licence" : "License"}
                          active={modelSortCol === "license"}
                          dir={modelSortDir}
                          onClick={() => toggleModelSort("license")}
                          className="pr-5"
                        />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredModels.map((m) => (
                        <tr
                          key={m.id}
                          className={`transition-colors hover:bg-canvas/60 ${
                            m.isOurs ? "bg-forest/[0.035]" : ""
                          }`}
                        >
                          <td className="px-4 py-4 pl-5 align-top">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display font-bold text-ink">{m.modelName}</span>
                                {m.isOurs && (
                                  <span className="rounded-full bg-forest px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-white">
                                    Ours
                                  </span>
                                )}
                                {m.status === "planned" && (
                                  <span className="rounded-full border border-ochre/45 bg-ochre/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-ochre">
                                    {locale === "fr" ? "À évaluer" : "Planned"}
                                  </span>
                                )}
                              </div>
                              <div className="font-mono text-[11px] text-tealbrand">{t(m.datasetScope)}</div>
                              <p className="text-xs leading-relaxed text-muted">{t(m.summaryNote)}</p>
                            </div>
                          </td>

                          <td className="px-4 py-4 align-top">
                            {m.barPercent !== null ? (
                              <div className="w-40 space-y-1.5">
                                <div
                                  className={`font-mono text-sm font-bold ${
                                    m.isOurs ? "text-forest" : "text-ink"
                                  }`}
                                >
                                  {m.primaryDisplay}
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
                                  <div
                                    style={{ width: `${m.barPercent}%` }}
                                    className={`h-full rounded-full ${
                                      m.isOurs
                                        ? "bg-gradient-to-r from-forest to-tealbrand"
                                        : "bg-forest/55"
                                    }`}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="inline-flex items-center rounded-full border border-dashed border-line bg-canvas px-3 py-1 font-mono text-xs font-medium text-muted">
                                {m.primaryDisplay}
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-4 align-top font-mono text-xs font-semibold text-ink whitespace-nowrap">
                            {m.latencyDisplay}
                          </td>

                          <td className="px-4 py-4 align-top font-mono text-xs text-ink whitespace-nowrap">
                            {t(m.hardwareDisplay)}
                          </td>

                          <td className="px-4 py-4 pr-5 align-top">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold whitespace-nowrap ${
                                m.access === "proprietary"
                                  ? "border-ochre/40 bg-ochre/10 text-ochre"
                                  : "border-tealbrand/35 bg-tealbrand/10 text-tealbrand"
                              }`}
                            >
                              {m.license}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Scientific Integrity Disclaimer */}
              <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <p>
                  {locale === "fr"
                    ? "Classement neutre et ouvert : chaque modèle est classé objectivement selon ses métriques et son estimation de ressources. Le badge « Ours » signale simplement la brique utilisée dans notre solution actuelle pour cette tâche. Aucun score non exécuté sur protocole commun n'est estimé."
                    : "Neutral open ranking: every model is ranked objectively by metric and estimated resource requirements. The \"Ours\" badge simply marks the brick used in our current solution for that task. Unmeasured models remain marked Planned until evaluated on a shared protocol."}
                </p>
              </div>
            </section>
          )}

          {/* =================================================================
              TAB 2 : COMMUNITY DATASET CATALOG BY TASK
          ================================================================= */}
          {activeTab === "datasets" && (
            <section className="space-y-5">
              {/* Mobile Task Pills (< lg) */}
              <div className="flex flex-wrap gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setDatasetTask("all")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    datasetTask === "all" ? "bg-forest text-white" : "border border-line bg-surface text-muted"
                  }`}
                >
                  {locale === "fr" ? `Toutes (${DATASET_CATALOG.length})` : `All (${DATASET_CATALOG.length})`}
                </button>
                {OBSERVATORY_TASKS.map((tk) => (
                  <button
                    key={tk.id}
                    type="button"
                    onClick={() => setDatasetTask(tk.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      datasetTask === tk.id ? "bg-forest text-white" : "border border-line bg-surface text-muted"
                    }`}
                  >
                    {t(tk.shortLabel)}
                  </button>
                ))}
              </div>

              {/* Search + Active Count */}
              <div className="card-atom flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="font-mono text-xs text-muted">
                  {filteredDatasets.length}{" "}
                  {locale === "fr"
                    ? `datasets affichés${datasetTask === "all" ? "" : ` · ${taskLabelOf(datasetTask)}`}`
                    : `datasets shown${datasetTask === "all" ? "" : ` · ${taskLabelOf(datasetTask)}`}`}
                </div>

                <div className="relative sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-muted" />
                  <input
                    type="text"
                    value={datasetSearch}
                    onChange={(e) => setDatasetSearch(e.target.value)}
                    placeholder={
                      locale === "fr"
                        ? "Dataset, langue, domaine, licence..."
                        : "Dataset, language, domain, license..."
                    }
                    className="w-full rounded-full border border-line bg-canvas py-1.5 pl-8 pr-3 text-xs text-ink focus:border-forest focus:outline-none"
                  />
                </div>
              </div>

              {/* Wide 100% Sortable Community Dataset Table */}
              <div className="card-atom overflow-hidden">
                <div className="border-b border-line bg-canvas/60 px-4 py-1.5 font-mono text-[11px] text-muted sm:hidden">
                  {locale === "fr" ? "← Glisser horizontalement pour voir toutes les colonnes →" : "← Swipe horizontally to view all columns →"}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-line bg-canvas/85">
                        <SortHeader
                          label={locale === "fr" ? "Dataset & Caractéristiques" : "Dataset & Traits"}
                          active={datasetSortCol === "name"}
                          dir={datasetSortDir}
                          onClick={() => toggleDatasetSort("name")}
                          className="pl-5"
                        />
                        <SortHeader
                          label={locale === "fr" ? "Tâche" : "Task"}
                          active={datasetSortCol === "task"}
                          dir={datasetSortDir}
                          onClick={() => toggleDatasetSort("task")}
                        />
                        <SortHeader
                          label={locale === "fr" ? "Taille / Volume" : "Size / Volume"}
                          active={datasetSortCol === "size"}
                          dir={datasetSortDir}
                          onClick={() => toggleDatasetSort("size")}
                        />
                        <SortHeader
                          label={locale === "fr" ? "Langues" : "Languages"}
                          active={datasetSortCol === "languages"}
                          dir={datasetSortDir}
                          onClick={() => toggleDatasetSort("languages")}
                        />
                        <SortHeader
                          label={locale === "fr" ? "Licence" : "License"}
                          active={datasetSortCol === "license"}
                          dir={datasetSortDir}
                          onClick={() => toggleDatasetSort("license")}
                          className="pr-5"
                        />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredDatasets.map((ds) => (
                        <tr
                          key={ds.id}
                          className={`transition-colors hover:bg-canvas/60 ${
                            ds.isOurs ? "bg-forest/[0.03]" : ""
                          }`}
                        >
                          <td className="px-4 py-4 pl-5 align-top">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display font-bold text-ink">{ds.name}</span>
                                {ds.isOurs && (
                                  <span className="rounded-full bg-forest px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-white">
                                    Ours
                                  </span>
                                )}
                              </div>
                              <p className="text-xs leading-relaxed text-muted">{t(ds.domainAndTraits)}</p>
                            </div>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <span className="inline-block rounded-full border border-line bg-canvas px-2.5 py-0.5 font-mono text-[11px] font-semibold text-tealbrand whitespace-nowrap">
                              {taskLabelOf(ds.task)}
                            </span>
                          </td>
                          <td className="px-4 py-4 align-top font-mono text-xs font-semibold text-ink whitespace-nowrap">
                            {t(ds.sizeSummary)}
                          </td>
                          <td className="px-4 py-4 align-top text-xs font-medium text-ink">
                            {t(ds.languages)}
                          </td>
                          <td className="px-4 py-4 pr-5 align-top font-mono text-xs font-semibold text-ink whitespace-nowrap">
                            {ds.license}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Community Contribution Callout */}
              <div className="card-atom flex flex-col items-start justify-between gap-4 border-l-4 border-l-forest p-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="font-display text-base font-bold text-ink">
                    {locale === "fr"
                      ? "Il manque un dataset clé ou un benchmark sur votre tâche ?"
                      : "Missing a key dataset or benchmark for your task?"}
                  </div>
                  <p className="text-sm text-muted">
                    {locale === "fr"
                      ? "Chercheurs et développeurs : proposez un jeu de données ouvert (texte, vision, OCR, voix, vidéo, agents) ou un script d'évaluation reproductible."
                      : "Researchers and developers: propose an open dataset (text, vision, OCR, speech, video, agents) or a reproducible evaluation script."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("submit")}
                  className="btn-pill-primary shrink-0 !px-5 !py-2.5 !text-sm"
                >
                  <span>{locale === "fr" ? "Contribuer à l'Observatoire" : "Contribute to Observatory"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {/* =================================================================
              TAB 3 : DETAILED AUDIT NOTES, PROTOCOLS & STRATEGIC COMPARISON
          ================================================================= */}
          {activeTab === "notes" && (
            <div className="space-y-6">
              <section id="notes-comparison" className="card-atom scroll-mt-24 space-y-5 overflow-hidden p-6 sm:p-7">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-bold text-ink">
                    {locale === "fr"
                      ? "Approche modulaire ouverte (ressources accessibles) vs API propriétaires"
                      : "Open Modular Approach (Accessible Hardware) vs Proprietary APIs"}
                  </h2>
                  <p className="text-base text-muted">
                    {locale === "fr"
                      ? "Comment atomiser et orchestrer des briques open-source pour rester maître de la confidentialité, des coûts et de l'adaptation — dès un CPU ou un GPU 8 Go."
                      : "How atomizing and orchestrating open-source bricks keeps you in control of privacy, cost, and adaptation — starting from a CPU or an 8 GB GPU."}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[660px] border-collapse text-left text-sm sm:text-base">
                    <thead>
                      <tr className="border-b-2 border-line font-mono text-xs uppercase tracking-wider text-muted sm:text-sm">
                        <th className="py-3.5 pr-5">{locale === "fr" ? "Critère" : "Dimension"}</th>
                        <th className="py-3.5 pr-5 text-forest">Sprint 1 · Voix (Démonstrateur #1)</th>
                        <th className="py-3.5 pr-5 text-ochre">Sprint 2 · OCR &amp; Documents</th>
                        <th className="py-3.5">
                          {locale === "fr" ? "API Propriétaire (réf.)" : "Proprietary API (ref.)"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {OPEN_LOCAL_COMPARISON.map((row, idx) => (
                        <tr key={idx}>
                          <td className="py-4 pr-5 font-semibold text-ink">{t(row.criterion)}</td>
                          <td className="py-4 pr-5 text-ink">{t(row.sprint1Voice)}</td>
                          <td className="py-4 pr-5 font-medium text-ink">{t(row.sprint2OcrRag)}</td>
                          <td className="py-4 text-muted">{t(row.proprietary)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Mobile Audit Axis Filter (< lg) */}
              <div className="flex flex-wrap gap-2 lg:hidden">
                {auditAxes.map((ax) => (
                  <button
                    key={ax.id}
                    type="button"
                    aria-pressed={axis === ax.id}
                    onClick={() => setAxis(ax.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      axis === ax.id
                        ? "bg-forest text-white shadow-sm"
                        : "border border-line bg-surface text-muted hover:text-ink"
                    }`}
                  >
                    {ax.label}
                  </button>
                ))}
              </div>

              <section className="space-y-5">
                {filteredPubs.map((pub) => {
                  const isOcr = pub.axis === "ocr";
                  return (
                    <article
                      key={pub.id}
                      id={`pub-${pub.id}`}
                      className={`card-atom-hover scroll-mt-24 space-y-5 p-6 sm:p-8 ${
                        isOcr
                          ? "border-l-4 border-l-ochre"
                          : pub.axis === "voice"
                          ? "border-l-4 border-l-forest"
                          : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold sm:text-sm ${
                              isOcr
                                ? "bg-ochre/15 text-ochre"
                                : pub.axis === "voice"
                                ? "bg-forest/15 text-forest"
                                : "bg-tealbrand/15 text-tealbrand"
                            }`}
                          >
                            <FileText className="h-4 w-4" />
                            {t(pub.tag)}
                          </span>
                          <span className="rounded-full border border-line bg-canvas px-3 py-1 font-mono text-xs font-semibold text-ink">
                            {t(pub.statusBadge)}
                          </span>
                        </div>
                        <span className="font-mono text-sm text-muted">{pub.date}</span>
                      </div>

                      <h3 className="font-display text-2xl font-bold leading-snug text-ink">{t(pub.title)}</h3>
                      <p className="text-base leading-relaxed text-muted">{t(pub.summary)}</p>

                      {pub.metricsHighlight && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {pub.metricsHighlight.map((m, i) => (
                            <div key={i} className="rounded-2xl border border-line bg-canvas px-4 py-3.5">
                              <div className={`font-mono text-xl font-bold ${isOcr ? "text-ochre" : "text-forest"}`}>
                                {m.val}
                              </div>
                              <div className="mt-0.5 text-sm text-muted">{t(m.label)}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      <ul className="space-y-2.5 pt-1 text-base text-ink">
                        {pub.keyFindings.map((item, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <Check className={`mt-1 h-5 w-5 shrink-0 ${isOcr ? "text-ochre" : "text-tealbrand"}`} />
                            <span>{renderInlineCode(t(item))}</span>
                          </li>
                        ))}
                      </ul>

                      {(pub.id === "tech-note-01" || pub.id === "ttt-lora-v1") && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => onNavigate("demo")}
                            className="btn-pill-primary !px-5 !py-2.5 !text-sm"
                          >
                            <Sparkles className="h-4 w-4" />
                            <span>{locale === "fr" ? "Tester le démonstrateur #1" : "Try Demo #1"}</span>
                          </button>
                        </div>
                      )}

                      {pub.id === "ocr-benchmark-protocol" && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => onNavigate("collaborate")}
                            className="btn-pill-ochre !px-5 !py-2.5 !text-sm"
                          >
                            <span>
                              {locale === "fr" ? "Contribuer au jeu de test OCR" : "Contribute to the OCR test set"}
                            </span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
