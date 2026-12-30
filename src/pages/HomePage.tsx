import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  FileScan,
  GraduationCap,
  Handshake,
  Layers,
  Mic,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { AtomHeroGraphic } from "../components/AtomHeroGraphic";
import type { PageId } from "../components/Navbar";
import { SITE_CONFIG } from "../config/site.config";
import { useI18n } from "../i18n/I18nContext";
import { UI_TEXT } from "../i18n/translations";

export const HomePage: React.FC<{ onNavigate: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale, t } = useI18n();
  const [activeBand, setActiveBand] = useState<string>("home-hero");

  const homeSections = [
    { id: "home-hero", label: locale === "fr" ? "Vision" : "Vision" },
    { id: "home-axes", label: locale === "fr" ? "Domaines IA" : "AI Domains" },
    { id: "home-sprints", label: locale === "fr" ? "Sprints" : "Sprints" },
    { id: "home-pillars", label: locale === "fr" ? "Approche" : "Approach" },
    { id: "home-join", label: locale === "fr" ? "Rejoindre" : "Join" },
  ];

  useEffect(() => {
    if (typeof window === "undefined") return;
    const ids = ["home-hero", "home-axes", "home-sprints", "home-pillars", "home-join"];
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) setActiveBand(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.25] }
    );
    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const jumpToBand = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveBand(id);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const metrics = [
    {
      val: "+4,53 chrF++",
      label:
        locale === "fr"
          ? "Gain traduction Lingala (FLORES+, Djioni & Congo Everyday)"
          : "Lingala translation gain (FLORES+, Djioni & Congo Everyday)",
      accent: "text-[#60A5FA]",
    },
    {
      val: "93,1 %",
      label:
        locale === "fr"
          ? "Réussite Agent (suite interne · 29 cas pratiques)"
          : "Agent pass rate (internal 29-case suite)",
      accent: "text-[#22D3EE]",
    },
    {
      val: "0 %",
      label:
        locale === "fr"
          ? "Débuts coupés ASR (FLEURS ln_cd, N = 63) & boucles texte"
          : "Clipped ASR starts (FLEURS ln_cd, N = 63) & text loops",
      accent: "text-[#FBBF24]",
    },
    {
      val: "GPU 8 Go",
      label:
        locale === "fr"
          ? "Empreinte estimée (~5 Go VRAM · 100 % open-source)"
          : "Estimated footprint (~5 GB VRAM · 100% open-source)",
      accent: "text-[#22D3EE]",
    },
  ];

  const axes = [
    {
      num: "01.",
      icon: Cpu,
      accent: "text-forest",
      badgeBg: "bg-forest/12 text-forest",
      title: locale === "fr" ? "Modèles de Langage, Agents & RAG" : "Language Models, Agents & RAG",
      desc:
        locale === "fr"
          ? "Concevoir des assistants fiables et des systèmes de recherche documentaire à partir de modèles ouverts compacts, avec outils sécurisés et réponses vérifiables."
          : "Building reliable assistants and document search systems from compact open models, with safe tools and verifiable answers.",
    },
    {
      num: "02.",
      icon: FileScan,
      accent: "text-ochre",
      badgeBg: "bg-ochre/12 text-ochre",
      title: locale === "fr" ? "Vision, Image & Numérisation (OCR)" : "Vision, Image & Digitization (OCR)",
      desc:
        locale === "fr"
          ? "Compréhension d'images, extraction de tableaux, formulaires, factures et archives papier — en combinant briques spécialisées légères et VLM ouverts."
          : "Image understanding, table and form extraction, invoices, and paper archives — combining lightweight specialized bricks with open VLMs.",
    },
    {
      num: "03.",
      icon: Mic,
      accent: "text-tealbrand",
      badgeBg: "bg-tealbrand/12 text-tealbrand",
      title: locale === "fr" ? "Voix, Traduction & Langues peu dotées" : "Speech, Translation & Underrepresented Languages",
      desc:
        locale === "fr"
          ? "Notre 1er démonstrateur concret : assembler transcription, traduction spécialisée et synthèse vocale pour lever la barrière de la langue et de l'écrit."
          : "Our first live demonstrator: orchestrating transcription, specialized translation, and speech synthesis to remove language and literacy barriers.",
    },
    {
      num: "04.",
      icon: Database,
      accent: "text-forest",
      badgeBg: "bg-forest/12 text-forest",
      title: locale === "fr" ? "Données, Vidéo & Observatoire Benchmarks" : "Data, Video & Benchmarks Observatory",
      desc:
        locale === "fr"
          ? "Recenser les datasets et comparer objectivement les modèles par tâche (texte, vision, OCR, voix, vidéo) pour aider chercheurs et développeurs à choisir vite et bien."
          : "Cataloging datasets and objectively comparing models by task (text, vision, OCR, speech, video) so researchers and developers can choose clearly.",
    },
  ];

  const pillars = [
    {
      icon: Layers,
      color: "text-forest",
      title: locale === "fr" ? "Atomiser & orchestrer" : "Atomize & Orchestrate",
      desc:
        locale === "fr"
          ? "Plutôt que dépendre d'un modèle monolithique coûteux, nous décomposons chaque tâche en briques spécialisées, remplaçables et évaluables indépendamment."
          : "Rather than relying on costly monoliths, we decompose each task into specialized, swappable, independently benchmarked building blocks.",
    },
    {
      icon: ShieldCheck,
      color: "text-tealbrand",
      title: locale === "fr" ? "Faisabilité sur ressources limitées" : "Feasible on Modest Hardware",
      desc:
        locale === "fr"
          ? "Prouver qu'une IA utile et confidentielle peut tourner sur des ressources accessibles (CPU, GPU 4–8 Go) — sans barrière d'infrastructure infranchissable."
          : "Proving that useful, private AI can run on accessible resources (CPU, 4–8 GB GPU) — without insurmountable infrastructure barriers.",
    },
    {
      icon: GraduationCap,
      color: "text-ochre",
      title: locale === "fr" ? "Recherche ouverte & transmission" : "Open Research & Knowledge Sharing",
      desc:
        locale === "fr"
          ? "Observatoire neutre multi-tâches, formations fondamentales (maths, ML, DL) et Hub communautaire ouvert à tous les profils dans le monde."
          : "Neutral multi-task Observatory, foundational courses (math, ML, DL), and an open community Hub welcoming builders worldwide.",
    },
  ];

  return (
    <div className="relative animate-fade-up">
      {/* Subtle Floating Section Rail on Wide Monitors (zero overlap with 1440px content) */}
      <nav
        aria-label={locale === "fr" ? "Sommaire de la page d'accueil" : "Home sections"}
        className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1 rounded-2xl border border-line bg-surface/90 p-2 shadow-lg backdrop-blur-md min-[1720px]:flex"
      >
        {homeSections.map((sec) => {
          const active = activeBand === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => jumpToBand(sec.id)}
              className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-left font-mono text-[11px] font-semibold transition-colors ${
                active
                  ? "bg-forest/12 text-forest"
                  : "text-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  active ? "bg-forest" : "bg-line"
                }`}
              />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </nav>

      {/* BAND 1 — Full-Bleed Atmospheric Hero */}
      <section id="home-hero" className="band-sovereign bg-dot-grid-hero relative scroll-mt-20 overflow-hidden text-white">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 sm:py-16 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6]/20 px-3 py-1 font-semibold text-[#93C5FD] ring-1 ring-[#3B82F6]/45 sm:px-3.5">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  {t(UI_TEXT.home.badgeOpen)}
                </span>
                <span className="rounded-full border border-[#FBBF24]/45 bg-[#FBBF24]/15 px-3 py-1 font-mono text-[11px] font-semibold text-[#FDE68A] sm:px-3.5 sm:text-xs">
                  {t(UI_TEXT.home.badgeSprints)}
                </span>
              </div>

              <div className="space-y-2.5">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] sm:text-sm sm:tracking-[0.18em]">
                  <span className="text-[#60A5FA]">Deep</span>
                  <span className="text-[#22D3EE]">Atomize</span>
                  <span className="text-white/60"> · {SITE_CONFIG.slogan}</span>
                </p>
                <h1 className="font-display text-3xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[52px]">
                  {t(UI_TEXT.home.heroTitle)}
                </h1>
              </div>

              <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-lg">
                {t(UI_TEXT.home.heroLead)}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 sm:gap-3.5">
                <button type="button" onClick={() => onNavigate("demo")} className="btn-pill-luminous">
                  <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>{t(UI_TEXT.home.ctaDemo)}</span>
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("collaborate")}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/20 sm:px-7 sm:py-3.5 sm:text-base"
                >
                  <Handshake className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>{t(UI_TEXT.home.ctaCollaborate)}</span>
                </button>
              </div>
            </div>

            {/* Atom Nucleus Graphic — Plain-language Modalities + N2 Neural Core */}
            <div className="min-w-0 lg:col-span-5">
              <AtomHeroGraphic onDark />
            </div>
          </div>

          {/* Hairline Divider + Centered Bold Metrics Strip */}
          <div className="mt-8 border-t border-white/15 pt-7 sm:mt-10 sm:pt-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70 sm:text-sm sm:tracking-[0.16em]">
                {t(UI_TEXT.home.metricsTitle)}
              </span>
              <button
                type="button"
                onClick={() => onNavigate("publications")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] transition-colors hover:text-white sm:text-sm"
              >
                <span>{t(UI_TEXT.home.metricsLink)}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
              {metrics.map((m) => (
                <div key={m.label} className="min-w-0 space-y-1 text-left">
                  <div className={`break-words font-mono text-xl font-bold tracking-tight sm:text-3xl lg:text-4xl ${m.accent}`}>
                    {m.val}
                  </div>
                  <div className="text-xs font-medium leading-snug text-white/75 sm:text-sm md:text-base">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2 — Crisp Pure White in Day / Night Surface in Dark */}
      <section id="home-axes" className="scroll-mt-20 bg-surface py-14 sm:py-24">
        <div className="mx-auto max-w-[1440px] space-y-10 px-4 sm:space-y-12 sm:px-8">
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-sm font-semibold uppercase tracking-[0.16em] text-tealbrand">
              {t(UI_TEXT.home.axesEyebrow)}
            </div>
            <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[42px]">
              {t(UI_TEXT.home.axesTitle)}
            </h2>
            <p className="text-lg leading-relaxed text-muted">{t(UI_TEXT.home.axesSubtitle)}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {axes.map((axis) => {
              const Icon = axis.icon;
              return (
                <div
                  key={axis.num}
                  className="flex flex-col gap-5 rounded-3xl border border-line bg-canvas p-7 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-forest/50 hover:shadow-lg sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-3xl font-bold ${axis.accent}`}>{axis.num}</span>
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${axis.badgeBg}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">{axis.title}</h3>
                    <p className="text-base leading-relaxed text-muted">{axis.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BAND 3 — Cool Slate Mist in Day / Deep Navy in Dark: Our 2 Concrete Sprints */}
      <section id="home-sprints" className="scroll-mt-20 border-y border-line bg-canvas py-14 sm:py-24">
        <div className="mx-auto max-w-[1440px] space-y-10 px-4 sm:space-y-12 sm:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="font-mono text-sm font-semibold uppercase tracking-[0.16em] text-ochre">
                {t(UI_TEXT.home.sprintsEyebrow)}
              </div>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[42px]">
                {t(UI_TEXT.home.sprintsTitle)}
              </h2>
              <p className="text-lg leading-relaxed text-muted">{t(UI_TEXT.home.sprintsSubtitle)}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("solutions")}
              className="btn-pill-outline shrink-0 self-start md:self-auto"
            >
              <span>{t(UI_TEXT.home.ctaSolutions)}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Sprint 1 Card */}
            <div className="flex min-w-0 flex-col justify-between gap-6 rounded-3xl border-2 border-forest bg-surface p-5 shadow-sm sm:gap-7 sm:p-10">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-forest px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-white sm:text-sm">
                    SPRINT 1 · LIVE V1.4
                  </span>
                  <span className="font-mono text-sm font-semibold text-forest">
                    {locale === "fr" ? "Voix & Autonomie" : "Voice & Autonomy"}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">
                  {locale === "fr"
                    ? "Assistant Vocal Multi-tour en Lingala (prochaine étape : Fang)"
                    : "Multi-Turn Lingala Voice Assistant (Next Target: Fang)"}
                </h3>

                <p className="text-base leading-relaxed text-muted">
                  {locale === "fr"
                    ? "Conçu pour permettre à un parent ou citoyen de suivre la scolarité de ses enfants, comprendre des symptômes de santé ou réaliser ses démarches en toute autonomie. La V1.4 intègre le chat multi-tour et notre traduction Lingala spécialisée ; la V2 prépare le Fang."
                    : "Built so any parent or citizen can follow their child's schooling, check health symptoms, or handle civic steps autonomously. V1.4 ships multi-turn chat and our specialized Lingala translator; V2 expands to Fang."}
                </p>

                <ul className="space-y-2.5 text-base text-ink">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-forest" />
                    <span>
                      {locale === "fr"
                        ? "Mesuré : +4,53 chrF++ en traduction sur FLORES+, Djioni & Congo Everyday ; 93,1 % sur notre suite interne (29 cas) ; 0 % de mots coupés sur FLEURS"
                        : "Measured: +4.53 chrF++ translation gain on FLORES+, Djioni & Congo Everyday; 93.1% on our 29-case internal suite; 0% clipped starts on FLEURS"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-forest" />
                    <span>
                      {locale === "fr"
                        ? "Orchestré sur GPU 8 Go (~5 Go VRAM), avec anonymisation et garantie zéro clonage vocal"
                        : "Orchestrated on an 8 GB GPU (~5 GB VRAM), with anonymization and a zero voice-cloning guarantee"}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button type="button" onClick={() => onNavigate("demo")} className="btn-pill-primary">
                  <Sparkles className="h-4 w-4" />
                  <span>{locale === "fr" ? "Tester la démo V1.4" : "Open V1.4 Demo"}</span>
                </button>
                <button type="button" onClick={() => onNavigate("collaborate")} className="btn-pill-outline">
                  <span>{locale === "fr" ? "Rejoindre V2 Fang" : "Join V2 Fang"}</span>
                </button>
              </div>
            </div>

            {/* Sprint 2 Card — Document Digitization */}
            <div className="flex min-w-0 flex-col justify-between gap-6 rounded-3xl border-2 border-ochre bg-surface p-5 shadow-sm sm:gap-7 sm:p-10">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-ochre px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-white sm:text-sm">
                    SPRINT 2 · PROCHAIN SPRINT
                  </span>
                  <span className="font-mono text-sm font-semibold text-ochre">
                    {locale === "fr" ? "Numérisation & Documents" : "Document Digitization"}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">
                  {locale === "fr"
                    ? "Numérisation privée de documents papier (OCR)"
                    : "Private Paper Document Digitization (OCR)"}
                </h3>

                <p className="text-base leading-relaxed text-muted">
                  {locale === "fr"
                    ? "Un outil open-source et privé pour transformer archives, cahiers scolaires, factures, actes civils et dossiers médicaux en fichiers numériques structurés et faciles à rechercher sur ressources modestes, sans envoyer vos pièces sur un cloud externe."
                    : "A private open-source tool turning paper archives, school notebooks, invoices, civil certificates, and medical files into structured searchable files on modest hardware, without external cloud uploads."}
                </p>

                <ul className="space-y-2.5 text-base text-ink">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-ochre" />
                    <span>
                      {locale === "fr"
                        ? "Lit scans anciens, photos smartphone, tableaux, tampons et formulaires"
                        : "Reads aged scans, smartphone photos, tables, stamps, and forms"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-ochre" />
                    <span>
                      {locale === "fr"
                        ? "Export propre en texte structuré et PDF interrogeable, évalué ouvertement"
                        : "Clean export to structured text and searchable PDF, openly benchmarked"}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button type="button" onClick={() => onNavigate("publications")} className="btn-pill-ochre">
                  <FileScan className="h-4 w-4" />
                  <span>{locale === "fr" ? "Voir le protocole d'évaluation" : "View evaluation protocol"}</span>
                </button>
                <button type="button" onClick={() => onNavigate("collaborate")} className="btn-pill-outline">
                  <span>{locale === "fr" ? "Collaborer sur le projet" : "Collaborate on project"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 4 — Crisp Pure White in Day: Core Pillars */}
      <section id="home-pillars" className="scroll-mt-20 bg-surface py-14 sm:py-24">
        <div className="mx-auto max-w-[1440px] space-y-10 px-4 sm:space-y-12 sm:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              {t(UI_TEXT.home.pillarsTitle)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("courses")}
              className="inline-flex items-center gap-1.5 text-base font-semibold text-forest hover:underline"
            >
              <span>{locale === "fr" ? "Découvrir nos formations" : "Explore our courses"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="space-y-4 rounded-3xl border border-line bg-canvas p-7 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-forest/50 hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface">
                    <Icon className={`h-6 w-6 ${pillar.color}`} />
                  </div>
                  <h3 className="font-display text-xl font-bold text-ink">{pillar.title}</h3>
                  <p className="text-base leading-relaxed text-muted">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BAND 5 — Atmospheric Closing Call-to-Collaborate & Hub Banner */}
      <section id="home-join" className="band-sovereign relative scroll-mt-20 overflow-hidden py-14 text-white sm:py-24">
        <div className="mx-auto max-w-5xl space-y-6 px-4 text-center sm:space-y-7 sm:px-8">
          <div className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-[#22D3EE]">
            {SITE_CONFIG.hubName} · {SITE_CONFIG.slogan}
          </div>
          <h2 className="font-display text-3xl font-semibold leading-tight text-white sm:text-5xl">
            {locale === "fr"
              ? "Construisons ensemble une IA ouverte, utile et accessible à chacun."
              : "Let's build open, useful, barrier-free AI together."}
          </h2>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-white/80 sm:text-xl">
            {locale === "fr"
              ? "Rejoignez notre appel à collaborer (ingénieurs, chercheurs, locuteurs natifs, enseignants, soignants) ou partagez vos jeux de données et modèles sur le Hub."
              : "Join our open call for collaboration (engineers, researchers, native speakers, educators, clinicians) or share your datasets and models on the Hub."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
            <button type="button" onClick={() => onNavigate("collaborate")} className="btn-pill-luminous">
              <Handshake className="h-5 w-5" />
              <span>{t(UI_TEXT.home.ctaCollaborate)}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("hub")}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-base font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-white/20"
            >
              <span>{t(UI_TEXT.home.ctaHub)}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("submit")}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-transparent px-6 py-3.5 text-base font-semibold text-white/90 transition-all hover:bg-white/10 hover:text-white"
            >
              <Upload className="h-4 w-4" />
              <span>{t(UI_TEXT.home.ctaSubmit)}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
