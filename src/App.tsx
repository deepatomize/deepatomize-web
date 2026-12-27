import React, { useEffect, useState } from "react";
import { Footer } from "./components/Footer";
import { Navbar, type PageId } from "./components/Navbar";
import { I18nProvider } from "./i18n/I18nContext";
import { CollaboratePage } from "./pages/CollaboratePage";
import { CoursesPage } from "./pages/CoursesPage";
import { DemoPage } from "./pages/DemoPage";
import { HomePage } from "./pages/HomePage";
import { HubPage } from "./pages/HubPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { PublicationsPage } from "./pages/PublicationsPage";
import { SolutionsPage } from "./pages/SolutionsPage";
import { SubmitPage } from "./pages/SubmitPage";

const VALID_PAGES: PageId[] = [
  "home",
  "demo",
  "hub",
  "solutions",
  "courses",
  "publications",
  "collaborate",
  "submit",
  "privacy",
];

function readCurrentPage(): PageId {
  // Supporte les URLs propres (/demo, /collaborate) ET les anciens liens hash (#/demo)
  const hashRaw = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase() as PageId;
  if (VALID_PAGES.includes(hashRaw)) return hashRaw;
  const pathRaw = window.location.pathname.replace(/^\/+|\/+$/g, "").trim().toLowerCase() as PageId;
  return VALID_PAGES.includes(pathRaw) ? pathRaw : "home";
}

export const App: React.FC = () => {
  const [page, setPage] = useState<PageId>(() => (typeof window !== "undefined" ? readCurrentPage() : "home"));
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("da_theme") === "dark";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    window.localStorage.setItem("da_theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    // Normalise les anciens liens #/page vers /page si présents à l'ouverture
    if (window.location.hash.startsWith("#/")) {
      const target = readCurrentPage();
      const cleanPath = target === "home" ? "/" : `/${target}`;
      window.history.replaceState(null, "", cleanPath);
      setPage(target);
    }
    const onNavChange = () => setPage(readCurrentPage());
    window.addEventListener("popstate", onNavChange);
    window.addEventListener("hashchange", onNavChange);
    return () => {
      window.removeEventListener("popstate", onNavChange);
      window.removeEventListener("hashchange", onNavChange);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [page]);

  const navigate = (next: PageId) => {
    setPage(next);
    const nextPath = next === "home" ? "/" : `/${next}`;
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState(null, "", nextPath);
    }
  };

  return (
    <I18nProvider>
      <div className="flex min-h-screen flex-col overflow-x-clip bg-canvas text-ink">
        <Navbar
          currentPage={page}
          onNavigate={navigate}
          dark={dark}
          onToggleDark={() => setDark((d) => !d)}
        />
        <main className="w-full flex-1">
          {page === "home" ? (
            <HomePage onNavigate={navigate} />
          ) : (
            <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-8 sm:py-12">
              {page === "demo" && <DemoPage />}
              {page === "hub" && <HubPage onNavigate={navigate} />}
              {page === "solutions" && <SolutionsPage onNavigate={navigate} />}
              {page === "courses" && <CoursesPage onNavigate={navigate} />}
              {page === "publications" && <PublicationsPage onNavigate={navigate} />}
              {page === "collaborate" && <CollaboratePage onNavigate={navigate} />}
              {page === "submit" && <SubmitPage onNavigate={navigate} />}
              {page === "privacy" && <PrivacyPage onNavigate={navigate} />}
            </div>
          )}
        </main>
        <Footer onNavigate={navigate} />
      </div>
    </I18nProvider>
  );
};

export default App;
