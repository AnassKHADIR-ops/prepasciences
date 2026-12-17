export type ProgrammeStatus =
  | "in_programme"
  | "partial"
  | "hors_programme"
  | "approfondissement";

export interface ProgrammeNotionItem {
  /** Intitulé officiel de la notion (colonne « Programme ») */
  notion: string;
  /** Attendus, précisions méthodologiques ou limites (colonne « Commentaires ») */
  attendu?: string;
}

export interface ProgrammeSectionBlock {
  /** Référence officielle dans le bulletin / programme (ex. « 1.1 », « 5.2.3 ») */
  ref?: string;
  /** Intitulé officiel de la partie */
  titre: string;
  /** Volume horaire indicatif issu du programme officiel (ex. « 6h ») */
  horaire?: string;
  /** Liste structurée des notions et attendus exigibles */
  items: ProgrammeNotionItem[];
}

export interface ChapterProgrammeOfficiel {
  /** Présence effective du chapitre au programme officiel de cette filière */
  status: ProgrammeStatus;
  /** Libellé précis de la filière et de l'année (ex. « MPSI · 1ère année », « PSI · 2ème année ») */
  filiereLabel: string;
  /** Thème officiel correspondant dans le programme ministériel */
  themeOfficiel: string;
  /** Référence des parties officielles couvertes */
  reference?: string;
  /** Volume horaire indicatif cumulé */
  volumeHoraire?: string;
  /** Objectifs pédagogiques officiels du thème/chapitre */
  objectifs: string[];
  /** Contenus thématiques structurés par sous-partie officielle */
  sections: ProgrammeSectionBlock[];
  /** Points explicitement hors programme ou limites officielles pour cette filière */
  horsProgramme?: string[];
  /** Activités numériques (Python) exigibles mentionnées dans le programme */
  activitesNumeriques?: string[];
  /** Remarque contextuelle spécifique à la filière (ex. placement Sup/Spé, spécificité concours) */
  noteFiliere?: string;
  /** Chemin local vers le PDF officiel dans /public/programmes/... */
  pdfUrl?: string;
  /** Libellé affiché pour l'ouverture du PDF officiel */
  pdfLabel?: string;
  /** Page PDF (1-indexée) où débute le thème dans le document officiel */
  pdfPage?: number;
}

export type TrackProgrammeMap = Record<string, ChapterProgrammeOfficiel>;
