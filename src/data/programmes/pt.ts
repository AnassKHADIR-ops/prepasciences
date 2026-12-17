import type { TrackProgrammeMap } from "./types";

/**
 * Programme officiel de la filière PT / PTSI.
 */
export const PT_PROGRAMMES: TrackProgrammeMap = {
  "astro-ch1": {
    status: "approfondissement",
    filiereLabel: "PT / PTSI · Approfondissement Concours",
    themeOfficiel: "Prolongement — Gravitation, Forces centrales & Lois de Kepler",
    reference: "Acquis PTSI · Forces centrales conservatives & Gravitation",
    objectifs: [
      "Réinvestir la conservation du moment cinétique, la loi des aires, les lois de Kepler et les vitesses cosmiques dans des sujets de synthèse.",
    ],
    sections: [
      {
        ref: "PTSI",
        titre: "Socle officiel PTSI / PT mobilisé",
        items: [
          {
            notion: "Champ gravitationnel, mouvement newtonien, trajectoires circulaires/elliptiques, 3ème loi de Kepler et vitesse de libération",
            attendu: "Appliquer les théorèmes énergétiques et du moment cinétique à la mécanique céleste (satellites terrestres, transfert d'orbite).",
          },
        ],
      },
    ],
    noteFiliere: "En filière PT, les modèles astrophysiques avancés (stabilité stellaire, étoiles à neutrons…) constituent des approfondissements guidés par l'énoncé.",
  },
};
