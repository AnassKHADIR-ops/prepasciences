/* eslint-disable */
// ─────────────────────────────────────────────────────────────────────────────
// CATALOGUE INDÉPENDANT — FILIÈRE PSI
// Fichier GÉNÉRÉ par scripts/split-tracks.mjs : ne pas éditer à la main.
// Ce catalogue n'est partagé avec AUCUNE autre filière.
// ─────────────────────────────────────────────────────────────────────────────
import type { ModuleCoursBlock } from "@/types/courses";

export const TRACK_ID = "PSI" as const;

export const TRACK_MODULES: ModuleCoursBlock[] = [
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
        "fiches": [
          {
            "id": "resume-signaux-05-filtres-ordre-2-resonance",
            "titre": "Résumé — Filtres d'ordre 2, Résonance & Signaux périodiques",
            "sous": "10 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-05-filtres-ordre-2-resonance.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-elec-spe-1",
            "titre": "TD 1 · Analyse de Fourier & Filtrage des Signaux Périodiques",
            "sous": "Spectres de signaux périodiques, filtrage idéal et non-linéarités",
            "enonce": "https://drive.google.com/file/d/1X3fbP3JDxbrGqC6H3nXW2kzCf7afSOWE/preview",
            "correction": "https://drive.google.com/file/d/12DbYXLfRjDkd2716lPTgrjWx7RQmPEUn/preview",
            "corriges": [
              {
                "id": "corr-elec-spe-1",
                "titre": "Corrigé Détaillé : Analyse de Fourier & Filtrage",
                "url": "https://drive.google.com/file/d/12DbYXLfRjDkd2716lPTgrjWx7RQmPEUn/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-24.2",
            "titre": "Extraire deux fréquences à partir de battements",
            "sous": "CCINP PSI · Exercice 24.2 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1hWTa-MouQ8gV5iz8O3JpznpDOMIEp3nh/preview",
            "correction": "https://drive.google.com/file/d/1mi979NDHe9OELYbnqOUNJLkKYx788FlR/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-24.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1mi979NDHe9OELYbnqOUNJLkKYx788FlR/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-6.1",
            "titre": "Filtrage d’un signal en créneaux par un circuit RC",
            "sous": "Mines-Ponts · Exercice 6.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1r1YW3foEInNjNRpZaGq4O7qu0q1Dpu_-/preview",
            "correction": "https://drive.google.com/file/d/19VvzBxU6W1xpQKhRA65k7DmZxZA_SEXN/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-6.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/19VvzBxU6W1xpQKhRA65k7DmZxZA_SEXN/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-19.2",
            "titre": "Reconstituer un signal à partir de ses harmoniques",
            "sous": "Sup à Spé · Exercice 19.2 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1zeikJfv2frTeuc8YAPMGRAc5ddN36-G2/preview",
            "correction": "https://drive.google.com/file/d/1hL477Q2gMlCI4yNSvZXW7jdbigORJQdS/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-19.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1hL477Q2gMlCI4yNSvZXW7jdbigORJQdS/preview",
                "type": "pdf"
              }
            ]
          }
        ]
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
        "tds": [
          {
            "id": "td-elec-spe-2",
            "titre": "TD 2 · Électronique Numérique (CAN / CNA & Shannon)",
            "sous": "Quantification, critère de Shannon, repliement spectral et filtres anti-repliement",
            "enonce": "https://drive.google.com/file/d/1RxE1Mdrl-N7-RwwlJoUzW6YyrTX-n6KO/preview",
            "correction": "https://drive.google.com/file/d/1gmTIVX6zdAUJ-Qf10kz6TrOJqJ1uYBQo/preview",
            "corriges": [
              {
                "id": "corr-elec-spe-2",
                "titre": "Corrigé Détaillé : Électronique numérique",
                "url": "https://drive.google.com/file/d/1gmTIVX6zdAUJ-Qf10kz6TrOJqJ1uYBQo/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-elec-spe-3",
            "titre": "TD 3 · Systèmes Asservis Linéaires",
            "sous": "Chaîne directe et retour, stabilité, précision et régulation linéaire",
            "enonce": "https://drive.google.com/file/d/1xlJkHnNYa6O60-TcUqbuwrtaJDDcqO3J/preview",
            "correction": "https://drive.google.com/file/d/1FPpgUDtZhDzk0mue4BCgOOMBjUFM_niU/preview",
            "corriges": [
              {
                "id": "corr-elec-spe-3",
                "titre": "Corrigé Détaillé : Systèmes asservis linéaires",
                "url": "https://drive.google.com/file/d/1FPpgUDtZhDzk0mue4BCgOOMBjUFM_niU/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-elec-spe-4",
            "titre": "TD 4 · Oscillateurs Auto-Entretenus (PSI / TSI)",
            "sous": "Oscillateurs de relaxation, multivibrateurs astables et pont de Wien",
            "enonce": "https://drive.google.com/file/d/1Ayy3FVWh-X2NtoRF1I1rOVirINETX_-S/preview",
            "correction": "https://drive.google.com/file/d/1IPipTkKwH81SapRrNOcmPGVUJyheqBS5/preview",
            "corriges": [
              {
                "id": "corr-elec-spe-4",
                "titre": "Corrigé Détaillé : Oscillateurs auto-entretenus",
                "url": "https://drive.google.com/file/d/1IPipTkKwH81SapRrNOcmPGVUJyheqBS5/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-elec-spe-5",
            "titre": "TD 5 · Modulation & Démodulation",
            "sous": "Modulation d'amplitude (AM), spectre modulé et détection synchrone/enveloppe",
            "enonce": "https://drive.google.com/file/d/1mHnkLZYCZkQUFM_jQZi31kiAySY5LStv/preview",
            "correction": "https://drive.google.com/file/d/1yiW_V2ykHOXe4HbgQkx630AbOFIhNfEQ/preview",
            "corriges": [
              {
                "id": "corr-elec-spe-5",
                "titre": "Corrigé Détaillé : Modulation et démodulation",
                "url": "https://drive.google.com/file/d/1yiW_V2ykHOXe4HbgQkx630AbOFIhNfEQ/preview",
                "type": "pdf"
              }
            ]
          }
        ]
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
        "tds": [
          {
            "id": "td-optique-spe-1",
            "titre": "TD 1 · Modèle Scalaire des Ondes Lumineuses",
            "sous": "Trains d'ondes, cohérence temporelle, formule de Fresnel et surfaces d'onde",
            "enonce": "https://drive.google.com/file/d/13R_OJc3uhfuXUXpoz8hLNRySSOFlo8qm/preview",
            "correction": "https://drive.google.com/file/d/1YzMcvU_UVPocGDd9O6qnbkfJio5EjmQD/preview",
            "corriges": [
              {
                "id": "corr-optique-spe-1",
                "titre": "Corrigé Détaillé : Modèle scalaire des ondes lumineuses",
                "url": "https://drive.google.com/file/d/1YzMcvU_UVPocGDd9O6qnbkfJio5EjmQD/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-optique-spe-2",
            "titre": "TD 2 · Interférences par Division du Front d'Onde",
            "sous": "Trous d'Young, interféromètre de Rayleigh, miroir de Lloyd et réseaux",
            "enonce": "https://drive.google.com/file/d/1PI08PpRtHxGFI4ygmeRbhybegaOyrZfQ/preview",
            "correction": "https://drive.google.com/file/d/1Y96OT6sjGSe1a0m7rqQsESjPuaYWyncB/preview",
            "corriges": [
              {
                "id": "corr-optique-spe-2",
                "titre": "Corrigé Détaillé : Division du front d'onde",
                "url": "https://drive.google.com/file/d/1Y96OT6sjGSe1a0m7rqQsESjPuaYWyncB/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-optique-spe-3",
            "titre": "TD 3 · Interférences par Division d'Amplitude (Michelson)",
            "sous": "Interféromètre de Michelson en lame d'air et coin d'air, doublet et cohérence",
            "enonce": "https://drive.google.com/file/d/1423H5DZPYjlHfimdEE2VAepdqRLCh9gk/preview",
            "correction": "https://drive.google.com/file/d/14fxOFgqXDEBVJtF2VsKDgGbrEjZJBn1s/preview",
            "corriges": [
              {
                "id": "corr-optique-spe-3",
                "titre": "Corrigé Détaillé : Division d'amplitude & Michelson",
                "url": "https://drive.google.com/file/d/14fxOFgqXDEBVJtF2VsKDgGbrEjZJBn1s/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-5.1",
            "titre": "Interférences au Michelson : contraste et largeur spectrale",
            "sous": "Mines-Ponts · Exercice 5.1 (1p énoncé · 9p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Klda8C98Y5YRgChgI1O7Bnu12F_s-dU6/preview",
            "correction": "https://drive.google.com/file/d/1yBjwxqv2NCKk5Ki87KYI9ZPIXXhLE8tr/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-5.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1yBjwxqv2NCKk5Ki87KYI9ZPIXXhLE8tr/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-15.2",
            "titre": "Franges du Michelson en lame d’air selon l’étendue de la source",
            "sous": "Mines-Ponts · Exercice 15.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1-qWkuR6ZABPJSco8f1n7G24lvl1J8nid/preview",
            "correction": "https://drive.google.com/file/d/1y2zNUDUkGWEGuzadjjYN7R2oWV7ZIM8L/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-15.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1y2zNUDUkGWEGuzadjjYN7R2oWV7ZIM8L/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-16.1",
            "titre": "Interférences d’un réseau de fentes éclairé par une source ponctuelle",
            "sous": "Mines-Ponts · Exercice 16.1 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1im1lEtcNZJFqyI8byFM-kSmVIKfJGZh4/preview",
            "correction": "https://drive.google.com/file/d/1A4ZtdIUp8jS9iiV88ka0VpOaMNbOZhCo/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-16.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1A4ZtdIUp8jS9iiV88ka0VpOaMNbOZhCo/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-20.1",
            "titre": "Interférométrie à deux radiotélescopes et résolution d’une étoile double",
            "sous": "Mines-Ponts · Exercice 20.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/10RIeGjA7NCXCl7vYDg19Gq4HmOqnQOCD/preview",
            "correction": "https://drive.google.com/file/d/1lrDhSB4dYpJbunKWtXzh_7AXmW4ICAun/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-20.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1lrDhSB4dYpJbunKWtXzh_7AXmW4ICAun/preview",
                "type": "pdf"
              }
            ]
          }
        ]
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
        "tds": [
          {
            "id": "td-thermo-spe-1",
            "titre": "TD 1 · Principes Thermodynamiques, Diagrammes d'État & Machines Thermiques",
            "sous": "Bilans en écoulement stationnaire, diagramme des frigoristes et cycles industriels",
            "enonce": "https://drive.google.com/file/d/13G7inu-uDZwwBTvYrkpzLrqnVU173UCR/preview",
            "correction": "https://drive.google.com/file/d/1t3qq8plWVLOixuUzJw9Sxo8k7H4otni1/preview",
            "corriges": [
              {
                "id": "corr-thermo-spe-1",
                "titre": "Corrigé Détaillé : Principes, Diagrammes & Machines Thermiques",
                "url": "https://drive.google.com/file/d/1t3qq8plWVLOixuUzJw9Sxo8k7H4otni1/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-thermo-spe-2",
            "titre": "TD 2 · Transferts Thermiques & Conduction",
            "sous": "Loi de Fourier, équation de la chaleur, résistances thermiques et loi de Newton",
            "enonce": "https://drive.google.com/file/d/18GXKQ8PPD-85wbn5-ERqQ3Y8L3JznJso/preview",
            "correction": "https://drive.google.com/file/d/1nFKl3paaPfa0QzIaXqz1iaaGCTkhbYHK/preview",
            "corriges": [
              {
                "id": "corr-thermo-spe-2",
                "titre": "Corrigé Détaillé : Transferts thermiques",
                "url": "https://drive.google.com/file/d/1nFKl3paaPfa0QzIaXqz1iaaGCTkhbYHK/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-1.1",
            "titre": "Échauffement et fusion d’un fil fusible",
            "sous": "CCINP PSI · Exercice 1.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1F63xgZPAaseA55qfX4kES2Pj_i1bvnta/preview",
            "correction": "https://drive.google.com/file/d/1049hljXllMzqL3AIQ7Y9ZdW2NgodK4to/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-1.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1049hljXllMzqL3AIQ7Y9ZdW2NgodK4to/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-4.2",
            "titre": "Pertes thermiques et regroupement des manchots",
            "sous": "CCINP PSI · Exercice 4.2 (2p énoncé · 9p corrigé)",
            "enonce": "https://drive.google.com/file/d/1U5JzKM1wPwwsU1OPb-GD6XhcEA5tqPsr/preview",
            "correction": "https://drive.google.com/file/d/1sqVg0anvh3oIgyKC45xTgGf2KkMLc_49/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-4.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1sqVg0anvh3oIgyKC45xTgGf2KkMLc_49/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-9.2",
            "titre": "Diffusion de la chaleur le long d’une barre",
            "sous": "CCINP PSI · Exercice 9.2 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1M1F57h5JQI7v-5CUcMX3IucdeG5mL3h3/preview",
            "correction": "https://drive.google.com/file/d/1F2brqZqae1QEqD6MVeq56DsvHYJLHoh6/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-9.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1F2brqZqae1QEqD6MVeq56DsvHYJLHoh6/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-16.2",
            "titre": "Refroidissement de gouttes de plomb en chute",
            "sous": "CCINP PSI · Exercice 16.2 (2p énoncé · 11p corrigé) · Le livre mentionne une planche en couleur. Le visuel présent dans les pages de l’exercice est conservé.",
            "enonce": "https://drive.google.com/file/d/1oqv2xd-BFDuEz4hJD1MIpgEPK0dEJs6t/preview",
            "correction": "https://drive.google.com/file/d/10pxEUOjnVeVUhU9G8vTIJAxuLkHQZ54E/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-16.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/10pxEUOjnVeVUhU9G8vTIJAxuLkHQZ54E/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-22.2",
            "titre": "Isolation thermique d’une tasse à double paroi",
            "sous": "CCINP PSI · Exercice 22.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/14rhKv0ysha4v6mZIp7UzLeBpr_xi7O48/preview",
            "correction": "https://drive.google.com/file/d/1ITKnL1SstvbHQgyyX8O6L8-_SZvuEBbz/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-22.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1ITKnL1SstvbHQgyyX8O6L8-_SZvuEBbz/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-2.1",
            "titre": "Profil thermique d’une plaquette chauffée et pertes par rayonnement",
            "sous": "Mines-Ponts · Exercice 2.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Id962SGiSbKkIwfAu21rHsDyymk9sQFx/preview",
            "correction": "https://drive.google.com/file/d/1KkH7IIT257JGpyAMOE2r5WS3A9950Uot/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-2.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1KkH7IIT257JGpyAMOE2r5WS3A9950Uot/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-13.2",
            "titre": "Conduction thermique dans une planète à noyau radioactif",
            "sous": "Mines-Ponts · Exercice 13.2 (1p énoncé · 9p corrigé)",
            "enonce": "https://drive.google.com/file/d/1ss33vOWVW8yeykR-hpf5DeQg0q-hUMgP/preview",
            "correction": "https://drive.google.com/file/d/1Asjwi76xESlBdeNB6q9zWNL59CGfR0kf/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-13.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1Asjwi76xESlBdeNB6q9zWNL59CGfR0kf/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-16.2",
            "titre": "Effet Leidenfrost : conduction et évaporation d’une goutte en caléfaction",
            "sous": "Mines-Ponts · Exercice 16.2 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1l8DOD2I47WemTBtKs-eFZwwTNaiuu1Lm/preview",
            "correction": "https://drive.google.com/file/d/1mVvb2Du14oT0vvfs_sFkwEGXDRvx6jXc/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-16.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1mVvb2Du14oT0vvfs_sFkwEGXDRvx6jXc/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-19.2",
            "titre": "Échauffement par effet Joule d’un câble raccourci",
            "sous": "Mines-Ponts · Exercice 19.2 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1me4MDOktT-3Goy_Q5nfty4VmtoLfn1wW/preview",
            "correction": "https://drive.google.com/file/d/1eBzmXgX42B3qnChQS5xR_fV7EKwrAw_b/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-19.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1eBzmXgX42B3qnChQS5xR_fV7EKwrAw_b/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-24.1",
            "titre": "Refroidissement transitoire d’une barre de cuivre ou de bois",
            "sous": "Mines-Ponts · Exercice 24.1 (1p énoncé · 12p corrigé)",
            "enonce": "https://drive.google.com/file/d/172qpSP9_c91G1H4dGzzfiZy3cf1NyrKI/preview",
            "correction": "https://drive.google.com/file/d/14yp-UEuM7pPSvScJex8ftO-Ew0zygkeR/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-24.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/14yp-UEuM7pPSvScJex8ftO-Ew0zygkeR/preview",
                "type": "pdf"
              }
            ]
          }
        ]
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
        "fiches": [
          {
            "id": "resume-ondes-03-propagation-signal",
            "titre": "Résumé — Propagation d'un signal & Ondes",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/ondes-03-propagation-signal.pdf"
          }
        ],
        "tds": [
          {
            "id": "ex-sep-ccinp-21.1",
            "titre": "Propagation d’une onde sur une corde tendue",
            "sous": "CCINP PSI · Exercice 21.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1wxfCZFnzCZluzQ3oOj4TI6TwkBnw0Qyn/preview",
            "correction": "https://drive.google.com/file/d/1hY2jE-UIMI_yg13BbBG03LJ7wy_oz4UK/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-21.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1hY2jE-UIMI_yg13BbBG03LJ7wy_oz4UK/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-22.1",
            "titre": "Équation de propagation des ondes acoustiques",
            "sous": "CCINP PSI · Exercice 22.1 (1p énoncé · 9p corrigé)",
            "enonce": "https://drive.google.com/file/d/1esVyeXb3aUb_qbzzU0bIUhtC_GlOBixu/preview",
            "correction": "https://drive.google.com/file/d/1uPYImPYKlih8j2hAFtpiATnkEEI07sVA/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-22.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1uPYImPYKlih8j2hAFtpiATnkEEI07sVA/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-23.2",
            "titre": "Propagation sur une caténaire et vitesse limite du TGV",
            "sous": "CCINP PSI · Exercice 23.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1TpgzRBrfqexhtAHWBIIfnBf_PZY6j5Qu/preview",
            "correction": "https://drive.google.com/file/d/1ba4yRkfb7kUcsvDwOuqjKj1htc2c4Sly/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-23.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1ba4yRkfb7kUcsvDwOuqjKj1htc2c4Sly/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-16.1",
            "titre": "Corde de Melde et mesure du rayon d’une sphère immergée",
            "sous": "Sup à Spé · Exercice 16.1 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1xFvdGwPc8fNPMre_A1wcio2C6qccj_pQ/preview",
            "correction": "https://drive.google.com/file/d/1Qtrm_uEKzNleX0heetKipA6iQ8c_VlNh/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-16.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1Qtrm_uEKzNleX0heetKipA6iQ8c_VlNh/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "fluides-spe",
    "niveau": "spe",
    "titre": "Mécanique des Fluides Spé & Dynamique (Navier-Stokes)",
    "icon": "🌊",
    "description": "Écoulements parfaits et visqueux newtoniens, équations de Navier-Stokes, écoulements de Poiseuille et Couette, analyse dimensionnelle, bilans de quantité de mouvement et pertes de charge (Cœur PSI / PC).",
    "chapitres": [
      {
        "id": "fluides-spe-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Dynamique des Fluides Incompressibles & Navier-Stokes",
        "badge": "Cœur PSI / PC",
        "moduleName": "Mécanique des Fluides Spé",
        "description": "Dérivée particulaire, viscosité dynamique, équation de Navier-Stokes, écoulements unidirectionnels de Poiseuille et bilans de forces.",
        "cours": [
          {
            "id": "sess-fluides-spe-poly",
            "titre": "Polycopié de Cours : Mécanique des Fluides Spé (PSI / PC)",
            "sous": "Support officiel de référence CPGE · Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1j2U0ey-yZjOWKXkqT2e0JdqRZQEOZ5sk/preview"
          }
        ],
        "fiches": [],
        "tds": [
          {
            "id": "td-fluides-spe-poiseuille",
            "titre": "TD · Écoulements Visqueux & Équation de Navier-Stokes",
            "sous": "Écoulement plan de Poiseuille, profil parabolique et débit volumique",
            "enonce": "https://drive.google.com/file/d/1j2U0ey-yZjOWKXkqT2e0JdqRZQEOZ5sk/preview"
          },
          {
            "id": "ex-sep-ccinp-3.2",
            "titre": "Pressions dans un tube de Venturi",
            "sous": "CCINP PSI · Exercice 3.2 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1rQ6tE7EmHK4hqI2MRpb4y2D7ILyVZqsn/preview",
            "correction": "https://drive.google.com/file/d/1kYieeGFg8dqI5fMg1_DalgFIcIMt6fus/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-3.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1kYieeGFg8dqI5fMg1_DalgFIcIMt6fus/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-10.1",
            "titre": "Détente des gaz dans une tuyère de fusée",
            "sous": "CCINP PSI · Exercice 10.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1sdgfisTA1Kl3-dUUWdRGOwKXIclpbU9e/preview",
            "correction": "https://drive.google.com/file/d/1MVOabfSTF5_y5XjGflTNXEBb0tjBgAyO/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-10.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1MVOabfSTF5_y5XjGflTNXEBb0tjBgAyO/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-14.2",
            "titre": "Mesurer la vitesse de l’air avec une sonde de Pitot",
            "sous": "CCINP PSI · Exercice 14.2 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1VQec0NdsWguKuWMWt3DlRnfrJbta6GjB/preview",
            "correction": "https://drive.google.com/file/d/18HQ2G8V_Ey3BRPCQ1dtqTUcRMioik5bo/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-14.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/18HQ2G8V_Ey3BRPCQ1dtqTUcRMioik5bo/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-17.2",
            "titre": "Débit sanguin dans une veine cylindrique",
            "sous": "CCINP PSI · Exercice 17.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1bZVK5hSbWNjn1MjLPWQRCsSJB3v8WxID/preview",
            "correction": "https://drive.google.com/file/d/1jMpNanvl_vrTrAK9k5JNxkyQG7pBvgKD/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-17.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1jMpNanvl_vrTrAK9k5JNxkyQG7pBvgKD/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-20.2",
            "titre": "Temps de vidange d’un tonneau",
            "sous": "CCINP PSI · Exercice 20.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Cq0Dn4pYOENeRJnK737gG6zDN3HpF8tR/preview",
            "correction": "https://drive.google.com/file/d/1-0GfIa8CQMRjy4AqwnGXPrHWM2FmCyir/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-20.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1-0GfIa8CQMRjy4AqwnGXPrHWM2FmCyir/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-21.2",
            "titre": "Force exercée par l’eau sur un tuyau coudé",
            "sous": "CCINP PSI · Exercice 21.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/15hbT6BE7fx2ZlIIZ8BgKHI4p7cmJYtD4/preview",
            "correction": "https://drive.google.com/file/d/1JJbcm5ibxgW_AtDECVu39Cw4i-E-v9DV/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-21.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1JJbcm5ibxgW_AtDECVu39Cw4i-E-v9DV/preview",
                "type": "pdf"
              }
            ]
          }
        ]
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
        "fiches": [
          {
            "id": "resume-signaux-07-induction-circuit-fixe",
            "titre": "Résumé — Induction : circuit fixe dans un champ variable",
            "sous": "4 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-07-induction-circuit-fixe.pdf"
          },
          {
            "id": "resume-signaux-08-conversion-electromecanique",
            "titre": "Résumé — Conversion électromécanique de puissance",
            "sous": "4 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-08-conversion-electromecanique.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-em-spe-2",
            "titre": "TD 2 · Induction Électromagnétique",
            "sous": "Force de Laplace, loi de Faraday, mutuelle inductance et conversion électromécanique",
            "enonce": "https://drive.google.com/file/d/1g1du9wUwpXjAJ1P4t10abry4E0uyFTjg/preview",
            "correction": "https://drive.google.com/file/d/16LSx940KVGLnkm4-FRbxggTnX6v_vcwb/preview",
            "corriges": [
              {
                "id": "corr-em-spe-2",
                "titre": "Corrigé Détaillé : Induction électromagnétique",
                "url": "https://drive.google.com/file/d/16LSx940KVGLnkm4-FRbxggTnX6v_vcwb/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-2.2",
            "titre": "Tension induite près d’une ligne haute tension",
            "sous": "CCINP PSI · Exercice 2.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1pCAxXiJFq74A7N6PU762FEA765xSiiEu/preview",
            "correction": "https://drive.google.com/file/d/1dx3naSUOQKPPmdHFrLYciasDZjowGQ_v/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-2.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1dx3naSUOQKPPmdHFrLYciasDZjowGQ_v/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-8.2",
            "titre": "Inductance mutuelle d’une bobine et d’un solénoïde",
            "sous": "CCINP PSI · Exercice 8.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1OFnaacnJQRplrC_ZQuiAuYJXga4db_wF/preview",
            "correction": "https://drive.google.com/file/d/1-RJsJ2ABFfGK4F8wK-jbz2CL_cUScnu7/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-8.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1-RJsJ2ABFfGK4F8wK-jbz2CL_cUScnu7/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-13.2",
            "titre": "Courants induits dans un disque conducteur",
            "sous": "CCINP PSI · Exercice 13.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1VTQfA1B0vzdZr6YDgbMC5RR4buQ-mJp-/preview",
            "correction": "https://drive.google.com/file/d/1eEV8Q1rgB3W2JHpM21tRv4am9Xqz-FWJ/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-13.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1eEV8Q1rgB3W2JHpM21tRv4am9Xqz-FWJ/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-15.1",
            "titre": "Barre conductrice mobile sur des rails de Laplace",
            "sous": "CCINP PSI · Exercice 15.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1ksYoc0dG9VuV9-2LMks56IIDdu9jyVBr/preview",
            "correction": "https://drive.google.com/file/d/1XibcjrK3TCcVLclxQ1hMNngOQnFua3Ph/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-15.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1XibcjrK3TCcVLclxQ1hMNngOQnFua3Ph/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-19.2",
            "titre": "Freinage magnétique d’un cadre conducteur en chute",
            "sous": "CCINP PSI · Exercice 19.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1d197BbW2eCNQn41XnVXs-bhNvSCiNSbH/preview",
            "correction": "https://drive.google.com/file/d/1_x8XpCtuys7lUtjUhGw-lcUqtmIrLp1i/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-19.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1_x8XpCtuys7lUtjUhGw-lcUqtmIrLp1i/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-2.2",
            "titre": "Tige conductrice mobile dans un champ magnétique",
            "sous": "Sup à Spé · Exercice 2.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1ANpSoR94-1G3sgeUDJAgGjYp9Z8VfkUy/preview",
            "correction": "https://drive.google.com/file/d/1FsdxI0ju6RezaqirQ9gkbDVTmcOdL_wm/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-2.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1FsdxI0ju6RezaqirQ9gkbDVTmcOdL_wm/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-6.2",
            "titre": "Chute d’une tige conductrice sur des rails verticaux",
            "sous": "Sup à Spé · Exercice 6.2 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1lXa9f3vpB3rSlwEhJF5Jq5mkePn5bYUC/preview",
            "correction": "https://drive.google.com/file/d/1iBouZMybx_fMOFbHXMd8cSnaQ8o_-TNL/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-6.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1iBouZMybx_fMOFbHXMd8cSnaQ8o_-TNL/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-9.2",
            "titre": "Tige mobile sur des rails en V avec générateur",
            "sous": "Sup à Spé · Exercice 9.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1hbyacdpCSykdQqw2OHbndv3qqx2p_kOB/preview",
            "correction": "https://drive.google.com/file/d/1fZRUkItj-40BPISUgL4YxJQCZ5KslAvH/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-9.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1fZRUkItj-40BPISUgL4YxJQCZ5KslAvH/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-10.1",
            "titre": "Origine et effets de l’induction électromagnétique",
            "sous": "Sup à Spé · Exercice 10.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/17RIN5UrZuUvn3fBKubgpaXYN_Mevuv8i/preview",
            "correction": "https://drive.google.com/file/d/1j9b3vq46PYkXEiaY-Lj6QkivzzD1QUG8/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-10.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1j9b3vq46PYkXEiaY-Lj6QkivzzD1QUG8/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-14.1",
            "titre": "Oscillations et amortissement d’un cadre conducteur suspendu",
            "sous": "Sup à Spé · Exercice 14.1 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/11gY0kRWV2Q1PyHYle3LuQ4xs9ycaV26g/preview",
            "correction": "https://drive.google.com/file/d/15uN2MFNQLd82u1yGhVo373oTbD72u_JI/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-14.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/15uN2MFNQLd82u1yGhVo373oTbD72u_JI/preview",
                "type": "pdf"
              }
            ]
          }
        ]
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
        "tds": [
          {
            "id": "ex-sep-ccinp-10.2",
            "titre": "Cycle d’hystérésis d’un tore ferromagnétique",
            "sous": "CCINP PSI · Exercice 10.2 (1p énoncé · 9p corrigé)",
            "enonce": "https://drive.google.com/file/d/1MtrCb65MuLiuxkkMadSMidsrnDKPSrIv/preview",
            "correction": "https://drive.google.com/file/d/1V80qswerf51os9LpYxntyZP4_U9l99_a/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-10.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1V80qswerf51os9LpYxntyZP4_U9l99_a/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-22.2",
            "titre": "Aimantation d’un solide à deux états et transition ferromagnétique",
            "sous": "Mines-Ponts · Exercice 22.2 (1p énoncé · 10p corrigé)",
            "enonce": "https://drive.google.com/file/d/1PEurvAdX1JhK4PLJEATmofGODnRVv6rU/preview",
            "correction": "https://drive.google.com/file/d/1S1NKHnmK2PxJazcGL1SagJFgDZMoT11R/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-22.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1S1NKHnmK2PxJazcGL1SagJFgDZMoT11R/preview",
                "type": "pdf"
              }
            ]
          }
        ]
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
        "tds": [
          {
            "id": "td-em-spe-4",
            "titre": "TD 4 · Ondes Électromagnétiques dans le Vide",
            "sous": "Équation de d'Alembert, OPPH, polarisation et vecteur de Poynting",
            "enonce": "https://drive.google.com/file/d/1E8iwLxpFjSRat-pGvjAncr79qiiLQPUH/preview",
            "correction": "https://drive.google.com/file/d/1_gjlOxmb6an7ubfbYMSzd3J7xCpikP2n/preview",
            "corriges": [
              {
                "id": "corr-em-spe-4",
                "titre": "Corrigé Détaillé : Ondes EM dans le vide",
                "url": "https://drive.google.com/file/d/1_gjlOxmb6an7ubfbYMSzd3J7xCpikP2n/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-em-spe-5",
            "titre": "TD 5 · Ondes Électromagnétiques dans les Conducteurs",
            "sous": "Effet de peau, équation de diffusion, réflexion sur conducteur parfait et cavités",
            "enonce": "https://drive.google.com/file/d/16Tmmm2jU6G66mz20-X_SRsQYM-A1Jeia/preview",
            "correction": "https://drive.google.com/file/d/1tK_JdoFOF-UiKhC0MbYzLpFoTva39MLD/preview",
            "corriges": [
              {
                "id": "corr-em-spe-5",
                "titre": "Corrigé Détaillé : Ondes EM dans les conducteurs",
                "url": "https://drive.google.com/file/d/1tK_JdoFOF-UiKhC0MbYzLpFoTva39MLD/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-em-spe-6",
            "titre": "TD 6 · Ondes Électromagnétiques dans les Milieux Dispersifs (Plasmas)",
            "sous": "Conductivité complexe, pulsation plasma, relation de dispersion et bilan énergétique",
            "enonce": "https://drive.google.com/file/d/1Opr3J_yOjhByJt06QnOPG2dz6UC6esnf/preview",
            "correction": "https://drive.google.com/file/d/1tQbWD-gD0EymDX_iLkFiaBMegiwzgzw9/preview",
            "corriges": [
              {
                "id": "corr-em-spe-6",
                "titre": "Corrigé Détaillé : Milieux dispersifs & Plasmas",
                "url": "https://drive.google.com/file/d/1tQbWD-gD0EymDX_iLkFiaBMegiwzgzw9/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-em-spe-7",
            "titre": "TD 7 · Rayonnement Dipolaire Électrique",
            "sous": "Approximation dipolaire, zone de rayonnement, antennes et puissance rayonnée",
            "enonce": "https://drive.google.com/file/d/1XYXK_CzVOL0puBO8UKSInLyRcAFOswTd/preview",
            "correction": "https://drive.google.com/file/d/1lnoubPIpngwoz28E4gzTn42omOAhMqRh/preview",
            "corriges": [
              {
                "id": "corr-em-spe-7",
                "titre": "Corrigé Détaillé : Rayonnement dipolaire électrique",
                "url": "https://drive.google.com/file/d/1lnoubPIpngwoz28E4gzTn42omOAhMqRh/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-5.1",
            "titre": "Réception d’une onde électromagnétique par une antenne cadre",
            "sous": "CCINP PSI · Exercice 5.1 (1p énoncé · 10p corrigé)",
            "enonce": "https://drive.google.com/file/d/1TPzhvDXbwulGqLUEtFik6kj21VQmY-iS/preview",
            "correction": "https://drive.google.com/file/d/1l0aLejzd-akDSf-gGaGhKUUIUQgj1TGr/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-5.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1l0aLejzd-akDSf-gGaGhKUUIUQgj1TGr/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-6.2",
            "titre": "Propagation sur une ligne électrique bifilaire",
            "sous": "CCINP PSI · Exercice 6.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1QwB8gb0BCe5FC_bzIEy5strfJ2tV1sCW/preview",
            "correction": "https://drive.google.com/file/d/1sLQ4voAQwiBjO_Zah7DBRN6vKHb0lMNl/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-6.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1sLQ4voAQwiBjO_Zah7DBRN6vKHb0lMNl/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      }
    ]
  },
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
        "fiches": [
          {
            "id": "resume-meca-08-mecanique-solide",
            "titre": "Résumé — Introduction à la mécanique du solide",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/meca-08-mecanique-solide.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-meca-solide-1",
            "titre": "TD · Mécanique du Solide Indéformable",
            "sous": "Cinématique, lois de Coulomb, moments d'inertie, TRC, TMC et bilans énergétiques",
            "enonce": "https://drive.google.com/file/d/1trASlbyq8yI8Ak5Vnt_EGfWZpwOc3lW0/preview",
            "correction": "https://drive.google.com/file/d/13KqBNBunrZ_e8VB6pxFHtNbkWiKAqqtR/preview",
            "corriges": [
              {
                "id": "corr-meca-solide-1",
                "titre": "Corrigé Détaillé : Mécanique du solide",
                "url": "https://drive.google.com/file/d/13KqBNBunrZ_e8VB6pxFHtNbkWiKAqqtR/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-13.1",
            "titre": "Chute d’une barre rigide et condition de non-glissement",
            "sous": "Mines-Ponts · Exercice 13.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1unN3ewBCzjE0qATzPYyOGH168R-c5Y1Z/preview",
            "correction": "https://drive.google.com/file/d/1VwaxDHXxshBIUC6XfME7Hdv5FM_PaSvW/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-13.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1VwaxDHXxshBIUC6XfME7Hdv5FM_PaSvW/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-18.2",
            "titre": "Fluctuations de vitesse d’un moteur et rôle du volant d’inertie",
            "sous": "Mines-Ponts · Exercice 18.2 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1KFKyqFGFaoj-l_IQTGqoMsqcQdtyO3q6/preview",
            "correction": "https://drive.google.com/file/d/1_nN4kZYGQd_6zp78PdtIl24848KjCyR-/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-18.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1_nN4kZYGQd_6zp78PdtIl24848KjCyR-/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-18.1",
            "titre": "Oscillations d’une tige mobile à l’intérieur d’un cercle",
            "sous": "Sup à Spé · Exercice 18.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1vaLXZKlH332awR9KPIm-US4Cfou0e85Y/preview",
            "correction": "https://drive.google.com/file/d/1IzO1BUqucJ6lpcnAcNaIOYHL8AGSiSOa/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-18.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1IzO1BUqucJ6lpcnAcNaIOYHL8AGSiSOa/preview",
                "type": "pdf"
              }
            ]
          }
        ]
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
    "id": "chimie-comp",
    "niveau": "spe",
    "titre": "Chimie Générale, Solutions & Électrochimie",
    "icon": "⚗️",
    "description": "Architecture de la matière, cristallographie, thermochimie & équilibres, cinétique chimique, solutions aqueuses, électrochimie, chimie organique et matériaux : les 8 thèmes des épreuves de chimie des concours, chacun relié à ses annales.",
    "chapitres": [
      {
        "id": "chimie-archi-ch1",
        "num": 1,
        "niveau": "spe",
        "titre": "Structure de la Matière & Atomistique",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Configuration électronique, classification périodique, liaisons chimiques, structures de Lewis/VSEPR et orbitales moléculaires.",
        "cours": [
          {
            "id": "sess-chimie-spe-archi",
            "titre": "Polycopié de Cours : Structure de la Matière",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-chimie-01-molecules-solvants",
            "titre": "Résumé — Molécules et solvants",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-01-molecules-solvants.pdf"
          }
        ],
        "tds": [
          {
            "id": "ex-sep-ccinp-20.1",
            "titre": "Configuration électronique et chimie de l’argent",
            "sous": "CCINP PSI · Exercice 20.1 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Gt8MepCschtV75E7s-G7G28uVMmeVKXk/preview",
            "correction": "https://drive.google.com/file/d/10CJGvrg_Q4DM8D_AUiCFdXi0POd9vZgb/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-20.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/10CJGvrg_Q4DM8D_AUiCFdXi0POd9vZgb/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-cristallo-ch2",
        "num": 2,
        "niveau": "spe",
        "titre": "Cristallographie & Solides",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Mailles conventionnelles (CFC, CC, hexagonale), coordinence, compacité, sites interstitiels, défauts cristallins et masse volumique des solides ioniques et métalliques.",
        "cours": [
          {
            "id": "sess-chimie-spe-cristallo",
            "titre": "Polycopié de Cours : Cristallographie",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-chimie-05-solides-cristallins",
            "titre": "Résumé — Solides cristallins",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-05-solides-cristallins.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-chimie-spe-cristallo",
            "titre": "TD · Cristallographie (révision Sup → Spé)",
            "sous": "Niobium (CC) d'après e3a : maille, population, masse volumique et coordinence",
            "enonce": "https://drive.google.com/file/d/1NHjUEyWHET-lfYRcf-cMDuXI9bqufz77/preview",
            "correction": "https://drive.google.com/file/d/1pczBnLY4mh_2COElVFYGy_cVOJLVufV_/preview",
            "corriges": [
              {
                "id": "corr-chimie-spe-cristallo",
                "titre": "Corrigé Détaillé : Cristallographie",
                "url": "https://drive.google.com/file/d/1pczBnLY4mh_2COElVFYGy_cVOJLVufV_/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-thermo-ch3",
        "num": 3,
        "niveau": "spe",
        "titre": "Thermochimie & Équilibres Chimiques",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Enthalpies/entropies standard, constante d'équilibre, loi de Van't Hoff, déplacements d'équilibre, optimisation d'un procédé et diagrammes d'Ellingham.",
        "cours": [
          {
            "id": "sess-chimie-spe-thermo",
            "titre": "Polycopié de Cours Spé : Thermodynamique Chimique",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1-zIyMSSR51VNzeYVeUTnRFCvRYaFWQP2/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-chimie-02-transformation-matiere",
            "titre": "Résumé — Transformation de la matière",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-02-transformation-matiere.pdf"
          }
        ],
        "tds": [
          {
            "id": "ex-sep-ccinp-2.1",
            "titre": "Synthèse de l’ammoniac et déplacement d’équilibre",
            "sous": "CCINP PSI · Exercice 2.1 (1p énoncé · 12p corrigé)",
            "enonce": "https://drive.google.com/file/d/1fJh2M4wBENJu9QMlbGkt95PAkAn4ksNr/preview",
            "correction": "https://drive.google.com/file/d/1wgE-twlIyX8UFpKdG_oGjlhYc5XKL0Kr/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-2.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1wgE-twlIyX8UFpKdG_oGjlhYc5XKL0Kr/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-cinetique-ch4",
        "num": 4,
        "niveau": "spe",
        "titre": "Cinétique Chimique & Suivis Expérimentaux",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Ordres de réaction, temps de demi-réaction, loi d'Arrhenius, AEQS, mécanismes et suivis conductimétriques/spectrophotométriques ; bilans des procédés continus (RPAC, REP).",
        "cours": [
          {
            "id": "sess-chimie-spe-cinetique",
            "titre": "Polycopié de Cours Spé : Cinétique & Procédés Continus",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1-zIyMSSR51VNzeYVeUTnRFCvRYaFWQP2/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-chimie-04-cinetique",
            "titre": "Résumé — Cinétique chimique",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-04-cinetique.pdf"
          }
        ],
        "tds": [
          {
            "id": "ex-sep-ccinp-12.1",
            "titre": "Suivi cinétique de l’hydrolyse du chlorure de tert-butyle",
            "sous": "CCINP PSI · Exercice 12.1 (2p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1mX9kE-hHlqTlM-km5k0SZA1q6mhoXB25/preview",
            "correction": "https://drive.google.com/file/d/1AI4LawHfPkK9Ug-MHI3HV7ukIUmFs7K2/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-12.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1AI4LawHfPkK9Ug-MHI3HV7ukIUmFs7K2/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-solutions-ch5",
        "num": 5,
        "niveau": "spe",
        "titre": "Solutions Aqueuses : Acides-Bases, Complexation & Précipitation",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Équilibres en solution aqueuse : réactions acido-basiques, complexation et précipitation, diagrammes de prédominance, courbes de titrage et dosages multiples.",
        "cours": [
          {
            "id": "sess-chimie-spe-solutions",
            "titre": "Polycopié de Cours : Chimie des Solutions Aqueuses",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-chimie-03-acido-basique",
            "titre": "Résumé — Équilibre acido-basique en solution aqueuse",
            "sous": "10 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-03-acido-basique.pdf"
          },
          {
            "id": "resume-chimie-06-dissolution-precipitation",
            "titre": "Résumé — Dissolution et précipitation",
            "sous": "4 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-06-dissolution-precipitation.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-chimie-spe-sol-acidebase",
            "titre": "TD · Réactions acido-basiques (révision Sup → Spé)",
            "sous": "pH, diagrammes de prédominance/distribution et titrages acido-basiques",
            "enonce": "https://drive.google.com/file/d/1nMWgPcImscbvfqrkZWP48LrWAhILnhRH/preview",
            "correction": "https://drive.google.com/file/d/1OcCoiPanpjNVs1ADuo4LytTuTPy1A_xi/preview",
            "corriges": [
              {
                "id": "corr-chimie-spe-sol-acidebase",
                "titre": "Corrigé Détaillé : Réactions acido-basiques",
                "url": "https://drive.google.com/file/d/1OcCoiPanpjNVs1ADuo4LytTuTPy1A_xi/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-chimie-spe-sol-complexation",
            "titre": "TD · Réactions de complexation (révision Sup → Spé)",
            "sous": "Constantes βn, complexes du cuivre(II) et titrages complexométriques",
            "enonce": "https://drive.google.com/file/d/1i2vlFN3Kx-FZkfRW6AUcVmch-xfxNw4r/preview",
            "correction": "https://drive.google.com/file/d/1X9r1BFIgRmuj1KXql9SB1YW3FsjrOG69/preview",
            "corriges": [
              {
                "id": "corr-chimie-spe-sol-complexation",
                "titre": "Corrigé Détaillé : Réactions de complexation",
                "url": "https://drive.google.com/file/d/1X9r1BFIgRmuj1KXql9SB1YW3FsjrOG69/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "td-chimie-spe-sol-precipitation",
            "titre": "TD · Réactions de précipitation (révision Sup → Spé)",
            "sous": "Produit de solubilité, courbes et titrages de précipitation",
            "enonce": "https://drive.google.com/file/d/14u32PuVETxZmkc5Tbw56kTtjfj9dz3_6/preview",
            "correction": "https://drive.google.com/file/d/1nGB91lf358iqSdS3u0bimdFc2B-Ab2G5/preview",
            "corriges": [
              {
                "id": "corr-chimie-spe-sol-precipitation",
                "titre": "Corrigé Détaillé : Réactions de précipitation",
                "url": "https://drive.google.com/file/d/1nGB91lf358iqSdS3u0bimdFc2B-Ab2G5/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-electrochimie-ch6",
        "num": 6,
        "niveau": "spe",
        "titre": "Électrochimie, Piles & Diagrammes Potentiel-pH",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Formule de Nernst, thermodynamique des réactions d'oxydoréduction, diagrammes E-pH (Al, Ni, Cu, Fe, Ag), courbes intensité-potentiel, corrosion, protection des métaux et stockage d'énergie.",
        "cours": [
          {
            "id": "sess-chimie-spe-electrochimie",
            "titre": "Polycopié de Cours Spé : Électrochimie",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1-zIyMSSR51VNzeYVeUTnRFCvRYaFWQP2/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-chimie-07-oxydoreduction",
            "titre": "Résumé — Réactions d'oxydo-réduction",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-07-oxydoreduction.pdf"
          },
          {
            "id": "resume-chimie-08-diagramme-eph",
            "titre": "Résumé — Diagrammes potentiel-pH (E-pH)",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-08-diagramme-eph.pdf"
          }
        ],
        "tds": [
          {
            "id": "ex-sep-ccinp-6.1",
            "titre": "Diagramme potentiel-pH de l’aluminium",
            "sous": "CCINP PSI · Exercice 6.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1YvPTqJlPJoBqLqm99eQgjUlXtAk_IQMh/preview",
            "correction": "https://drive.google.com/file/d/12aLdom3fuwiB0eh4m3IXh1AYGBC_5bfJ/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-6.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/12aLdom3fuwiB0eh4m3IXh1AYGBC_5bfJ/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-8.1",
            "titre": "Diagramme potentiel-pH du nickel",
            "sous": "CCINP PSI · Exercice 8.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1OzovT4V99NYiUHQYyrrvQvhO-yV0s_LX/preview",
            "correction": "https://drive.google.com/file/d/1WR5VXnwyJdxeackbsEDwhb9DxO8h8sgD/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-8.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1WR5VXnwyJdxeackbsEDwhb9DxO8h8sgD/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-14.1",
            "titre": "Cristallographie et diagramme potentiel-pH du cuivre",
            "sous": "CCINP PSI · Exercice 14.1 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1MFZIOGhjav1OrJLOExtYx4JrfSy6f-Xb/preview",
            "correction": "https://drive.google.com/file/d/1F-faTYOvGXJCnvxF36StlPGJ3beNdZKJ/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-14.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1F-faTYOvGXJCnvxF36StlPGJ3beNdZKJ/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-orga-ch7",
        "num": 7,
        "niveau": "spe",
        "titre": "Chimie Organique : Mécanismes, Synthèse & Spectroscopies",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Stéréochimie, mécanismes réactionnels (substitutions, éliminations, additions), synthèse organique multi-étapes et identification par spectroscopies IR, RMN et UV-visible.",
        "cours": [],
        "fiches": [],
        "tds": []
      },
      {
        "id": "chimie-materiaux-ch8",
        "num": 8,
        "niveau": "spe",
        "titre": "Polymères, Matériaux & Chimie Industrielle",
        "badge": "Chimie MP / PSI / PC / TSI",
        "moduleName": "Chimie CPGE",
        "description": "Polymérisation et macromolécules, matériaux et procédés industriels, réacteurs continus et bilans de matière et d'énergie à l'échelle industrielle.",
        "cours": [],
        "fiches": [],
        "tds": []
      }
    ]
  }
];
