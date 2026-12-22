"use client";

import React from "react";

interface StudentProgressRingProps {
  /** Pourcentage entre 0 et 100 */
  percent: number;
  label: string;
  size?: number;
  thickness?: number;
  fillColor?: string;
  centerLabel?: string;
  centerSublabel?: string;
}

/**
 * Anneau de progression sémantique basé sur <progress> natif
 * (Modern Web Guidance : progress-ring).
 */
export function StudentProgressRing({
  percent,
  label,
  size = 76,
  thickness = 7,
  fillColor,
  centerLabel,
  centerSublabel,
}: StudentProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const style = {
    "--size": `${size}px`,
    "--thickness": `${thickness}px`,
    "--value": clamped,
    ...(fillColor ? { "--fill-color": fillColor } : {}),
  } as React.CSSProperties;

  return (
    <div className="ps-progress-ring-wrapper">
      <progress
        value={clamped}
        max={100}
        aria-label={label}
        aria-valuetext={`${clamped}%`}
        className="ps-progress-ring"
        style={style}
      />
      <div className="ps-progress-ring-content" aria-hidden="true">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white tabular-nums leading-none">
          {centerLabel ?? `${clamped}%`}
        </span>
        {centerSublabel && (
          <span className="text-[9.5px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {centerSublabel}
          </span>
        )}
      </div>
    </div>
  );
}
