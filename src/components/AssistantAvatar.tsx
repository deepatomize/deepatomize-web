import React, { useId } from "react";

interface AssistantAvatarProps {
  size?: "sm" | "md" | "lg";
  active?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-9 w-9", svg: 36 },
  md: { box: "h-12 w-12", svg: 48 },
  lg: { box: "h-16 w-16", svg: 64 },
} as const;

/**
 * Fusion du logo DeepAtomize (N2 · D-Atome Neuronal) et d'un avatar assistant vocal/IA :
 * un cœur neural Cobalt & Cyan avec antennes/ondes vocales discrètes et anneau orbital actif.
 */
export const AssistantAvatar: React.FC<AssistantAvatarProps> = ({
  size = "sm",
  active = false,
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const bgId = `da-av-bg-${uid}`;
  const dId = `da-av-d-${uid}`;
  const ringId = `da-av-ring-${uid}`;
  const dims = SIZE_MAP[size];

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl ${dims.box} ${className}`}
      aria-hidden="true"
    >
      {/* Subtle luminous halo when assistant is thinking/speaking */}
      {active && (
        <span className="pointer-events-none absolute -inset-1 rounded-[18px] bg-gradient-to-tr from-[#3B82F6]/45 via-[#22D3EE]/50 to-[#FBBF24]/35 opacity-90 blur-sm animate-pulse" />
      )}

      <svg
        width={dims.svg}
        height={dims.svg}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-full w-full drop-shadow-sm"
      >
        <defs>
          <linearGradient id={bgId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#07132B" />
            <stop offset="55%" stopColor="#0F2757" />
            <stop offset="100%" stopColor="#0A1B3D" />
          </linearGradient>
          <linearGradient id={dId} x1="16" y1="14" x2="50" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
          <linearGradient id={ringId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>

        {/* Rounded Cobalt-Midnight Bot Shell */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="18"
          fill={`url(#${bgId})`}
          stroke={`url(#${ringId})`}
          strokeOpacity={active ? "0.95" : "0.55"}
          strokeWidth={active ? "2.4" : "1.8"}
        />

        {/* Subtle side acoustic/voice bars (fusion Assistant Vocal + Logo) */}
        <path
          d="M8.5 26V38M55.5 26V38"
          stroke="#22D3EE"
          strokeOpacity={active ? "0.95" : "0.55"}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="8.5" cy="21.5" r="1.4" fill="#FBBF24" fillOpacity={active ? "1" : "0.75"} />
        <circle cx="55.5" cy="42.5" r="1.4" fill="#FBBF24" fillOpacity={active ? "1" : "0.75"} />

        {/* Orbital ring around the D-Atom */}
        <ellipse
          cx="32"
          cy="32"
          rx="20.5"
          ry="8.8"
          transform="rotate(-24 32 32)"
          stroke="#22D3EE"
          strokeOpacity={active ? "0.8" : "0.42"}
          strokeWidth="1.6"
        />

        {/* DeepAtomize N2 Geometric D Monogram */}
        <path
          d="M17.5 16V48M17.5 16H30.5C40.5 16 47.5 23 47.5 32C47.5 41 40.5 48 30.5 48H17.5"
          stroke={`url(#${dId})`}
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 3-Layer Neural Core (2 -> 3 -> 1) */}
        <path
          d="M24.5 26.5L32.5 23M24.5 26.5L32.5 32M24.5 37.5L32.5 32M24.5 37.5L32.5 41M32.5 23L40 32M32.5 32L40 32M32.5 41L40 32"
          stroke="#E2E8F0"
          strokeOpacity="0.72"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="24.5" cy="26.5" r="2.3" fill="#F8FAFC" />
        <circle cx="24.5" cy="37.5" r="2.3" fill="#F8FAFC" />
        <circle cx="32.5" cy="23" r="2.4" fill="#60A5FA" />
        <circle cx="32.5" cy="32" r="2.8" fill="#FBBF24" />
        <circle cx="32.5" cy="41" r="2.4" fill="#22D3EE" />
        <circle cx="40" cy="32" r="2.6" fill="#3B82F6" />
      </svg>
    </div>
  );
};
