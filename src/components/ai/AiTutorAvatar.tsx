"use client";

import React, { useId } from "react";

interface AiTutorAvatarProps {
  size?: "sm" | "md" | "lg";
  thinking?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<AiTutorAvatarProps["size"]>, string> = {
  sm: "w-7 h-7",
  md: "w-10 h-10",
  lg: "w-12 h-12",
};

/**
 * Emblème / mascotte animée du Tuteur IA PrépaSciences.
 * Associe l'esthétique académique CPGE (anneau orbital doré Maths/Physique)
 * à un visage d'assistant bienveillant (visière lumineuse + clignement naturel).
 * Toutes les animations respectent `prefers-reduced-motion: reduce`.
 */
export function AiTutorAvatar({
  size = "md",
  thinking = false,
  className = "",
}: AiTutorAvatarProps) {
  const uid = useId().replace(/:/g, "");
  const bgGradId = `ps-ai-bg-${uid}`;
  const visorGradId = `ps-ai-visor-${uid}`;
  const goldGradId = `ps-ai-gold-${uid}`;
  const glowGradId = `ps-ai-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={`${SIZE_MAP[size]} shrink-0 select-none ${
        thinking ? "ps-ai-avatar-thinking" : ""
      } ${className}`}
    >
      <defs>
        <linearGradient id={bgGradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A6E" />
          <stop offset="52%" stopColor="#3B1F7A" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>

        <linearGradient id={visorGradId} x1="16" y1="22" x2="48" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#091124" />
          <stop offset="100%" stopColor="#142342" />
        </linearGradient>

        <linearGradient id={goldGradId} x1="8" y1="12" x2="56" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5E3B3" />
          <stop offset="50%" stopColor="#E3C789" />
          <stop offset="100%" stopColor="#C6A15B" />
        </linearGradient>

        <radialGradient id={glowGradId} cx="50%" cy="30%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo orbital arrière (ellipse inclinée) */}
      <g className="ps-ai-orbit-ring" style={{ transformOrigin: "32px 32px" }}>
        <ellipse
          cx="32"
          cy="33"
          rx="27.5"
          ry="10.5"
          transform="rotate(-24 32 33)"
          stroke={`url(#${goldGradId})`}
          strokeWidth="1.65"
          strokeOpacity="0.82"
        />
        {/* Electron / étoile dorée en orbite */}
        <circle cx="56.5" cy="22" r="2.7" fill="#F5E3B3" />
        <circle cx="56.5" cy="22" r="4.6" fill="#E3C789" fillOpacity="0.28" />
      </g>

      {/* Antenne académique (étincelle dorée au sommet) */}
      <line
        x1="32"
        y1="15.5"
        x2="32"
        y2="9.5"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle
        cx="32"
        cy="7.5"
        r="2.8"
        fill={`url(#${goldGradId})`}
        className="ps-ai-spark-node"
      />

      {/* Corps / Tête arrondie de l'assistant */}
      <rect
        x="12"
        y="15"
        width="40"
        height="34"
        rx="14"
        fill={`url(#${bgGradId})`}
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.4"
      />

      {/* Reflet vitré supérieur */}
      <rect
        x="13"
        y="16"
        width="38"
        height="16"
        rx="12"
        fill={`url(#${glowGradId})`}
      />

      {/* Petits capteurs latéraux dorés */}
      <rect x="8.5" y="27.5" width="3.5" height="9" rx="1.75" fill={`url(#${goldGradId})`} />
      <rect x="52" y="27.5" width="3.5" height="9" rx="1.75" fill={`url(#${goldGradId})`} />

      {/* Visière sombre élégante */}
      <rect
        x="17"
        y="22"
        width="30"
        height="19.5"
        rx="8.5"
        fill={`url(#${visorGradId})`}
        stroke="rgba(227,199,137,0.38)"
        strokeWidth="1.15"
      />

      {/* Yeux lumineux expressifs (clignement naturel) */}
      <g className="ps-ai-eyes" style={{ transformOrigin: "32px 30.5px" }}>
        <ellipse
          cx="25.5"
          cy="30.5"
          rx="2.6"
          ry="3.1"
          fill="#F8FAFC"
          className="ps-ai-eye-left"
        />
        <circle cx="26.4" cy="29.4" r="0.9" fill="#E3C789" />

        <ellipse
          cx="38.5"
          cy="30.5"
          rx="2.6"
          ry="3.1"
          fill="#F8FAFC"
          className="ps-ai-eye-right"
        />
        <circle cx="39.4" cy="29.4" r="0.9" fill="#E3C789" />
      </g>

      {/* Sourire subtil & bienveillant */}
      <path
        d="M27.8 36.2C29.1 37.8 34.9 37.8 36.2 36.2"
        stroke="#E3C789"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Col académique discret en bas */}
      <path
        d="M23 51.5C25.8 53.5 38.2 53.5 41 51.5"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.88"
      />
    </svg>
  );
}
