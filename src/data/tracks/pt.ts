/* eslint-disable */
// ─────────────────────────────────────────────────────────────────────────────
// CATALOGUE INDÉPENDANT — FILIÈRE PT
// Fichier GÉNÉRÉ par scripts/split-tracks.mjs : ne pas éditer à la main.
// Ce catalogue n'est partagé avec AUCUNE autre filière.
// ─────────────────────────────────────────────────────────────────────────────
import type { ModuleCoursBlock } from "@/types/courses";

export const TRACK_ID = "PT" as const;

export const TRACK_MODULES: ModuleCoursBlock[] = [
  {
    "id": "meca-solide-comp",
    "niveau": "spe",
    "titre": "Mécanique du Solide & Astrophysique",
    "icon": "🪐",
    "description": "Dynamique du solide en rotation, moments d'inertie, lois de Coulomb (glissement/non-glissement), volants d'inertie et gravitation astrophysique.",
    "chapitres": [
      {
        "id": "astro-ch1",
        "num": 2,
        "niveau": "spe",
        "titre": "Astrophysique & Gravitation Avancée",
        "badge": "Approfondissement Concours",
        "moduleName": "Mécanique du Solide",
        "description": "Énergie gravitationnelle des astres, stabilité des étoiles à neutrons et mécanique céleste.",
        "cours": [],
        "fiches": [],
        "tds": [
          {
            "id": "ex-sep-mines-8.2",
            "titre": "Énergie gravitationnelle d’un astre et stabilité d’une étoile à neutrons",
            "sous": "Mines-Ponts · Exercice 8.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1VJjJ8u-nlkvVPCYaucvTCkktxtOGmjb1/preview",
            "correction": "https://drive.google.com/file/d/1dxLQWtTbJJy8c4zf6YpQIWdXBPhYRY2i/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-8.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1dxLQWtTbJJy8c4zf6YpQIWdXBPhYRY2i/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      }
    ]
  }
];
