/* eslint-disable */
// ─────────────────────────────────────────────────────────────────────────────
// CATALOGUE INDÉPENDANT — FILIÈRE MP*
// Fichier GÉNÉRÉ par scripts/split-tracks.mjs : ne pas éditer à la main.
// Ce catalogue n'est partagé avec AUCUNE autre filière.
// ─────────────────────────────────────────────────────────────────────────────
import type { ModuleCoursBlock } from "@/types/courses";

export const TRACK_ID = "MP*" as const;

export const TRACK_MODULES: ModuleCoursBlock[] = [
  {
    "id": "meca-solide-comp",
    "niveau": "spe",
    "titre": "Mécanique du Solide & Astrophysique",
    "icon": "🪐",
    "description": "Dynamique du solide en rotation, moments d'inertie, lois de Coulomb (glissement/non-glissement), volants d'inertie et gravitation astrophysique.",
    "chapitres": [
      {
        "id": "meca-solide-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Mécanique du Solide Indéformable & Frottement",
        "badge": "Spé MP / PSI / PC / TSI",
        "moduleName": "Mécanique du Solide",
        "description": "Cinématique du solide, centre de masse, moment cinétique axial, moments d'inertie, lois de Coulomb et théorèmes énergétiques.",
        "cours": [
          {
            "id": "sess-meca-solide-poly",
            "titre": "Polycopié de Cours Complet : Mécanique des Solides Spé",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS (PSI / MP / TSI)",
            "support": "https://drive.google.com/file/d/10gkllOXDtV2m6U0o37LbpNhAhQgEuu1f/preview"
          }
        ],
        "fiches": [],
        "tds": []
      },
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
  },
  {
    "id": "elec-spe",
    "niveau": "spe",
    "titre": "Électronique Spé & Traitement Numérique",
    "icon": "⚡",
    "description": "Analyse spectrale avancée, filtrage analogique des signaux périodiques, électronique numérique CAN/CNA et modulation d'amplitude.",
    "chapitres": [
      {
        "id": "elec-spe-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Analyse Spectrale & Filtrage Linéaire Harmonique",
        "badge": "Spé MP / PSI / TSI",
        "moduleName": "Électronique Spé",
        "description": "Décomposition de Fourier, spectre d'un signal non sinusoïdal, effet d'un filtre et distorsion.",
        "cours": [
          {
            "id": "sess-elec-spe-1",
            "titre": "Séance 1 : Analyse spectrale",
            "sous": "Replay vidéo : Décomposition en séries de Fourier & Spectre d'un signal périodique",
            "video": "https://youtu.be/hY2cU-RNsSc",
            "support": "https://drive.google.com/file/d/1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo/preview"
          },
          {
            "id": "sess-elec-spe-2",
            "titre": "Séance 2 : Effet d'un filtre sur un signal non sinusoïdal",
            "sous": "Replay vidéo : Filtrage harmonique, gain en dB et distorsion",
            "video": "https://youtu.be/eMNgqbLxWEw",
            "support": "https://drive.google.com/file/d/1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo/preview"
          }
        ],
        "fiches": [],
        "tds": []
      },
      {
        "id": "elec-spe-ch2",
        "num": 2,
        "niveau": "spe",
        "titre": "Électronique Numérique, CAN/CNA & Modulation",
        "badge": "Spé MP / PSI / TSI",
        "moduleName": "Électronique Spé",
        "description": "Échantillonnage, théorème de Shannon, quantification, systèmes asservis linéaires, oscillateurs auto-entretenus, modulation et démodulation d'amplitude (AM).",
        "cours": [
          {
            "id": "sess-elec-spe-3",
            "titre": "Séance 3 : Électronique numérique (CAN / CNA)",
            "sous": "Replay vidéo : Échantillonnage, Shannon et convertisseurs",
            "video": "https://youtu.be/0bXfitifdIQ",
            "support": "https://drive.google.com/file/d/1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo/preview"
          },
          {
            "id": "sess-elec-spe-4",
            "titre": "Séance 4 : Modulation et démodulation d'amplitude",
            "sous": "Replay vidéo : Spectre d'un signal modulé et détection d'enveloppe",
            "video": "https://youtu.be/gNlMZUam4Qk",
            "support": "https://drive.google.com/file/d/1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo/preview"
          }
        ],
        "fiches": [],
        "tds": []
      }
    ]
  },
  {
    "id": "em-spe",
    "niveau": "spe",
    "titre": "Électromagnétisme & Équations de Maxwell",
    "icon": "🧲",
    "description": "Opérateurs différentiels (grad, div, rot, laplacien), conservation de la charge, loi d'Ohm locale, équations de Maxwell, vecteur de Poynting et induction.",
    "chapitres": [
      {
        "id": "em-spe-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Opérateurs Vectoriels, Loi d'Ohm & Conservation de la Charge",
        "badge": "Cœur Spé MP",
        "moduleName": "Électromagnétisme Spé",
        "description": "Gradient, divergence, rotationnel, courant de déplacement, conservation de la charge et conduction locale.",
        "cours": [
          {
            "id": "sess-em-spe-op",
            "titre": "Séance 1 : Opérateurs vectoriels",
            "sous": "Replay vidéo : Analyse vectorielle appliquée à l'électromagnétisme",
            "video": "https://youtu.be/dmTOvubS8YI",
            "support": "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview"
          },
          {
            "id": "sess-em-spe-charge",
            "titre": "Séance 2 : Conservation de la charge",
            "sous": "Replay vidéo : Équation de continuité locale et intégrale",
            "video": "https://youtu.be/leS6MU_6Ryw",
            "support": "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview"
          },
          {
            "id": "sess-em-spe-ohm",
            "titre": "Séance 3 : Loi d'Ohm locale et intégrale",
            "sous": "Replay vidéo : Modèle de Drude, conductivité et résistance",
            "video": "https://youtu.be/pLLrpWyzTDU",
            "support": "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview"
          }
        ],
        "fiches": [],
        "tds": []
      },
      {
        "id": "em-spe-ch2",
        "num": 2,
        "niveau": "spe",
        "titre": "Équations de Maxwell & Énergie Électromagnétique",
        "badge": "Cœur Spé MP",
        "moduleName": "Électromagnétisme Spé",
        "description": "Maxwell-Gauss, Maxwell-Thomson, Maxwell-Faraday, Maxwell-Ampère, vecteur de Poynting et bilans énergétiques.",
        "cours": [
          {
            "id": "sess-em-spe-maxwell",
            "titre": "Polycopié de Cours : Équations de Maxwell",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview"
          }
        ],
        "fiches": [],
        "tds": []
      }
    ]
  },
  {
    "id": "optique-spe",
    "niveau": "spe",
    "titre": "Optique Ondulatoire (Spé MP / PSI / TSI)",
    "icon": "🌈",
    "description": "Modèle scalaire des ondes lumineuses, cohérence spatiale et temporelle, interférences à deux ondes, division du front d'onde et interféromètre de Michelson.",
    "chapitres": [
      {
        "id": "optique-spe-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Interférences Lumineuses & Interféromètre de Michelson",
        "badge": "Spé MP / PSI / TSI",
        "moduleName": "Optique Ondulatoire Spé",
        "description": "Formule de Fresnel, contraste, franges d'égale inclinaison et d'égale épaisseur au Michelson.",
        "cours": [
          {
            "id": "sess-optique-spe-poly",
            "titre": "Polycopié de Cours Complet : Optique Ondulatoire Spé",
            "sous": "Support officiel rédigé par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1hLTf4KE6Zu9efEdtEA1yKyl9GLjy_QQ2/preview"
          }
        ],
        "fiches": [],
        "tds": []
      }
    ]
  },
  {
    "id": "thermo-spe",
    "niveau": "spe",
    "titre": "Thermodynamique Spé & Transferts Thermiques",
    "icon": "♨️",
    "description": "Conduction thermique, loi de Fourier, équation de diffusion de la chaleur, bilans en régime stationnaire et instationnaire, rayonnement thermique.",
    "chapitres": [
      {
        "id": "thermo-spe-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Diffusion Thermique & Conduction de la Chaleur",
        "badge": "Spé MP / PSI / TSI",
        "moduleName": "Thermodynamique Spé",
        "description": "Vecteur densité de courant thermique, loi de Fourier, équation de la chaleur en géométries cartésienne et cylindrique.",
        "cours": [
          {
            "id": "sess-thermo-spe-poly",
            "titre": "Polycopié de Cours Complet : Thermodynamique Spé",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1GwosJTWJojXQ4g5AE8fWs6t-CdHyqVVn/preview"
          }
        ],
        "fiches": [],
        "tds": []
      }
    ]
  },
  {
    "id": "ondes-spe",
    "niveau": "spe",
    "titre": "Physique des Ondes (Spé MP / PSI / TSI)",
    "icon": "🌊",
    "description": "Équation de d'Alembert, ondes sonores dans les fluides, impédance acoustique, dispersion, absorption et réflexion/transmission sous incidence normale.",
    "chapitres": [
      {
        "id": "ondes-spe-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Propagation des Ondes Mécaniques & Sonores",
        "badge": "Spé MP / PSI / TSI",
        "moduleName": "Physique des Ondes Spé",
        "description": "Vitesse du son, ondes planes progressives harmoniques (OPPH), ondes stationnaires et coefficients de réflexion.",
        "cours": [
          {
            "id": "sess-ondes-spe-poly",
            "titre": "Polycopié de Cours Complet : Physique des Ondes Spé",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1YPJGKYVI6Np_lWabFGxQkLLkVtBzJX0F/preview"
          }
        ],
        "fiches": [],
        "tds": []
      }
    ]
  },
  {
    "id": "quantique-spe",
    "niveau": "spe",
    "titre": "Physique Quantique (Spé MP / PC)",
    "icon": "⚛️",
    "description": "Dualité onde-corpuscule, relations de de Broglie et Planck-Einstein, paquet d'ondes, fonction d'onde, équation de Schrödinger à 1D, puits de potentiel et effet tunnel.",
    "chapitres": [
      {
        "id": "quantique-spe-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Dualité Onde-Corpuscule & Équation de Schrödinger",
        "badge": "Spé MP / PC",
        "moduleName": "Physique Quantique Spé",
        "description": "Inégalités d'Heisenberg, probabilité de présence, états stationnaires et quantification de l'énergie.",
        "cours": [
          {
            "id": "sess-quantique-spe-poly",
            "titre": "Polycopié de Cours Complet : Physique Quantique Spé",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1Nxj6Huyzj6XSuSfxgwIybwXpyEQEIzfp/preview"
          }
        ],
        "fiches": [],
        "tds": []
      }
    ]
  },
  {
    "id": "em-induction-comp",
    "niveau": "spe",
    "titre": "Induction, Conversion Électromécanique & Ondes EM",
    "icon": "🔌",
    "description": "Phénomènes d'induction électromagnétique (Faraday, rails de Laplace, freinage magnétique, moteurs), matériaux ferromagnétiques, hystérésis et propagation d'ondes électromagnétiques sur lignes.",
    "chapitres": [
      {
        "id": "em-induction-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Induction & Conversion Électromécanique",
        "badge": "Spé MP / PSI / PC / TSI",
        "moduleName": "Induction & Conversion",
        "description": "Loi de Faraday, inductance mutuelle, rails de Laplace, courants de Foucault, freinage magnétique et couplage électromécanique.",
        "cours": [
          {
            "id": "sess-em-ind-poly",
            "titre": "Polycopié de Cours : Électromagnétisme & Induction Spé",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview"
          }
        ],
        "fiches": [],
        "tds": []
      },
      {
        "id": "em-materiaux-ch2",
        "num": 2,
        "niveau": "spe",
        "titre": "Matériaux Magnétiques & Hystérésis",
        "badge": "Spé PSI / TSI / MP",
        "moduleName": "Induction & Conversion",
        "description": "Ferromagnétisme, cycles d'hystérésis, circuits magnétiques, transformateurs et transitions magnétiques.",
        "cours": [],
        "fiches": [],
        "tds": []
      },
      {
        "id": "em-ondes-lignes-ch3",
        "num": 3,
        "niveau": "spe",
        "titre": "Ondes Électromagnétiques & Lignes de Transmission",
        "badge": "Spé MP / PSI / PC",
        "moduleName": "Induction & Conversion",
        "description": "Propagation d'ondes électromagnétiques dans le vide, les conducteurs, les plasmas (milieux dispersifs), rayonnement dipolaire et lignes bifilaires.",
        "cours": [
          {
            "id": "sess-em-ondes-poly",
            "titre": "Polycopié de Cours : Électromagnétisme & Ondes EM Spé",
            "sous": "Support officiel rédigé par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview"
          }
        ],
        "fiches": [],
        "tds": []
      }
    ]
  },
  {
    "id": "thermo-stat-comp",
    "niveau": "spe",
    "titre": "Physique Statistique & Diffusion",
    "icon": "📊",
    "description": "Facteur de Boltzmann, systèmes à deux niveaux, capacité thermique des solides, entropie statistique et diffusion de particules.",
    "chapitres": [
      {
        "id": "thermo-stat-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Physique Statistique & Facteur de Boltzmann",
        "badge": "Spé MP / PC",
        "moduleName": "Physique Statistique",
        "description": "Distribution de Boltzmann, énergie interne moyenne, capacité thermique d'un système à deux niveaux et loi de Fick.",
        "cours": [
          {
            "id": "sess-thermo-stat-poly",
            "titre": "Polycopié de Cours : Thermodynamique & Physique Statistique Spé",
            "sous": "Support officiel rédigé par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1GwosJTWJojXQ4g5AE8fWs6t-CdHyqVVn/preview"
          }
        ],
        "fiches": [],
        "tds": []
      }
    ]
  },
  {
    "id": "chimie-comp",
    "niveau": "spe",
    "titre": "Chimie Générale, Solutions & Électrochimie",
    "icon": "⚗️",
    "description": "Architecture de la matière & cristallographie, thermochimie & déplacements d'équilibre, cinétique chimique, oxydoréduction, diagrammes potentiel-pH et courbes intensité-potentiel.",
    "chapitres": [
      {
        "id": "chimie-archi-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Structure de la Matière & Cristallographie",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Configuration électronique, classification périodique, liaisons chimiques et réseaux cristallins (CFC, CC, sites interstitiels).",
        "cours": [],
        "fiches": [],
        "tds": []
      },
      {
        "id": "chimie-thermo-ch3",
        "num": 2,
        "niveau": "spe",
        "titre": "Thermochimie & Équilibres Chimiques",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Enthalpies/entropies standard, constante d'équilibre, loi de Van't Hoff, déplacements d'équilibre et diagrammes d'Ellingham.",
        "cours": [],
        "fiches": [],
        "tds": []
      },
      {
        "id": "chimie-cinetique-ch4",
        "num": 3,
        "niveau": "spe",
        "titre": "Cinétique Chimique & Suivis Expérimentaux",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Ordres de réaction, temps de demi-réaction, loi d'Arrhenius, AEQS et suivis conductimétriques/spectrophotométriques.",
        "cours": [],
        "fiches": [],
        "tds": []
      },
      {
        "id": "chimie-electrochimie-ch6",
        "num": 4,
        "niveau": "spe",
        "titre": "Électrochimie, Piles & Diagrammes Potentiel-pH",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Formule de Nernst, diagrammes E-pH (Al, Ni, Cu, Fe, Ag), courbes intensité-potentiel, corrosion et piles.",
        "cours": [],
        "fiches": [],
        "tds": []
      }
    ]
  }
];
