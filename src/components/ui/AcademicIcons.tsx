import React from "react";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

/** Blason académique Grandes Écoles (remplace l'icône générique Sparkles) */
export function CrestIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 2.75 4.75 5.5v5.6c0 4.65 3.05 8.55 7.25 10.15 4.2-1.6 7.25-5.5 7.25-10.15V5.5L12 2.75Z" />
      <path d="M12 6.5v10.75" />
      <path d="M8 9.25h8" />
    </svg>
  );
}

/** Polycopié officiel relié avec signet (Cours complet) */
export function FolioDocIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M5.5 3.5h11a2 2 0 0 1 2 2v15a1 1 0 0 1-1 1h-11a2.5 2.5 0 0 1-2.5-2.5V6a2.5 2.5 0 0 1 1.5-2.5Z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16h12" />
      <path d="M9 3.5v6.5l2-1.35L13 10V3.5" />
    </svg>
  );
}

/** Fiche de synthèse / formulaire (Résumés) */
export function SummarySheetIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M6 3.5h8.5L19 8v12.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" />
      <path d="M14.5 3.5V8H19" />
      <path d="M8.5 12h7" />
      <path d="M8.5 15.5h5" />
      <path d="M8.5 8.5h3" />
    </svg>
  );
}

/** Médaille & ruban académique (Concours & Annales) */
export function LaurelAwardIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="12" cy="9" r="5.5" />
      <path d="m8.75 13.75-1.25 7.5L12 18.75l4.5 2.5-1.25-7.5" />
      <path d="M12 6.5v5" />
      <path d="M9.75 9h4.5" />
    </svg>
  );
}

/** Plume & cahier d'exercices (TD & Devoirs Libres) */
export function QuillSheetIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M19.5 4.5c-4.5.3-8.7 2.8-11 7.2L6 16.5l4.8-2.5c4.4-2.3 6.9-6.5 7.2-11Z" />
      <path d="m6 16.5-2 3.5" />
      <path d="M10.5 19.5h9" />
    </svg>
  );
}

/** Compas scientifique d'ingénieur CPGE */
export function CompassAcademyIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="12" cy="5.5" r="2" />
      <path d="M12 2.5v1" />
      <path d="M10.8 7.3 5.5 20.5" />
      <path d="M13.2 7.3 18.5 20.5" />
      <path d="M6.5 14.5a7.2 7.2 0 0 0 11 0" />
    </svg>
  );
}

/** Fronton classique institutionnel */
export function PillarsAcademyIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M3 9.5 12 4l9 5.5H3Z" />
      <path d="M5.5 10v8" />
      <path d="M9.8 10v8" />
      <path d="M14.2 10v8" />
      <path d="M18.5 10v8" />
      <path d="M3 19.5h18" />
    </svg>
  );
}

/** Cadre de cours filmé / replay magistral */
export function LecturePlayIcon({ className = "w-4 h-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="2.75" y="4.5" width="18.5" height="15" rx="2.5" />
      <polygon points="10 9 15.5 12 10 15 10 9" fill="currentColor" stroke="none" />
    </svg>
  );
}
