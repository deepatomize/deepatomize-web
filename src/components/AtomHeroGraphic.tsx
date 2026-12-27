import React from "react";
import { useI18n } from "../i18n/I18nContext";

interface AtomHeroGraphicProps {
  onDark?: boolean;
}

export const AtomHeroGraphic: React.FC<AtomHeroGraphicProps> = ({ onDark = false }) => {
  const { locale } = useI18n();
  const nodeFill = onDark ? "#0A1A3A" : "rgb(var(--bg-surface))";
  const textPrimary = onDark ? "#F1F5F9" : "rgb(var(--text-ink))";
  const accentPrimary = onDark ? "#3B82F6" : "rgb(var(--accent-forest))";
  const accentCyan = onDark ? "#22D3EE" : "rgb(var(--accent-teal))";
  const accentAmber = onDark ? "#FBBF24" : "rgb(var(--accent-ochre))";

  const labels =
    locale === "fr"
      ? { voice: "VOIX", docs: "DOCS", text: "TEXTE", image: "IMAGE", data: "VIDÉO" }
      : { voice: "VOICE", docs: "DOCS", text: "TEXT", image: "IMAGE", data: "VIDEO" };

  return (
    <div className="relative mx-auto flex h-56 w-56 max-w-full items-center justify-center sm:h-[340px] sm:w-[340px]">
      {/* Soft Cobalt-Cyan-Amber glow */}
      <div
        className={`pointer-events-none absolute inset-4 rounded-full blur-3xl ${
          onDark
            ? "bg-gradient-to-tr from-[#3B82F6]/25 via-[#22D3EE]/20 to-[#FBBF24]/15"
            : "bg-gradient-to-tr from-forest/20 via-tealbrand/15 to-ochre/15"
        }`}
      />

      <svg viewBox="0 0 320 320" className="relative h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="hero-d-grad" x1="125" y1="120" x2="195" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={accentPrimary} />
            <stop offset="100%" stopColor={accentCyan} />
          </linearGradient>
        </defs>

        {/* Subtle static orbital ellipses */}
        <ellipse
          cx="160"
          cy="160"
          rx="132"
          ry="54"
          transform="rotate(-28 160 160)"
          fill="none"
          stroke={accentCyan}
          strokeOpacity="0.2"
          strokeWidth="1.2"
        />
        <ellipse
          cx="160"
          cy="160"
          rx="132"
          ry="54"
          transform="rotate(28 160 160)"
          fill="none"
          stroke={accentAmber}
          strokeOpacity="0.16"
          strokeWidth="1.2"
        />

        {/* Outer Orbit Ring (Plain-language modalities: VOIX, DOCS, TEXTE) */}
        <g className="animate-orbit-slow">
          <circle
            cx="160"
            cy="160"
            r="126"
            fill="none"
            stroke={accentPrimary}
            strokeOpacity="0.42"
            strokeWidth="1.6"
            strokeDasharray="7 7"
          />

          {/* Node 1: VOIX / VOICE */}
          <g transform="translate(160, 34)">
            <g className="animate-orbit-reverse" style={{ animationDuration: "30s", transformBox: "fill-box" }}>
              <circle r="24" fill={nodeFill} stroke={accentCyan} strokeWidth="2" />
              <text
                y="4"
                textAnchor="middle"
                fill={accentCyan}
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {labels.voice}
              </text>
            </g>
          </g>

          {/* Node 2: DOCS */}
          <g transform="translate(269, 223)">
            <g className="animate-orbit-reverse" style={{ animationDuration: "30s", transformBox: "fill-box" }}>
              <circle r="24" fill={nodeFill} stroke={accentAmber} strokeWidth="2" />
              <text
                y="4"
                textAnchor="middle"
                fill={accentAmber}
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {labels.docs}
              </text>
            </g>
          </g>

          {/* Node 3: TEXTE / TEXT */}
          <g transform="translate(51, 223)">
            <g className="animate-orbit-reverse" style={{ animationDuration: "30s", transformBox: "fill-box" }}>
              <circle r="24" fill={nodeFill} stroke={accentPrimary} strokeWidth="2" />
              <text
                y="4"
                textAnchor="middle"
                fill={onDark ? "#93C5FD" : accentPrimary}
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {labels.text}
              </text>
            </g>
          </g>
        </g>

        {/* Inner Counter-Orbit Ring (IMAGE, VIDÉO) */}
        <g className="animate-orbit-reverse">
          <circle
            cx="160"
            cy="160"
            r="84"
            fill="none"
            stroke={accentCyan}
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />

          {/* Node A: IMAGE */}
          <g transform="translate(244, 160)">
            <g className="animate-orbit-slow" style={{ animationDuration: "22s", transformBox: "fill-box" }}>
              <circle r="21" fill={nodeFill} stroke={accentCyan} strokeWidth="1.8" />
              <text
                y="3.5"
                textAnchor="middle"
                fill={textPrimary}
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {labels.image}
              </text>
            </g>
          </g>

          {/* Node B: VIDÉO / VIDEO */}
          <g transform="translate(76, 160)">
            <g className="animate-orbit-slow" style={{ animationDuration: "22s", transformBox: "fill-box" }}>
              <circle r="21" fill={nodeFill} stroke={accentAmber} strokeWidth="1.8" />
              <text
                y="3.5"
                textAnchor="middle"
                fill={textPrimary}
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {labels.data}
              </text>
            </g>
          </g>
        </g>

        {/* Core Nucleus: N2 · D-Atome Neuronal (2 -> 3 -> 1) */}
        <circle cx="160" cy="160" r="50" fill={nodeFill} stroke="url(#hero-d-grad)" strokeWidth="2.6" />
        <circle cx="160" cy="160" r="43" fill="none" stroke={accentCyan} strokeOpacity="0.25" strokeWidth="1" />

        <path
          d="M136 132V188M136 132H158C176 132 189 144.5 189 160C189 175.5 176 188 158 188H136"
          fill="none"
          stroke="url(#hero-d-grad)"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M148 150L162 144M148 150L162 160M148 170L162 160M148 170L162 176M162 144L176 160M162 160L176 160M162 176L176 160"
          stroke={textPrimary}
          strokeOpacity="0.72"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="148" cy="150" r="3.6" fill={textPrimary} />
        <circle cx="148" cy="170" r="3.6" fill={textPrimary} />
        <circle cx="162" cy="144" r="3.8" fill={accentPrimary} />
        <circle cx="162" cy="160" r="4.2" fill={accentAmber} />
        <circle cx="162" cy="176" r="3.8" fill={accentCyan} />
        <circle cx="176" cy="160" r="4" fill={accentPrimary} />
      </svg>
    </div>
  );
};
