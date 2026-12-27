import React, { useMemo, useState } from "react";
import { BookOpen, Clock, GraduationCap, Users } from "lucide-react";
import type { PageId } from "../components/Navbar";
import { PageWithToc } from "../components/PageTocRail";
import { COURSES, type CourseTrack } from "../content/courses";
import { useI18n } from "../i18n/I18nContext";
import { UI_TEXT } from "../i18n/translations";

export const CoursesPage: React.FC<{ onNavigate: (p: PageId) => void }> = ({ onNavigate }) => {
  const { locale, t } = useI18n();
  const [track, setTrack] = useState<"all" | CourseTrack>("all");

  const filtered = track === "all" ? COURSES : COURSES.filter((c) => c.track === track);
  const foundationsCount = COURSES.filter((c) => c.track === "foundations").length;
  const appliedCount = COURSES.filter((c) => c.track === "applied").length;

  const tocSections = useMemo(
    () => [
      { id: "courses-tracks", label: locale === "fr" ? "Choisir un parcours" : "Choose a track" },
      ...filtered.map((c) => ({ id: `course-${c.id}`, label: t(c.axisTag) })),
    ],
    [filtered, locale, t]
  );

  const courseSidebarExtra = (
    <div className="card-atom space-y-2.5 p-4">
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
        {locale === "fr" ? "Parcours ouverts" : "Open Tracks"}
      </div>
      <button
        type="button"
        onClick={() => setTrack("foundations")}
        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
          track === "foundations" ? "bg-forest/12 text-forest" : "text-muted hover:bg-canvas hover:text-ink"
        }`}
      >
        <span>{locale === "fr" ? "Fondamentaux" : "Foundations"}</span>
        <span className="font-mono text-[11px]">{foundationsCount}</span>
      </button>
      <button
        type="button"
        onClick={() => setTrack("applied")}
        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
          track === "applied" ? "bg-ochre/12 text-ochre" : "text-muted hover:bg-canvas hover:text-ink"
        }`}
      >
        <span>{locale === "fr" ? "Ateliers Projets" : "Project Workshops"}</span>
        <span className="font-mono text-[11px]">{appliedCount}</span>
      </button>
      <button
        type="button"
        onClick={() => setTrack("all")}
        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
          track === "all" ? "bg-forest/12 text-forest" : "text-muted hover:bg-canvas hover:text-ink"
        }`}
      >
        <span>{locale === "fr" ? "Voir tout" : "Show all"}</span>
        <span className="font-mono text-[11px]">{COURSES.length}</span>
      </button>
    </div>
  );

  return (
    <PageWithToc currentPage="courses" sections={tocSections} onNavigate={onNavigate} extra={courseSidebarExtra}>
    <div className="space-y-10 animate-fade-up">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <div className="font-mono text-sm font-semibold uppercase tracking-[0.16em] text-ochre">
            DeepAtomize Learn · {locale === "fr" ? "Fondamentaux & Projets Ouverts" : "Foundations & Open Projects"}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            {t(UI_TEXT.courses.title)}
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-muted">{t(UI_TEXT.courses.subtitle)}</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("submit")}
          className="btn-pill-primary shrink-0 self-start sm:self-auto"
        >
          <GraduationCap className="h-5 w-5" />
          <span>{locale === "fr" ? "Demander une formation" : "Request a course"}</span>
        </button>
      </div>

      {/* Track Filter Pills */}
      <div id="courses-tracks" className="flex scroll-mt-24 flex-wrap gap-2">
        {(
          [
            ["all", locale === "fr" ? `Tous les parcours (${COURSES.length})` : `All tracks (${COURSES.length})`],
            [
              "foundations",
              locale === "fr"
                ? "Fondamentaux (Maths · Python · ML · DL)"
                : "Foundations (Math · Python · ML · DL)",
            ],
            ["applied", locale === "fr" ? "Ateliers Projets DeepAtomize" : "DeepAtomize Project Workshops"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={track === id}
            onClick={() => setTrack(id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              track === id
                ? "bg-forest text-white shadow-sm"
                : "border border-line bg-surface text-muted hover:border-forest/50 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((course) => {
          const isFoundation = course.track === "foundations";
          return (
            <div
              key={course.id}
              id={`course-${course.id}`}
              className={`card-atom-hover scroll-mt-24 flex flex-col justify-between gap-6 p-7 sm:p-8 ${
                isFoundation ? "border-t-4 border-t-forest" : "border-t-4 border-t-ochre"
              }`}
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 font-semibold ${
                        isFoundation ? "bg-forest/12 text-forest" : "bg-ochre/12 text-ochre"
                      }`}
                    >
                      {t(course.status)}
                    </span>
                    <span className="rounded-full border border-line bg-canvas px-3 py-1 font-mono text-xs font-medium text-ink">
                      {t(course.axisTag)}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                    <Clock className="h-3.5 w-3.5" />
                    {t(course.duration)}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
                  {t(course.title)}
                </h2>

                <div className="inline-flex items-center gap-2 text-sm font-semibold text-tealbrand">
                  <Users className="h-4 w-4" />
                  <span>{t(course.level)}</span>
                </div>

                <p className="text-base leading-relaxed text-muted">{t(course.description)}</p>

                <div className="space-y-2.5 border-t border-line pt-4 text-sm sm:text-base">
                  {course.modules.map((m, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-ink">
                      <BookOpen className={`mt-1 h-4 w-4 shrink-0 ${isFoundation ? "text-forest" : "text-ochre"}`} />
                      <span>{t(m)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate("submit")}
                className="btn-pill-outline w-full !py-3 !text-sm sm:!text-base"
              >
                {locale === "fr" ? "Être prévenu à l'ouverture / Demander" : "Get notified / Request workshop"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
    </PageWithToc>
  );
};
