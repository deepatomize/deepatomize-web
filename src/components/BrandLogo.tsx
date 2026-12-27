import React, { useId } from "react";

interface BrandLogoProps {
  size?: number;
  onDark?: boolean;
  className?: string;
}

/**
 * DeepAtomize Brand Mark — N2 · D-Atome Neuronal (P2 · Cobalt & Cyan)
 * Geometric D monogram framing a 3-layer (2 -> 3 -> 1) neural network nucleus and orbital ring.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 38, onDark = false, className = "" }) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `da-n2-grad-${uid}`;

  const primary = onDark ? "#3B82F6" : "rgb(var(--accent-forest))";
  const secondary = onDark ? "#22D3EE" : "rgb(var(--accent-teal))";
  const accent = onDark ? "#FBBF24" : "rgb(var(--accent-ochre))";
  const ink = onDark ? "#F1F5F9" : "rgb(var(--text-ink))";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={primary} />
          <stop offset="100%" stopColor={secondary} />
        </linearGradient>
      </defs>

      {/* Outer D monogram spine + sweeping arc */}
      <path
        d="M14 11V53M14 11H30C43 11 52 20 52 32C52 44 43 53 30 53H14"
        stroke={`url(#${gradId})`}
        strokeWidth="4.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Orbital ring */}
      <ellipse
        cx="33"
        cy="32"
        rx="22"
        ry="9.5"
        transform="rotate(-26 33 32)"
        stroke={secondary}
        strokeOpacity="0.48"
        strokeWidth="1.9"
      />

      {/* 3-layer Neural Network Nucleus (2 -> 3 -> 1) */}
      <path
        d="M23 25L33 21M23 25L33 32M23 39L33 32M23 39L33 43M33 21L42 32M33 32L42 32M33 43L42 32"
        stroke={ink}
        strokeOpacity="0.72"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Layer 1 (2 input neurons) */}
      <circle cx="23" cy="25" r="2.8" fill={ink} />
      <circle cx="23" cy="39" r="2.8" fill={ink} />

      {/* Layer 2 (3 hidden neurons) */}
      <circle cx="33" cy="21" r="2.9" fill={primary} />
      <circle cx="33" cy="32" r="3.2" fill={accent} />
      <circle cx="33" cy="43" r="2.9" fill={secondary} />

      {/* Layer 3 (1 output neuron) */}
      <circle cx="42" cy="32" r="3.1" fill={primary} />
    </svg>
  );
};
