"use client";

import React, { useId } from "react";
import {
  MASTERY_LEVELS,
  getMasteryMeta,
  type MasteryLevel,
} from "@/types/studentWorkspace";

/**
 * Calcule un arc SVG sur un demi-cercle centré en (cx, cy) de rayon r.
 * angleDeg : -90° = gauche (9h), 0° = haut (12h), +90° = droite (3h).
 */
function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const start = {
    x: cx + r * Math.cos(toRad(startAngleDeg)),
    y: cy + r * Math.sin(toRad(startAngleDeg)),
  };
  const end = {
    x: cx + r * Math.cos(toRad(endAngleDeg)),
    y: cy + r * Math.sin(toRad(endAngleDeg)),
  };
  const largeArc = endAngleDeg - startAngleDeg > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const SEGMENTS: { start: number; end: number; color: string; level: MasteryLevel }[] = [
  { start: -88, end: -55, color: "#DC2626", level: 1 }, // Faible
  { start: -51, end: -19, color: "#EA580C", level: 2 }, // Fragile
  { start: -15, end: 15, color: "#D97706", level: 3 },  // Moyen
  { start: 19, end: 51, color: "#0F766E", level: 4 },   // Bon
  { start: 55, end: 88, color: "#15803D", level: 5 },   // Fort
];

/**
 * Mini aiguille de maîtrise (28×17px) affichée sur chaque carte chapitre.
 * Permet à l'étudiant de voir d'un coup d'œil son niveau sur l'ensemble du cours.
 */
export function MasteryNeedleMini({
  level,
  className = "w-7 h-[18px]",
}: {
  level: MasteryLevel;
  className?: string;
}) {
  const meta = getMasteryMeta(level);
  const isUnrated = level === 0;

  return (
    <svg
      viewBox="0 0 44 26"
      className={`${className} shrink-0 overflow-visible`}
      aria-hidden="true"
    >
      {/* 5 zones colorées en demi-cercle */}
      {SEGMENTS.map((seg) => (
        <path
          key={seg.level}
          d={describeArc(22, 22, 16, seg.start, seg.end)}
          fill="none"
          stroke={seg.color}
          strokeWidth={level === seg.level ? 4.4 : 3.2}
          strokeLinecap="round"
          opacity={isUnrated ? 0.34 : level === seg.level ? 1 : 0.45}
        />
      ))}

      {/* Aiguille orientée */}
      <g
        className="ps-mastery-needle"
        style={{
          transformOrigin: "22px 22px",
          transform: `rotate(${meta.needleAngle}deg)`,
        }}
      >
        <line
          x1="22"
          y1="22"
          x2="22"
          y2="8"
          stroke={isUnrated ? "#64748B" : meta.color}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>

      {/* Pivot central */}
      <circle
        cx="22"
        cy="22"
        r="3.2"
        fill={isUnrated ? "#64748B" : meta.color}
      />
      <circle cx="22" cy="22" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}

interface MasteryNeedleDialProps {
  level: MasteryLevel;
  onChange: (nextLevel: MasteryLevel) => void;
  disabled?: boolean;
  chapterTitle: string;
}

/**
 * Cadran interactif d'auto-évaluation avec aiguille de maîtrise animée,
 * curseur natif accessible (<input type="range">) et boutons directs par niveau.
 */
export function MasteryNeedleDial({
  level,
  onChange,
  disabled = false,
  chapterTitle,
}: MasteryNeedleDialProps) {
  const sliderId = useId();
  const meta = getMasteryMeta(level);
  const isUnrated = level === 0;

  const sliderStyle = {
    "--attr-min": 0,
    "--attr-max": 5,
    "--control-value": level,
    "--slider-fill-color": meta.color,
  } as React.CSSProperties;

  return (
    <div className="rounded-2xl bg-white dark:bg-[#0E1627] border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Cadran SVG avec aiguille animée */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <svg
            viewBox="0 0 220 126"
            className="w-[196px] h-[112px] overflow-visible select-none"
            role="img"
            aria-label={`Aiguille de maîtrise : ${meta.label} (${level} sur 5)`}
          >
            {/* Piste de fond discrète */}
            <path
              d={describeArc(110, 106, 82, -88, 88)}
              fill="none"
              stroke="currentColor"
              className="text-slate-100 dark:text-slate-800/90"
              strokeWidth="16"
              strokeLinecap="round"
            />

            {/* 5 segments de maîtrise */}
            {SEGMENTS.map((seg) => {
              const isSelected = level === seg.level;
              const isFilled = level >= seg.level;
              return (
                <path
                  key={seg.level}
                  d={describeArc(110, 106, 82, seg.start, seg.end)}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isSelected ? 15 : 11}
                  strokeLinecap="round"
                  opacity={isUnrated ? 0.35 : isSelected ? 1 : isFilled ? 0.78 : 0.25}
                  className="transition-all duration-300 cursor-pointer"
                  onClick={() => {
                    if (!disabled) onChange(seg.level);
                  }}
                />
              );
            })}

            {/* Repères visuels Faible / Moyen / Fort */}
            <text
              x="16"
              y="120"
              textAnchor="start"
              className="fill-red-600 dark:fill-red-400 text-[9.5px] font-bold"
            >
              Faible
            </text>
            <text
              x="110"
              y="14"
              textAnchor="middle"
              className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-bold"
            >
              Moyen
            </text>
            <text
              x="204"
              y="120"
              textAnchor="end"
              className="fill-emerald-700 dark:fill-emerald-400 text-[9.5px] font-bold"
            >
              Fort
            </text>

            {/* Aiguille centrale */}
            <g
              className="ps-mastery-needle"
              style={{
                transformOrigin: "110px 106px",
                transform: `rotate(${meta.needleAngle}deg)`,
              }}
            >
              {/* Ombre douce de l'aiguille */}
              <polygon
                points="106.5,106 113.5,106 110.8,33 109.2,33"
                fill="rgba(15, 23, 42, 0.14)"
                transform="translate(1.5, 2)"
              />
              {/* Corps fuselé de l'aiguille */}
              <polygon
                points="106.5,106 113.5,106 111,32 109,32"
                fill={isUnrated ? "#64748B" : meta.color}
              />
            </g>

            {/* Pivot central */}
            <circle
              cx="110"
              cy="106"
              r="11"
              fill={isUnrated ? "#475569" : meta.color}
              className="transition-colors duration-300"
            />
            <circle cx="110" cy="106" r="4.5" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Lecture du niveau & curseur natif accessible */}
        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label
              htmlFor={sliderId}
              className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Mon niveau estimé
            </label>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badgeClass}`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: meta.color }}
                aria-hidden="true"
              />
              <span>{meta.label}</span>
              {level > 0 && <span className="opacity-70 font-mono text-[11px]">{level}/5</span>}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {meta.description}
          </p>

          {/* Curseur natif accessible (<input type="range">) */}
          <div className="pt-0.5">
            <input
              id={sliderId}
              type="range"
              min={0}
              max={5}
              step={1}
              value={level}
              disabled={disabled}
              aria-label={`Niveau de maîtrise pour ${chapterTitle}`}
              aria-valuetext={`${meta.label}${level > 0 ? ` (${level} sur 5)` : ""}`}
              onChange={(e) => onChange(Number(e.target.value) as MasteryLevel)}
              style={sliderStyle}
              className="ps-mastery-range disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Boutons directs 1-clic pour chaque palier */}
      <div
        role="group"
        aria-label="Choisir un palier de maîtrise"
        className="grid grid-cols-3 sm:grid-cols-6 gap-1.5"
      >
        {MASTERY_LEVELS.map((m) => {
          const active = level === m.level;
          return (
            <button
              key={m.level}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onChange(m.level)}
              className={`px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                active
                  ? "text-white shadow-xs border-transparent"
                  : "bg-slate-50/90 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
              style={active ? { backgroundColor: m.color } : undefined}
            >
              {m.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
