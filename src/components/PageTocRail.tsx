import React, { useEffect, useState } from "react";
import {
  ArrowUp,
  BarChart3,
  BookOpen,
  Box,
  Handshake,
  List,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { useI18n } from "../i18n/I18nContext";
import type { PageId } from "./Navbar";

export interface TocSectionItem {
  id: string;
  label: string;
}

interface PageTocRailProps {
  currentPage: PageId;
  sections: TocSectionItem[];
  onNavigate?: (p: PageId) => void;
  extra?: React.ReactNode;
}

export const PageTocRail: React.FC<PageTocRailProps> = ({
  currentPage,
  sections,
  onNavigate,
  extra,
}) => {
  const { locale } = useI18n();
  const [activeId, setActiveId] = useState<string>(sections[0]?.id || "");

  useEffect(() => {
    setActiveId(sections[0]?.id || "");
    if (sections.length === 0 || typeof window === "undefined") return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: [0, 0.25, 0.5],
      }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [sections]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveId(id);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const allQuickLinks: Array<{ id: PageId; icon: React.ComponentType<{ className?: string }>; label: string }> = [
    { id: "demo", icon: Sparkles, label: locale === "fr" ? "Démo vocale V1.3" : "V1.3 Voice Demo" },
    { id: "publications", icon: BarChart3, label: locale === "fr" ? "Observatoire Benchmarks" : "Benchmarks Observatory" },
    { id: "hub", icon: Box, label: "DeepAtomize Hub" },
    { id: "courses", icon: BookOpen, label: locale === "fr" ? "Formations" : "Courses" },
    { id: "collaborate", icon: Handshake, label: locale === "fr" ? "Appel à collaborer" : "Call to Collaborate" },
    { id: "submit", icon: Upload, label: locale === "fr" ? "Déposer une ressource" : "Submit a Resource" },
    { id: "privacy", icon: ShieldCheck, label: locale === "fr" ? "Confidentialité & Licences" : "Privacy & Licenses" },
  ];
  const quickLinks = allQuickLinks.filter((l) => l.id !== currentPage);

  return (
    <aside
      aria-label={locale === "fr" ? "Sommaire et accès rapides" : "Table of contents and quick links"}
      className="rail-scroll hidden shrink-0 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:w-60 lg:self-start lg:overflow-y-auto lg:pr-1 xl:w-64 2xl:w-72"
    >
      <div className="space-y-4">
        {sections.length > 0 && (
          <div className="card-atom p-4">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              <List className="h-3.5 w-3.5 text-tealbrand" />
              <span>{locale === "fr" ? "Sur cette page" : "On this page"}</span>
            </div>
            <nav className="space-y-0.5 border-l border-line">
              {sections.map((sec) => {
                const isActive = activeId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpTo(sec.id)}
                    className={`-ml-px block w-full border-l-2 py-1.5 pl-3 pr-2 text-left text-xs leading-snug transition-colors ${
                      isActive
                        ? "border-forest bg-forest/[0.06] font-semibold text-forest"
                        : "border-transparent text-muted hover:border-line hover:text-ink"
                    }`}
                  >
                    {sec.label}
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {extra}

        {onNavigate && (
          <div className="card-atom p-4">
            <div className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              {locale === "fr" ? "Accès rapides" : "Quick links"}
            </div>
            <div className="space-y-1">
              {quickLinks.slice(0, 5).map((link) => {
                const Icon = link.icon;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs font-medium text-muted transition-colors hover:bg-canvas hover:text-forest"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-tealbrand" />
                    <span className="truncate">{link.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-line pt-2.5">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center gap-1.5 px-2 text-[11px] font-semibold text-muted transition-colors hover:text-forest"
              >
                <ArrowUp className="h-3 w-3" />
                <span>{locale === "fr" ? "Haut de page" : "Back to top"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

interface PageWithTocProps extends PageTocRailProps {
  children: React.ReactNode;
}

export const PageWithToc: React.FC<PageWithTocProps> = ({
  currentPage,
  sections,
  onNavigate,
  extra,
  children,
}) => (
  <div className="flex flex-col gap-8 lg:flex-row lg:items-start xl:gap-10">
    <div className="min-w-0 flex-1 space-y-10">{children}</div>
    <PageTocRail
      currentPage={currentPage}
      sections={sections}
      onNavigate={onNavigate}
      extra={extra}
    />
  </div>
);
