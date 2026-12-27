import React from "react";
import { Globe, Menu, Moon, Sparkles, Sun, X } from "lucide-react";
import { SITE_CONFIG } from "../config/site.config";
import { useI18n } from "../i18n/I18nContext";
import { UI_TEXT } from "../i18n/translations";
import { BrandLogo } from "./BrandLogo";

export type PageId =
  | "home"
  | "demo"
  | "hub"
  | "solutions"
  | "courses"
  | "publications"
  | "collaborate"
  | "submit"
  | "privacy";

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  dark: boolean;
  onToggleDark: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, dark, onToggleDark }) => {
  const { locale, toggleLocale, t } = useI18n();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const links: Array<{ id: PageId; label: string }> = [
    { id: "home", label: t(UI_TEXT.nav.home) },
    { id: "solutions", label: t(UI_TEXT.nav.solutions) },
    { id: "hub", label: t(UI_TEXT.nav.hub) },
    { id: "courses", label: t(UI_TEXT.nav.courses) },
    { id: "publications", label: t(UI_TEXT.nav.publications) },
    { id: "collaborate", label: t(UI_TEXT.nav.collaborate) },
  ];

  const go = (id: PageId) => {
    onNavigate(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-2.5 sm:gap-3 sm:px-8 sm:py-3">
        {/* Brand — N2 · D-Atome Neuronal */}
        <button
          type="button"
          onClick={() => go("home")}
          className="group flex min-w-0 shrink-0 items-center gap-2 text-left focus:outline-none sm:gap-2.5"
        >
          <BrandLogo
            size={36}
            className="h-8 w-8 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9"
          />
          <div className="min-w-0 leading-tight whitespace-nowrap">
            <div className="font-display text-base tracking-tight sm:text-lg">
              <span className="font-bold text-forest">Deep</span>
              <span className="font-bold text-tealbrand">Atomize</span>
            </div>
            <div className="hidden font-mono text-[11px] text-muted sm:block">{SITE_CONFIG.slogan}</div>
          </div>
        </button>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-0.5 xl:gap-1 lg:flex" aria-label="Primary">
          {links.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[14px] font-medium transition-colors xl:px-3.5 xl:text-[15px] ${
                  active
                    ? "bg-forest/14 font-semibold text-forest"
                    : "text-muted hover:bg-elevated hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            title="FR / EN"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs font-semibold text-ink transition-colors hover:border-forest/50"
          >
            <Globe className="h-3.5 w-3.5 text-tealbrand" />
            <span>{locale.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label="Toggle theme"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-canvas text-muted transition-colors hover:border-forest/50 hover:text-ink"
          >
            {dark ? <Sun className="h-4 w-4 text-ochre" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => go("submit")}
            className="hidden whitespace-nowrap rounded-full border border-line bg-canvas px-3.5 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-ochre/60 hover:text-ochre md:inline-flex"
          >
            {t(UI_TEXT.nav.ctaDeposit)}
          </button>

          <button
            type="button"
            onClick={() => go("demo")}
            className={`hidden items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold shadow-sm transition-all sm:inline-flex ${
              currentPage === "demo"
                ? "bg-ochre text-white"
                : "bg-forest text-white hover:bg-forest/90"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t(UI_TEXT.nav.ctaDemo)}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-canvas text-ink lg:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-line bg-surface px-4 py-4 shadow-lg lg:hidden">
          <div className="flex flex-col gap-1.5">
            {links.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`rounded-xl px-4 py-2.5 text-left text-base font-medium ${
                  currentPage === item.id ? "bg-forest/15 font-semibold text-forest" : "text-ink hover:bg-elevated"
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="mt-2 grid grid-cols-1 gap-2 border-t border-line pt-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => go("demo")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t(UI_TEXT.nav.ctaDemo)}</span>
              </button>
              <button
                type="button"
                onClick={() => go("submit")}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-canvas px-4 py-2.5 text-sm font-semibold text-ink"
              >
                <span>{t(UI_TEXT.nav.submit)}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
