import React from "react";
import { SITE_CONFIG } from "../config/site.config";
import { useI18n } from "../i18n/I18nContext";
import { BrandLogo } from "./BrandLogo";
import type { PageId } from "./Navbar";

export const Footer: React.FC<{ onNavigate: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale } = useI18n();
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-10 sm:px-8 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-lg text-ink">
            <BrandLogo size={28} className="shrink-0" />
            <span>
              <span className="font-bold text-forest">Deep</span>
              <span className="font-bold text-tealbrand">Atomize</span>
            </span>
            <span className="font-mono text-xs font-normal text-ochre sm:text-sm">· {SITE_CONFIG.slogan}</span>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-muted">
            {locale === "fr"
              ? "Atomiser et orchestrer l'IA open-source sur ressources accessibles (texte, vision, documents, voix, agents, vidéo) — avec un Observatoire Benchmarks multi-tâches, des formations fondamentales et un Hub communautaire."
              : "Atomizing and orchestrating open-source AI on accessible hardware (text, vision, documents, speech, agents, video) — with a multi-task Benchmarks Observatory, foundational courses, and an open community Hub."}
          </p>
        </div>

        <nav
          aria-label={locale === "fr" ? "Liens de pied de page" : "Footer links"}
          className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm font-semibold text-muted sm:flex sm:flex-wrap sm:gap-5"
        >
          <button type="button" onClick={() => onNavigate("demo")} className="text-left transition-colors hover:text-forest">
            {locale === "fr" ? "Démo V1.4" : "Demo V1.4"}
          </button>
          <button type="button" onClick={() => onNavigate("solutions")} className="text-left transition-colors hover:text-forest">
            {locale === "fr" ? "Projets & Sprints" : "Projects & Sprints"}
          </button>
          <button type="button" onClick={() => onNavigate("hub")} className="text-left transition-colors hover:text-forest">
            {SITE_CONFIG.hubName}
          </button>
          <button type="button" onClick={() => onNavigate("publications")} className="text-left transition-colors hover:text-forest">
            Benchmarks
          </button>
          <button type="button" onClick={() => onNavigate("collaborate")} className="text-left transition-colors hover:text-forest">
            {locale === "fr" ? "Collaborer" : "Collaborate"}
          </button>
          <button type="button" onClick={() => onNavigate("submit")} className="text-left transition-colors hover:text-ochre">
            {locale === "fr" ? "Déposer" : "Submit"}
          </button>
          <button type="button" onClick={() => onNavigate("privacy")} className="col-span-2 text-left transition-colors hover:text-ink sm:col-span-1">
            {locale === "fr" ? "Confidentialité & Licences" : "Privacy & Licenses"}
          </button>
        </nav>
      </div>
    </footer>
  );
};
