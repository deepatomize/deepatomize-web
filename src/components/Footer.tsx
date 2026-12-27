import React from "react";
import { SITE_CONFIG } from "../config/site.config";
import { useI18n } from "../i18n/I18nContext";
import { BrandLogo } from "./BrandLogo";
import type { PageId } from "./Navbar";

export const Footer: React.FC<{ onNavigate: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale } = useI18n();
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5 font-display text-lg text-ink">
            <BrandLogo size={28} />
            <span>
              <span className="font-bold text-forest">Deep</span>
              <span className="font-bold text-tealbrand">Atomize</span>
            </span>
            <span className="font-mono text-sm font-normal text-ochre">· {SITE_CONFIG.slogan}</span>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-muted">
            {locale === "fr"
              ? "Atomiser et orchestrer l'IA open-source sur ressources accessibles (texte, vision, documents, voix, agents, vidéo) — avec un Observatoire Benchmarks multi-tâches, des formations fondamentales et un Hub communautaire."
              : "Atomizing and orchestrating open-source AI on accessible hardware (text, vision, documents, speech, agents, video) — with a multi-task Benchmarks Observatory, foundational courses, and an open community Hub."}
          </p>
        </div>

        <div className="flex flex-wrap gap-5 text-sm font-semibold text-muted">
          <button type="button" onClick={() => onNavigate("demo")} className="transition-colors hover:text-forest">
            {locale === "fr" ? "Démo V1.3" : "Demo V1.3"}
          </button>
          <button type="button" onClick={() => onNavigate("solutions")} className="transition-colors hover:text-forest">
            {locale === "fr" ? "Projets & Sprints" : "Projects & Sprints"}
          </button>
          <button type="button" onClick={() => onNavigate("hub")} className="transition-colors hover:text-forest">
            {SITE_CONFIG.hubName}
          </button>
          <button type="button" onClick={() => onNavigate("publications")} className="transition-colors hover:text-forest">
            Benchmarks
          </button>
          <button type="button" onClick={() => onNavigate("collaborate")} className="transition-colors hover:text-forest">
            {locale === "fr" ? "Collaborer" : "Collaborate"}
          </button>
          <button type="button" onClick={() => onNavigate("submit")} className="transition-colors hover:text-ochre">
            {locale === "fr" ? "Déposer" : "Submit"}
          </button>
          <button type="button" onClick={() => onNavigate("privacy")} className="transition-colors hover:text-ink">
            {locale === "fr" ? "Confidentialité & Licences" : "Privacy & Licenses"}
          </button>
        </div>
      </div>
    </footer>
  );
};
