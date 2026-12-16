/* eslint-disable */
// ─────────────────────────────────────────────────────────────────────────────
// CATALOGUE INDÉPENDANT — FILIÈRE MP
// Fichier GÉNÉRÉ par scripts/split-tracks.mjs : ne pas éditer à la main.
// Ce catalogue n'est partagé avec AUCUNE autre filière.
// ─────────────────────────────────────────────────────────────────────────────
import type { ModuleCoursBlock } from "@/types/courses";

export const TRACK_ID = "MP" as const;

export const TRACK_MODULES: ModuleCoursBlock[] = [
  {
    "id": "elec-sup",
    "niveau": "sup",
    "titre": "Électronique & Électrocinétique",
    "icon": "⚡",
    "description": "Circuits dans l'ARQS, ponts diviseurs, régimes transitoires (RC, RL, RLC), régime sinusoïdal forcé, filtrage linéaire et amplificateur opérationnel (AOP).",
    "chapitres": [
      {
        "id": "elec-sup-ch1",
        "num": 1,
        "niveau": "sup",
        "titre": "Circuits électriques dans l'ARQS",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Électronique Sup",
        "description": "Lois des nœuds, lois des mailles, potentiels de nœuds, dipôles et bilans de puissance.",
        "cours": [
          {
            "id": "sess-elec-sup-poly",
            "titre": "Polycopié de Cours Complet : Électronique Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-signaux-01-electrocinetique",
            "titre": "Résumé — Lois de l'électrocinétique (ARQS & Dipôles)",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-01-electrocinetique.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-elec-arqs",
            "titre": "TD 1 · Circuits dans l'ARQS",
            "sous": "Lois fondamentales, calculs de résistances équivalentes et bilans",
            "enonce": "https://drive.google.com/file/d/1YgEMY3tNsiAYBgbM2lJPeNQly4o6x9HQ/preview",
            "correction": "https://drive.google.com/file/d/1vGrKZbQlsuKEhQtInHAr3IGFlwmKVzxo/preview",
            "corriges": [
              {
                "id": "corr-elec-arqs",
                "titre": "Corrigé Détaillé : Circuits dans l'ARQS",
                "url": "https://drive.google.com/file/d/1vGrKZbQlsuKEhQtInHAr3IGFlwmKVzxo/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "elec-sup-ch2",
        "num": 2,
        "niveau": "sup",
        "titre": "Ponts diviseurs & Théorèmes généraux en électrocinétique",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Électronique Sup",
        "description": "Diviseurs de tension et de courant, théorèmes de Thévenin, Norton, Millman et superposition.",
        "cours": [
          {
            "id": "sess-elec-sup-poly-2",
            "titre": "Polycopié de Cours Complet : Électronique Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-signaux-01-electrocinetique",
            "titre": "Résumé — Lois de l'électrocinétique (ARQS & Dipôles)",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-01-electrocinetique.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-elec-ponts",
            "titre": "TD 2 · Ponts Diviseurs & Théorèmes Généraux",
            "sous": "Théorème de Thévenin, Norton, Millman et méthode des ponts",
            "enonce": "https://drive.google.com/file/d/1kT1VzsQLUjxQg3U7g-6QcaI6irVQV3yF/preview",
            "correction": "https://drive.google.com/file/d/1RBcpHXZnTiN-2b1Dn5B4RKn-nWNgkhYB/preview",
            "corriges": [
              {
                "id": "corr-elec-ponts",
                "titre": "Corrigé Détaillé : Ponts diviseurs & Théorèmes",
                "url": "https://drive.google.com/file/d/1RBcpHXZnTiN-2b1Dn5B4RKn-nWNgkhYB/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "elec-sup-ch3",
        "num": 3,
        "niveau": "sup",
        "titre": "Régime transitoire (RC, RL, RLC)",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Électronique Sup",
        "description": "Équations différentielles du 1er et 2nd ordre, réponse à un échelon, temps caractéristique et facteur de qualité Q.",
        "cours": [
          {
            "id": "sess-elec-transitoires",
            "titre": "Polycopié de Cours : Régimes Transitoires",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-signaux-02-circuits-ordre-1",
            "titre": "Résumé — Circuits linéaires du 1er ordre (RC, RL)",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-02-circuits-ordre-1.pdf"
          },
          {
            "id": "resume-signaux-03-circuits-ordre-2",
            "titre": "Résumé — Circuits linéaires du 2e ordre (RLC)",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-03-circuits-ordre-2.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-elec-transitoires",
            "titre": "TD 3 · Régimes Transitoires (RC, RL, RLC)",
            "sous": "Échelons de tension, réponses oscillatoires, amorties et critiques",
            "enonce": "https://drive.google.com/file/d/1lpIaqbEFiDPtyHpcEoirYoDI5fRQebi4/preview",
            "correction": "https://drive.google.com/file/d/1hOrVG5tS9nEhFc-yYb7PUsw431p5NRE3/preview",
            "corriges": [
              {
                "id": "corr-elec-transitoires",
                "titre": "Corrigé Détaillé : Régimes transitoires",
                "url": "https://drive.google.com/file/d/1hOrVG5tS9nEhFc-yYb7PUsw431p5NRE3/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-7.1",
            "titre": "Oscillations libres d’un circuit LC à deux bobines couplées",
            "sous": "Mines-Ponts · Exercice 7.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1FnhVm4M_v6iFo5KgrVLl3OHZ4xsLIqY6/preview",
            "correction": "https://drive.google.com/file/d/1zSq8WnYGdon9u_4O3tHaiGuG9w1SNPvq/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-7.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1zSq8WnYGdon9u_4O3tHaiGuG9w1SNPvq/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-21.2",
            "titre": "Régime transitoire d’un circuit RLC à la mise sous tension",
            "sous": "Sup à Spé · Exercice 21.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1MimidHubN-2EdnlV214-6MNpOX2uiYY_/preview",
            "correction": "https://drive.google.com/file/d/1QTljxmBtQtKhtLLG2gh42GPi0QWlsWlg/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-21.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1QTljxmBtQtKhtLLG2gh42GPi0QWlsWlg/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "elec-sup-ch4",
        "num": 4,
        "niveau": "sup",
        "titre": "Circuits linéaires en régime sinusoïdal forcé (RSF)",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Électronique Sup",
        "description": "Impédances et admittances complexes, résonance en intensité et en charge, bande passante.",
        "cours": [
          {
            "id": "sess-elec-rsf",
            "titre": "Polycopié de Cours : Régime Sinusoïdal Forcé",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-signaux-04-rsf-filtre-ordre-1",
            "titre": "Résumé — Régime sinusoïdal forcé (RSF) & Filtres d'ordre 1",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-04-rsf-filtre-ordre-1.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-elec-rsf",
            "titre": "TD 4 · Régime Sinusoïdal Forcé",
            "sous": "Calculs d'admittances complexes, résonances et déphasages",
            "enonce": "https://drive.google.com/file/d/1K8BoWMrZ79GNRCShN3jyKKl8SnKeVznM/preview",
            "correction": "https://drive.google.com/file/d/1lvvMNHHaZZgKnw3F40L3AckV8tC4tIBf/preview",
            "corriges": [
              {
                "id": "corr-elec-rsf",
                "titre": "Corrigé Détaillé : Régime sinusoïdal forcé",
                "url": "https://drive.google.com/file/d/1lvvMNHHaZZgKnw3F40L3AckV8tC4tIBf/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-1.1",
            "titre": "Identifier deux circuits à partir d’oscillogrammes sinusoïdaux",
            "sous": "Sup à Spé · Exercice 1.1 (2p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Ir6W9Hy_fmFULeEGF21LEvyzgeguL6_J/preview",
            "correction": "https://drive.google.com/file/d/1Mz2r01VUZ0njt6YXKy0rrOHTRYi_I7aU/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-1.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1Mz2r01VUZ0njt6YXKy0rrOHTRYi_I7aU/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-17.1",
            "titre": "Mesurer fréquence et déphasage sur un circuit alternatif",
            "sous": "Sup à Spé · Exercice 17.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1TJu0PYTBMxQER5JcM18G24RmdyMQCV13/preview",
            "correction": "https://drive.google.com/file/d/1l5vYS0XDizSVIOsw1OPRgXEhCN2rnw_b/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-17.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1l5vYS0XDizSVIOsw1OPRgXEhCN2rnw_b/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-22.1",
            "titre": "Résonance d’impédance d’un circuit RLC en régime forcé",
            "sous": "Sup à Spé · Exercice 22.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1o_8Pod8Ekjhl0eNQ8d-GlJp_vNuY_YtE/preview",
            "correction": "https://drive.google.com/file/d/1WKlDQ-M5WaYnc2oG-bCZshgb83ooBgGD/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-22.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1WKlDQ-M5WaYnc2oG-bCZshgb83ooBgGD/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "elec-sup-ch5",
        "num": 5,
        "niveau": "sup",
        "titre": "Filtrage linéaire",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Électronique Sup",
        "description": "Fonctions de transfert harmoniques, diagrammes de Bode (gain et phase), filtres passifs du 1er et 2nd ordre.",
        "cours": [
          {
            "id": "sess-elec-filtrage",
            "titre": "Polycopié de Cours : Filtrage Linéaire",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-signaux-04-rsf-filtre-ordre-1",
            "titre": "Résumé — Régime sinusoïdal forcé (RSF) & Filtres d'ordre 1",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-04-rsf-filtre-ordre-1.pdf"
          },
          {
            "id": "resume-signaux-05-filtres-ordre-2-resonance",
            "titre": "Résumé — Filtres d'ordre 2, Résonance & Signaux périodiques",
            "sous": "10 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-05-filtres-ordre-2-resonance.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-elec-filtrage",
            "titre": "TD 5 · Filtrage Linéaire",
            "sous": "Filtres passe-bas, passe-haut, passe-bande et diagrammes de Bode",
            "enonce": "https://drive.google.com/file/d/1jq7t-KOboiScunpVHI0El2hJ7eOP2UkU/preview",
            "correction": "https://drive.google.com/file/d/15Zskn9DpCPZeCSNaw0Kma7WYgYW__WDX/preview",
            "corriges": [
              {
                "id": "corr-elec-filtrage",
                "titre": "Corrigé Détaillé : Filtrage linéaire",
                "url": "https://drive.google.com/file/d/15Zskn9DpCPZeCSNaw0Kma7WYgYW__WDX/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-16.1",
            "titre": "Identifier un filtre actif à partir de son diagramme de Bode",
            "sous": "CCINP PSI · Exercice 16.1 (2p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1nwfmdJVkLGa7nbr47Knp6MHgyMiQQOvs/preview",
            "correction": "https://drive.google.com/file/d/1wIIgecGTLf7oaa08hMwcRV6SGOFP72Nk/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-16.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1wIIgecGTLf7oaa08hMwcRV6SGOFP72Nk/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-7.1",
            "titre": "Résonance et filtrage par un circuit RLC série",
            "sous": "Sup à Spé · Exercice 7.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1MEiLGZCmRSY9MoDbPa2i0oURBz8iAqSi/preview",
            "correction": "https://drive.google.com/file/d/1Td1poSivg9PsJ53Z1o3oZHQq_ZvYOSQs/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-7.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1Td1poSivg9PsJ53Z1o3oZHQq_ZvYOSQs/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-8.2",
            "titre": "Dimensionner un filtre à partir de son pic et de sa bande passante",
            "sous": "Sup à Spé · Exercice 8.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1byb-365uQky1nUmpXC31HvNiyYb2EfLK/preview",
            "correction": "https://drive.google.com/file/d/1UTwUZQNe1LdrbUEczgK0zBX3ZLyY1VqY/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-8.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1UTwUZQNe1LdrbUEczgK0zBX3ZLyY1VqY/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-11.2",
            "titre": "Diagramme de Bode et mesure sur un oscillogramme",
            "sous": "Sup à Spé · Exercice 11.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1TKmFhkMfxFYy5yBAn_lPQ3gxXNpvjUrw/preview",
            "correction": "https://drive.google.com/file/d/1HjonVzbzrKsqZIi1Yox8kzkGF9PYudFq/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-11.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1HjonVzbzrKsqZIi1Yox8kzkGF9PYudFq/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-12.1",
            "titre": "Fonction de transfert et nature d’un filtre passif",
            "sous": "Sup à Spé · Exercice 12.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1ErXAgfxFcK2EcP2tWeK1ISeeyy47Z4TC/preview",
            "correction": "https://drive.google.com/file/d/1hDoB0LeY0Q1BiMRgdbm6OO89uQD_PH3k/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-12.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1hDoB0LeY0Q1BiMRgdbm6OO89uQD_PH3k/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-15.2",
            "titre": "Retrouver un circuit RLC à partir d’un diagramme de Bode",
            "sous": "Sup à Spé · Exercice 15.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1GehUImtb7ZNUcbPhyMMi4BV8mo6piLBa/preview",
            "correction": "https://drive.google.com/file/d/1l73uKN2BsyvrmneAz7YAH4mDzhtazhp2/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-15.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1l73uKN2BsyvrmneAz7YAH4mDzhtazhp2/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-18.2",
            "titre": "Identifier les composants d’un filtre par ses asymptotes",
            "sous": "Sup à Spé · Exercice 18.2 (2p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1BBHxaVXijuMYdQOd0QnXtdIuygCEBpNd/preview",
            "correction": "https://drive.google.com/file/d/1Dd2nhNGLADcvS7DuuKgbsRSQaJupG_6q/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-18.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1Dd2nhNGLADcvS7DuuKgbsRSQaJupG_6q/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "elec-sup-ch6",
        "num": 6,
        "niveau": "sup",
        "titre": "Amplificateur opérationnel (AOP / ALI)",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Électronique Sup",
        "description": "Modèle de l'AOP idéal, fonctionnement en régime linéaire et non linéaire (comparateur), montages amplificateurs fondamentaux.",
        "cours": [
          {
            "id": "sess-elec-aop",
            "titre": "Polycopié de Cours : Amplificateur Opérationnel",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview"
          }
        ],
        "fiches": [],
        "tds": [
          {
            "id": "td-elec-aop",
            "titre": "TD 6 · Amplificateur Opérationnel",
            "sous": "Montages à contre-réaction négative, filtres actifs et stabilité",
            "enonce": "https://drive.google.com/file/d/1wHXVaFMlHegIKIapiPKgURosIC3ByQSL/preview",
            "correction": "https://drive.google.com/file/d/1CVVo1LSjLHGko9KHieWebWYc_kwrk3N2/preview",
            "corriges": [
              {
                "id": "corr-elec-aop",
                "titre": "Corrigé Détaillé : Amplificateur opérationnel",
                "url": "https://drive.google.com/file/d/1CVVo1LSjLHGko9KHieWebWYc_kwrk3N2/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-11.1",
            "titre": "Période et rapport cyclique d’un oscillateur à amplificateur opérationnel",
            "sous": "CCINP PSI · Exercice 11.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Dxl8VmloR3S9whVGN7nlA_2fEnWhClKw/preview",
            "correction": "https://drive.google.com/file/d/13cci229BObjnfWBGO675JIe1VE8W1eyY/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-11.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/13cci229BObjnfWBGO675JIe1VE8W1eyY/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-19.1",
            "titre": "Fonction de transfert d’un filtre à amplificateur opérationnel",
            "sous": "CCINP PSI · Exercice 19.1 (1p énoncé · 11p corrigé)",
            "enonce": "https://drive.google.com/file/d/1R2KqxOZkTtSgLOHunn-jE3MIJzIap1Cs/preview",
            "correction": "https://drive.google.com/file/d/1lILdaoRyEvskAREw7591kbBpOB71RJ_T/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-19.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1lILdaoRyEvskAREw7591kbBpOB71RJ_T/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-11.1",
            "titre": "Filtre actif à amplificateur opérationnel : réponses harmonique et temporelle",
            "sous": "Mines-Ponts · Exercice 11.1 (1p énoncé · 12p corrigé)",
            "enonce": "https://drive.google.com/file/d/1zKz_gUNKz2pbte1_YHBHt60M7WxLfdjf/preview",
            "correction": "https://drive.google.com/file/d/1TIt0IUhFyztqOhmX-RFbrnPNl-a6x-k3/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-11.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1TIt0IUhFyztqOhmX-RFbrnPNl-a6x-k3/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "thermo-sup",
    "niveau": "sup",
    "titre": "Thermodynamique Sup",
    "icon": "🔥",
    "description": "Systèmes à l'équilibre, statique des fluides, 1er et 2nd principes, cycles thermiques, machines motrices et changement d'état d'un corps pur.",
    "chapitres": [
      {
        "id": "thermo-sup-ch1",
        "num": 1,
        "niveau": "sup",
        "titre": "Système thermodynamique à l'équilibre",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Thermodynamique Sup",
        "description": "Grandeurs macroscopiques, équation d'état des gaz parfaits, équilibre thermique et mécanique.",
        "cours": [
          {
            "id": "sess-thermo-poly",
            "titre": "Polycopié de Cours Complet : Thermodynamique Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-thermo-01-introduction",
            "titre": "Résumé — Introduction à la thermodynamique",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/thermo-01-introduction.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-thermo-equilibre",
            "titre": "TD 1 · Système Thermodynamique à l'Équilibre",
            "sous": "Variables d'état, gaz parfait et mélanges",
            "enonce": "https://drive.google.com/file/d/1aoAZI2cnGwfBJIdpsargPkQCGIsecQZa/preview",
            "correction": "https://drive.google.com/file/d/1yw7NqWzOYMy6ZSgqtbfqEtB1mpdRnhrV/preview",
            "corriges": [
              {
                "id": "corr-thermo-equilibre",
                "titre": "Corrigé Détaillé : Système thermodynamique",
                "url": "https://drive.google.com/file/d/1yw7NqWzOYMy6ZSgqtbfqEtB1mpdRnhrV/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "thermo-sup-ch2",
        "num": 2,
        "niveau": "sup",
        "titre": "Statique des fluides",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Thermodynamique Sup",
        "description": "Loi fondamentale de la statique des fluides, poussée d'Archimède, atmosphère isotherme et polytropique.",
        "cours": [
          {
            "id": "sess-thermo-statique",
            "titre": "Polycopié de Cours : Statique des Fluides",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview"
          }
        ],
        "fiches": [],
        "tds": [
          {
            "id": "td-thermo-statique",
            "titre": "TD 2 · Statique des Fluides",
            "sous": "Loi fondamentale de l'hydrostatique et calculs de résultantes",
            "enonce": "https://drive.google.com/file/d/1BUkON08kWAJaRdukyfHtdrHhMk4SUQqF/preview",
            "correction": "https://drive.google.com/file/d/1fBgnt12V5d9QKF8NGYyiAuESObl8bxGf/preview",
            "corriges": [
              {
                "id": "corr-thermo-statique",
                "titre": "Corrigé Détaillé : Statique des fluides",
                "url": "https://drive.google.com/file/d/1fBgnt12V5d9QKF8NGYyiAuESObl8bxGf/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-5.2",
            "titre": "Mesurer la densité de l’huile d’olive avec un tube en U",
            "sous": "CCINP PSI · Exercice 5.2 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Y58Dt8IKsJf5ar4-G1SmwV0YXGS2K_c4/preview",
            "correction": "https://drive.google.com/file/d/1Oh73RpetfesfljzSgv2s784G4JBqL3dC/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-5.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1Oh73RpetfesfljzSgv2s784G4JBqL3dC/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-11.2",
            "titre": "Estimer la densité d’une pastèque flottante",
            "sous": "CCINP PSI · Exercice 11.2 (1p énoncé · 10p corrigé) · Le livre mentionne une planche en couleur. Le visuel présent dans les pages de l’exercice est conservé.",
            "enonce": "https://drive.google.com/file/d/1gIIVMHoEYJGp5JHQi6_oKXipSnolkER1/preview",
            "correction": "https://drive.google.com/file/d/1HKHlPhMoEAmGQgVMRYVamzg1Hg3AxfsB/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-11.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1HKHlPhMoEAmGQgVMRYVamzg1Hg3AxfsB/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-15.2",
            "titre": "Pression et épaisseur de l’atmosphère de Titan",
            "sous": "CCINP PSI · Exercice 15.2 (2p énoncé · 9p corrigé)",
            "enonce": "https://drive.google.com/file/d/1F7Fw3TC-lWmN2UauPP-PIp6qoWOlE6ZI/preview",
            "correction": "https://drive.google.com/file/d/10YFbIIM6pTsE3rRHK9xWzp2Do0RjcXMC/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-15.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/10YFbIIM6pTsE3rRHK9xWzp2Do0RjcXMC/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-24.2",
            "titre": "Gravité et pression au cœur de la Terre",
            "sous": "Mines-Ponts · Exercice 24.2 (1p énoncé · 9p corrigé)",
            "enonce": "https://drive.google.com/file/d/1i8zwZ1wkUwoMzewelBcflxkPCZsNLw19/preview",
            "correction": "https://drive.google.com/file/d/1fzSooeFlcO_aq4iMjNrD3zrF3Qa5FVQ4/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-24.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1fzSooeFlcO_aq4iMjNrD3zrF3Qa5FVQ4/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-3.1",
            "titre": "Masse molaire de l’air et pression avec l’altitude",
            "sous": "Sup à Spé · Exercice 3.1 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1qzxbkznzExZjUyBUohAYimP-1ww5R1O7/preview",
            "correction": "https://drive.google.com/file/d/1vyhrV9O8xBH8gL3b30i05G0hLX9He0fX/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-3.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1vyhrV9O8xBH8gL3b30i05G0hLX9He0fX/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-4.2",
            "titre": "Force de séparation des hémisphères de Magdebourg",
            "sous": "Sup à Spé · Exercice 4.2 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/18MgAk_pF0r2iIMFJHelNu-1NU2eDrCVp/preview",
            "correction": "https://drive.google.com/file/d/1zVpHrQ2Lt5z1WL4v-frkDAm7umi4Ei_Z/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-4.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1zVpHrQ2Lt5z1WL4v-frkDAm7umi4Ei_Z/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-22.2",
            "titre": "Pression dans la troposphère du fond de vallée au Mont Blanc",
            "sous": "Sup à Spé · Exercice 22.2 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1F435HKHTaELEblY-eJ1jK4b8waKG3Rkc/preview",
            "correction": "https://drive.google.com/file/d/1PVpKktV83tKVj-SaEvl9-H6i-rl813Ux/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-22.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1PVpKktV83tKVj-SaEvl9-H6i-rl813Ux/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "thermo-sup-ch3",
        "num": 3,
        "niveau": "sup",
        "titre": "Premier principe de la thermodynamique",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Thermodynamique Sup",
        "description": "Énergie interne U, enthalpie H, travail des forces de pression, transferts thermiques et bilans d'énergie.",
        "cours": [
          {
            "id": "sess-thermo-1er",
            "titre": "Polycopié de Cours : Premier Principe",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-thermo-02-energie-transformations",
            "titre": "Résumé — Énergies échangées & Transformations",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/thermo-02-energie-transformations.pdf"
          },
          {
            "id": "resume-thermo-03-premier-principe",
            "titre": "Résumé — Le premier principe de la thermodynamique",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/thermo-03-premier-principe.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-thermo-1er",
            "titre": "TD 3 · Premier Principe de la Thermodynamique",
            "sous": "Transformations thermodynamiques, loi de Laplace et bilans",
            "enonce": "https://drive.google.com/file/d/1ihIKAYDiwJP4W9QRURuMS51gZ5MONPai/preview",
            "correction": "https://drive.google.com/file/d/1WnuZIPir8vY1qSqUxu-lGOwgFiyiyG-K/preview",
            "corriges": [
              {
                "id": "corr-thermo-1er",
                "titre": "Corrigé Détaillé : Premier principe",
                "url": "https://drive.google.com/file/d/1WnuZIPir8vY1qSqUxu-lGOwgFiyiyG-K/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-23.1",
            "titre": "Détente adiabatique d’un gaz dans une tuyère et débit maximal",
            "sous": "Mines-Ponts · Exercice 23.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1aktcX_qhSQtLj2gnlcyeWBg6COy-KEW2/preview",
            "correction": "https://drive.google.com/file/d/1lm5QDaP4IVrUuiswtfMHOauDrIbb9-Qn/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-23.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1lm5QDaP4IVrUuiswtfMHOauDrIbb9-Qn/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-2.1",
            "titre": "Comparer le travail de plusieurs compressions d’un gaz parfait",
            "sous": "Sup à Spé · Exercice 2.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1cERN7c0MvVYJ9UH-udzQiS2qR8W_-GXz/preview",
            "correction": "https://drive.google.com/file/d/1ZTaOd1PtK7TrUVms2EvFoT_Vc1tFsnTt/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-2.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1ZTaOd1PtK7TrUVms2EvFoT_Vc1tFsnTt/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-6.1",
            "titre": "Chauffage d’un gaz sous un piston rappelé par un ressort",
            "sous": "Sup à Spé · Exercice 6.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1FBhNn8DGnuOmrf4G9xduixnL4lQx866Q/preview",
            "correction": "https://drive.google.com/file/d/1tOS5SrRYHnquN0ib70nZkZlT0NEDW4cX/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-6.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1tOS5SrRYHnquN0ib70nZkZlT0NEDW4cX/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-13.1",
            "titre": "Transformations d’un gaz diatomique sous un piston",
            "sous": "Sup à Spé · Exercice 13.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1qk8OWZjj7ugcTU1z4-GR4N8cgj2Bqfh6/preview",
            "correction": "https://drive.google.com/file/d/17Xklsg1N7r65CmPhMIMsShbUXZY_7xa9/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-13.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/17Xklsg1N7r65CmPhMIMsShbUXZY_7xa9/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "thermo-sup-ch4",
        "num": 4,
        "niveau": "sup",
        "titre": "Second principe de la thermodynamique",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Thermodynamique Sup",
        "description": "Entropie S, création d'entropie, échange d'entropie, irréversibilité et équilibre thermodynamique.",
        "cours": [
          {
            "id": "sess-thermo-2nd",
            "titre": "Polycopié de Cours : Second Principe",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-thermo-04-second-principe",
            "titre": "Résumé — Le second principe de la thermodynamique",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/thermo-04-second-principe.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-thermo-2nd",
            "titre": "TD 4 · Second Principe de la Thermodynamique",
            "sous": "Calculs d'entropie échangée et d'entropie créée sur des cycles",
            "enonce": "https://drive.google.com/file/d/1D9VknbaqFGargiwADMIE4SYSxFZNWb9A/preview",
            "correction": "https://drive.google.com/file/d/1yw8dSR75s5oLywTES8x2UGoL5Y5nbknf/preview",
            "corriges": [
              {
                "id": "corr-thermo-2nd",
                "titre": "Corrigé Détaillé : Second principe",
                "url": "https://drive.google.com/file/d/1yw8dSR75s5oLywTES8x2UGoL5Y5nbknf/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-9.1",
            "titre": "Équilibre et production d’entropie dans un cylindre à piston et ressort",
            "sous": "Mines-Ponts · Exercice 9.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1rR9QaoqWotIUc5MYjkljT6NZ6Zyhrass/preview",
            "correction": "https://drive.google.com/file/d/1ZJuko81ZSCoCfZPUDTWSYcdjNc-UOPWZ/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-9.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1ZJuko81ZSCoCfZPUDTWSYcdjNc-UOPWZ/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-17.1",
            "titre": "Mesure du coefficient de Laplace par la méthode de Clément-Desormes",
            "sous": "Mines-Ponts · Exercice 17.1 (3p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1X7F2R8hJWcDyts0IQIWDayHhh_Eold19/preview",
            "correction": "https://drive.google.com/file/d/1BHi7zaik6iPvukVCtDJKxJH3hgHoCrHx/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-17.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1BHi7zaik6iPvukVCtDJKxJH3hgHoCrHx/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "thermo-sup-ch5",
        "num": 5,
        "niveau": "sup",
        "titre": "Machines thermiques",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Thermodynamique Sup",
        "description": "Cycles dithermes et polythermes, théorème de Carnot, rendement moteur, efficacité frigorifique et pompe à chaleur.",
        "cours": [
          {
            "id": "sess-thermo-machines",
            "titre": "Polycopié de Cours : Machines Thermiques",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-thermo-05-machines-thermiques",
            "titre": "Résumé — Machines thermiques",
            "sous": "5 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/thermo-05-machines-thermiques.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-thermo-machines",
            "titre": "TD 5 · Machines Thermiques",
            "sous": "Moteurs thermiques, réfrigérateurs, pompes à chaleur et cycle de Stirling",
            "enonce": "https://drive.google.com/file/d/1ChZ7fE7g3UBmB55j1b90403z0n9q4tbC/preview",
            "correction": "https://drive.google.com/file/d/1bMQkVKU0NBaWDIQ7UEm7YtlNNICTRTR3/preview",
            "corriges": [
              {
                "id": "corr-thermo-machines",
                "titre": "Corrigé Détaillé : Machines thermiques",
                "url": "https://drive.google.com/file/d/1bMQkVKU0NBaWDIQ7UEm7YtlNNICTRTR3/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-9.1",
            "titre": "Rendement du cycle de Stirling",
            "sous": "CCINP PSI · Exercice 9.1 (1p énoncé · 10p corrigé)",
            "enonce": "https://drive.google.com/file/d/1KnEvunubrmWJ97-YJWezvBx8VUnbpHXG/preview",
            "correction": "https://drive.google.com/file/d/1q_-KIyhqrRb1Z873DBef07SpjCcP_vnq/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-9.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1q_-KIyhqrRb1Z873DBef07SpjCcP_vnq/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-17.1",
            "titre": "Bilan énergétique d’un cycle de moteur Diesel",
            "sous": "CCINP PSI · Exercice 17.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1VlrEPK2nHZSzR2lRT4hUC3OMC6C_MT6z/preview",
            "correction": "https://drive.google.com/file/d/1kGvGpUTfiwqZVetzZeIojNbHhkGAkVBs/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-17.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1kGvGpUTfiwqZVetzZeIojNbHhkGAkVBs/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-1.2",
            "titre": "Cycle frigorifique d’un fluide liquide-vapeur",
            "sous": "Mines-Ponts · Exercice 1.2 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1jcFVu9xrW5V5owHSolZ-_KksI_FVCsIA/preview",
            "correction": "https://drive.google.com/file/d/1VeLqGmWuG9MgQWP7gpgNM6UJoT9urNTF/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-1.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1VeLqGmWuG9MgQWP7gpgNM6UJoT9urNTF/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-9.1",
            "titre": "Cycle moteur avec vaporisation et condensation de l’eau",
            "sous": "Sup à Spé · Exercice 9.1 (2p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1cMqyyIVDyi91IaVeaxRLmJ5fa_jtGWUr/preview",
            "correction": "https://drive.google.com/file/d/1WGHAGjVEPhkRs73BYGFEWVHzuVQI1OxD/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-9.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1WGHAGjVEPhkRs73BYGFEWVHzuVQI1OxD/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-17.2",
            "titre": "Rendement d’un cycle Diesel mixte",
            "sous": "Sup à Spé · Exercice 17.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1i2B30SlNzJfXZr5z_YwYZk8tEcVtw-eO/preview",
            "correction": "https://drive.google.com/file/d/1yYcQVTnWYFN47zWM9NfMXtFkGGa44vgf/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-17.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1yYcQVTnWYFN47zWM9NfMXtFkGGa44vgf/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-21.1",
            "titre": "Bilan et rendement d’une machine à vapeur",
            "sous": "Sup à Spé · Exercice 21.1 (2p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1_n6OxYVrg3wwn2-gcftXqOR6NIlUrMnJ/preview",
            "correction": "https://drive.google.com/file/d/1YoEnTmozTvCICT0JRXtfrVESQqmm__fS/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-21.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1YoEnTmozTvCICT0JRXtfrVESQqmm__fS/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "thermo-sup-ch6",
        "num": 6,
        "niveau": "sup",
        "titre": "Changement de phase d'un corps pur",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Thermodynamique Sup",
        "description": "Équilibres liquide-vapeur, solide-liquide, diagrammes (P,T) et (P,v), formule de Clapeyron et enthalpie de transition.",
        "cours": [
          {
            "id": "sess-thermo-phase",
            "titre": "Polycopié de Cours : Changement de Phase",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview"
          }
        ],
        "fiches": [],
        "tds": [
          {
            "id": "td-thermo-phase",
            "titre": "TD 6 · Changement de Phase d'un Corps Pur",
            "sous": "Ébullition, vaporisation, théorème des moments et calculs d'entropie",
            "enonce": "https://drive.google.com/file/d/1u_AueUWwL9IYF6C4y6W8oJCY04f1J-A9/preview",
            "correction": "https://drive.google.com/file/d/1RMS9jOhHf3xw4bTYu8Z5dnhwD1ZFEHs4/preview",
            "corriges": [
              {
                "id": "corr-thermo-phase",
                "titre": "Corrigé Détaillé : Changement de phase",
                "url": "https://drive.google.com/file/d/1RMS9jOhHf3xw4bTYu8Z5dnhwD1ZFEHs4/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-18.1",
            "titre": "Équilibre thermique d’un mélange d’eau et de glace",
            "sous": "CCINP PSI · Exercice 18.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1OehKPz6LVqPN1ToAUEyzcjquPDP2L4Jv/preview",
            "correction": "https://drive.google.com/file/d/1xAkhWYmXsOXBVd7kbZo4mq8KqkXwgU1V/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-18.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1xAkhWYmXsOXBVd7kbZo4mq8KqkXwgU1V/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-22.1",
            "titre": "Découpe laser d’une feuille d’aluminium : fusion et vaporisation",
            "sous": "Mines-Ponts · Exercice 22.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1rMWfEsMdqiOufqyd7V2kdQf_w42ZRwJ7/preview",
            "correction": "https://drive.google.com/file/d/1Np4xs-Xtp1dLjJwvls18yYQGVKr5TSAs/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-22.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1Np4xs-Xtp1dLjJwvls18yYQGVKr5TSAs/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-7.2",
            "titre": "Compression d’une vapeur d’eau et liquéfaction",
            "sous": "Sup à Spé · Exercice 7.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Knf2YSnMA_C_J7kZmZ9GhebboBJCCzE2/preview",
            "correction": "https://drive.google.com/file/d/1kP-IqNQ4TVakHgZLd06dHj2ez9MbYSna/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-7.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1kP-IqNQ4TVakHgZLd06dHj2ez9MbYSna/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-12.2",
            "titre": "Congeler de l’eau liquide avec de la glace froide",
            "sous": "Sup à Spé · Exercice 12.2 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1TqGCBKwpE0wlkLVX6DXRXZkbIUG0oAEa/preview",
            "correction": "https://drive.google.com/file/d/1EQi3NMBwt_cnz9CCPQGWlngcy--_-zbE/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-12.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1EQi3NMBwt_cnz9CCPQGWlngcy--_-zbE/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-20.1",
            "titre": "Équilibre liquide-vapeur dans deux compartiments diathermanes",
            "sous": "Sup à Spé · Exercice 20.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1401PW63ftA0aDE4Ls4_UP-WzNa80GGHP/preview",
            "correction": "https://drive.google.com/file/d/1MPtIfmkNYURbi-1Fp6MtvQ-cbpx5ZAt4/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-20.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1MPtIfmkNYURbi-1Fp6MtvQ-cbpx5ZAt4/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "meca-sup",
    "niveau": "sup",
    "titre": "Mécanique du Point Matériel",
    "icon": "🎯",
    "description": "Cinématique en coordonnées cartésiennes, cylindriques et sphériques, dynamique newtonienne, théorèmes énergétiques, oscillateurs harmoniques, moment cinétique et forces centrales.",
    "chapitres": [
      {
        "id": "meca-sup-ch1",
        "num": 1,
        "niveau": "sup",
        "titre": "Cinématique du point matériel",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Mécanique Sup",
        "description": "Vecteur position, vitesse, accélération, repères cartésien, polaire, cylindrique et repère de Frenet.",
        "cours": [
          {
            "id": "sess-meca-poly",
            "titre": "Polycopié de Cours Complet : Mécanique Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-meca-01-cinematique",
            "titre": "Résumé — Cinématique du point matériel",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/meca-01-cinematique.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-meca-cinematique",
            "titre": "TD 1 · Cinématique du Point Matériel",
            "sous": "Trajectoires, coordonnées polaires et base de Frenet",
            "enonce": "https://drive.google.com/file/d/1miwTY0S3G-A0Q_O7--kbVc3iJwiWeXA9/preview",
            "correction": "https://drive.google.com/file/d/1VcNEfQZNDb5jrV2Q_K6fXkEBK9Uo8uNO/preview",
            "corriges": [
              {
                "id": "corr-meca-cinematique",
                "titre": "Corrigé Détaillé : Cinématique du point matériel",
                "url": "https://drive.google.com/file/d/1VcNEfQZNDb5jrV2Q_K6fXkEBK9Uo8uNO/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "meca-sup-ch2",
        "num": 2,
        "niveau": "sup",
        "titre": "Dynamique du point matériel & Lois de Newton",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Mécanique Sup",
        "description": "Principe fondamental de la dynamique (PFD), frottements solides (Coulomb) et fluides, pendule simple.",
        "cours": [
          {
            "id": "sess-meca-dynamique",
            "titre": "Polycopié de Cours : Dynamique du Point",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-meca-02-dynamique",
            "titre": "Résumé — Dynamique du point matériel & Lois de Newton",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/meca-02-dynamique.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-meca-dynamique",
            "titre": "TD 2 · Dynamique du Point Matériel",
            "sous": "Lois de Newton, frottement fluide et équations du mouvement",
            "enonce": "https://drive.google.com/file/d/1Wl4NxyDH4tntqG4OEJnxYniPdk42QZWE/preview",
            "correction": "https://drive.google.com/file/d/1aoiyPkvZyCnv5543yKKJ_EDNAob9apvo/preview",
            "corriges": [
              {
                "id": "corr-meca-dynamique",
                "titre": "Corrigé Détaillé : Dynamique du point matériel",
                "url": "https://drive.google.com/file/d/1aoiyPkvZyCnv5543yKKJ_EDNAob9apvo/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-10.2",
            "titre": "Déviation d’un point matériel par un tapis roulant",
            "sous": "Mines-Ponts · Exercice 10.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1wlP8cwzUyohlfsgAShPHdKOaNuHZ82mS/preview",
            "correction": "https://drive.google.com/file/d/1hUihLJnY2faKPD9BtxsOm3sMgRxB9-FJ/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-10.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1hUihLJnY2faKPD9BtxsOm3sMgRxB9-FJ/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-4.1",
            "titre": "Mesurer le frottement sur un plan incliné par détection laser",
            "sous": "Sup à Spé · Exercice 4.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/15rgh2t_ti2tQwyauxDg-4w-nKpk9xmHf/preview",
            "correction": "https://drive.google.com/file/d/1clLO8xYTacS1Br00DIegBvvMDOD8DKQ5/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-4.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1clLO8xYTacS1Br00DIegBvvMDOD8DKQ5/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-5.1",
            "titre": "Vitesse maximale d’un buggy avant le décollage",
            "sous": "Sup à Spé · Exercice 5.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1_Vy4uN-wOIR9omTHrnkRLtxTAJ5whuzF/preview",
            "correction": "https://drive.google.com/file/d/1_K-V81C66q3jDuB5GD77LD0dMncMGtbY/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-5.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1_K-V81C66q3jDuB5GD77LD0dMncMGtbY/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-10.2",
            "titre": "Glissement sur une piste circulaire et perte de contact",
            "sous": "Sup à Spé · Exercice 10.2 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1OfZHvkKUJxa7_KDD_C4qDDf1gfwurmwo/preview",
            "correction": "https://drive.google.com/file/d/1sjx_dNCi6nKwbPk-3rPG4OH5l6gjiLJm/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-10.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1sjx_dNCi6nKwbPk-3rPG4OH5l6gjiLJm/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-23.2",
            "titre": "Accélération et frottement de deux masses reliées par une poulie",
            "sous": "Sup à Spé · Exercice 23.2 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Nl6yov5FHV4tJvEAaZON1EDo75kbSGdF/preview",
            "correction": "https://drive.google.com/file/d/1AElHiiG7LVrHl56mMOZYnBvnYczBGLFr/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-23.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1AElHiiG7LVrHl56mMOZYnBvnYczBGLFr/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "meca-sup-ch3",
        "num": 3,
        "niveau": "sup",
        "titre": "Aspect énergétique de la dynamique du point matériel",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Mécanique Sup",
        "description": "Énergie cinétique, travail d'une force, forces conservatives et énergie potentielle, conservation de l'énergie mécanique.",
        "cours": [
          {
            "id": "sess-meca-energie",
            "titre": "Polycopié de Cours : Théorèmes Énergétiques",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-meca-04-energie-travail-puissance",
            "titre": "Résumé — Énergie, travail et puissance",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/meca-04-energie-travail-puissance.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-meca-energie",
            "titre": "TD 3 · Aspect Énergétique de la Dynamique",
            "sous": "Calculs de travaux, intégrales premières de l'énergie et petits mouvements",
            "enonce": "https://drive.google.com/file/d/1SvhBN53D6Yw_1mZkax1b5HjbTM9JU-eW/preview",
            "correction": "https://drive.google.com/file/d/1wvDJSD6tYuBbWBNwlr8VCXdjESQqV7Ki/preview",
            "corriges": [
              {
                "id": "corr-meca-energie",
                "titre": "Corrigé Détaillé : Aspect énergétique de la dynamique",
                "url": "https://drive.google.com/file/d/1wvDJSD6tYuBbWBNwlr8VCXdjESQqV7Ki/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-1.2",
            "titre": "Dimensionner le ressort de lancement d’un flipper",
            "sous": "CCINP PSI · Exercice 1.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/10h79Hx8r9jM-p6PzXJT-mgd0pRbuE4ns/preview",
            "correction": "https://drive.google.com/file/d/1_K4yr8GDi9jr5rfTElKQ3a2v-_COa1wQ/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-1.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1_K4yr8GDi9jr5rfTElKQ3a2v-_COa1wQ/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-18.2",
            "titre": "Vitesse d’une voiture en roue libre dans une descente",
            "sous": "CCINP PSI · Exercice 18.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1aF7jSCDd_LvKFwXMnVKUfemQVwT_naHY/preview",
            "correction": "https://drive.google.com/file/d/1d955-NI2wD5AR52DkhXlh-WfcFpeTeB1/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-18.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1d955-NI2wD5AR52DkhXlh-WfcFpeTeB1/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-11.1",
            "titre": "Chute d’une boule attachée à une corde massive",
            "sous": "Sup à Spé · Exercice 11.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1o4o7Y-6EA2hhQurugrdmTvcqqMhKyWEf/preview",
            "correction": "https://drive.google.com/file/d/1xRLKVPRg71yBt1PYROx3dpL4T-xyzUa3/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-11.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1xRLKVPRg71yBt1PYROx3dpL4T-xyzUa3/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-14.2",
            "titre": "Trajectoire et énergie d’un pendule arrêté par un clou",
            "sous": "Sup à Spé · Exercice 14.2 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/16JG8TAoJrXGfQoqmqH1lLsuMnQ0DMBnN/preview",
            "correction": "https://drive.google.com/file/d/1PBROvH5OqIlQ5JZzwAmmVdbY7Sy7d6Lu/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-14.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1PBROvH5OqIlQ5JZzwAmmVdbY7Sy7d6Lu/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-19.1",
            "titre": "Bille lancée par un ressort sur une piste",
            "sous": "Sup à Spé · Exercice 19.1 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1PHmtPHcUWGjdG4idtNCtllibN3roUfFb/preview",
            "correction": "https://drive.google.com/file/d/1K1QMDLxr2yURQcY52hCnnOpFtHDp5cdk/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-19.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1K1QMDLxr2yURQcY52hCnnOpFtHDp5cdk/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "meca-sup-ch4",
        "num": 4,
        "niveau": "sup",
        "titre": "Oscillateurs harmoniques",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Mécanique Sup",
        "description": "Oscillateur harmonique libre, amorti par frottement fluide, résonance en régime sinusoïdal forcé, portrait de phase et bilans d'énergie.",
        "cours": [
          {
            "id": "sess-meca-osc-poly",
            "titre": "Polycopié de Cours Complet : Mécanique Sup (Oscillateurs)",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview"
          },
          {
            "id": "sess-meca-osc-ressort",
            "titre": "Séance 1 : Mise en équation des oscillateurs & ressorts",
            "sous": "Ressort horizontal, vertical, plan incliné et conditions initiales (E-Learning Physique)",
            "video": "https://www.youtube.com/watch?v=t-6ZjOihEiY",
            "support": "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview"
          },
          {
            "id": "sess-meca-osc-equadiff",
            "titre": "Séance 2 : Résolution mathématique de l'oscillateur harmonique",
            "sous": "Équation caractéristique, pulsation propre, amplitude et phase (E-Learning Physique)",
            "video": "https://www.youtube.com/watch?v=xJq9VrOg26A",
            "support": "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-meca-03-oscillateurs",
            "titre": "Résumé — Oscillateurs mécaniques",
            "sous": "4 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/meca-03-oscillateurs.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-meca-osc",
            "titre": "TD 4 · Oscillateurs Harmoniques & Petits Mouvements",
            "sous": "Oscillateur harmonique à 1 degré de liberté, pendules, résonance et amortissement",
            "enonce": "https://drive.google.com/file/d/1n0TOYoEPGAt7ZKkTDKpwOqLCFPqKfSNl/preview",
            "correction": "https://drive.google.com/file/d/1AioTufxcRLmW_S0KXnXmgAiVrxHBPaoG/preview",
            "corriges": [
              {
                "id": "corr-meca-osc",
                "titre": "Corrigé Complet : Oscillateur harmonique (Exercices 1 à 6)",
                "url": "https://drive.google.com/file/d/1AioTufxcRLmW_S0KXnXmgAiVrxHBPaoG/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-13.1",
            "titre": "Oscillations d’un piston et exposant adiabatique",
            "sous": "CCINP PSI · Exercice 13.1 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1KR8kaALxWoAsIm4iKIcuGZKFusqvLUdY/preview",
            "correction": "https://drive.google.com/file/d/1slQQ2rswYHk670nKEZuEKEk4hjQCC6he/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-13.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1slQQ2rswYHk670nKEZuEKEk4hjQCC6he/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-23.1",
            "titre": "Oscillations amorties d’une bille dans un liquide",
            "sous": "CCINP PSI · Exercice 23.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1kJpsIr1ARkyao4XIHcHDjdXOr5akOOmN/preview",
            "correction": "https://drive.google.com/file/d/1iLlan6263p0xa9-u7TtvNiMVh9Czr4AV/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-23.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1iLlan6263p0xa9-u7TtvNiMVh9Czr4AV/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-5.2",
            "titre": "Oscillations planes d’une masse reliée à quatre ressorts",
            "sous": "Mines-Ponts · Exercice 5.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1-F-aJrZkbOEUGVxFxjBhWDNLKYOWyitp/preview",
            "correction": "https://drive.google.com/file/d/1GlT37Wij2tAGWb-2PIKrd-rTEO2y0nqp/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-5.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1GlT37Wij2tAGWb-2PIKrd-rTEO2y0nqp/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-8.1",
            "titre": "Oscillations verticales d’un ballon flottant",
            "sous": "Mines-Ponts · Exercice 8.1 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1EZB1w1UyGzI5WFng3a44ocoHWdYvoSAz/preview",
            "correction": "https://drive.google.com/file/d/1ezJd4C2pkp_8PvOUXJmLTz3NcglzGEO1/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-8.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1ezJd4C2pkp_8PvOUXJmLTz3NcglzGEO1/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-24.2",
            "titre": "Petites oscillations d’un anneau sur un cerceau",
            "sous": "Sup à Spé · Exercice 24.2 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1EGdjdl5iqM8cPLtUEiKLBpP6PBf8PpQy/preview",
            "correction": "https://drive.google.com/file/d/1feRZMalbo76cJ4ZVJMmwc6dRpePYmRGd/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-24.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1feRZMalbo76cJ4ZVJMmwc6dRpePYmRGd/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "meca-sup-ch5",
        "num": 5,
        "niveau": "sup",
        "titre": "Théorème du moment cinétique",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Mécanique Sup",
        "description": "Moment d'une force par rapport à un point et à un axe, théorème du moment cinétique pour un point matériel.",
        "cours": [
          {
            "id": "sess-meca-moment",
            "titre": "Polycopié de Cours : Moment Cinétique",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-meca-06-moment-cinetique",
            "titre": "Résumé — Loi du moment cinétique",
            "sous": "4 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/meca-06-moment-cinetique.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-meca-moment",
            "titre": "TD 5 · Théorème du Moment Cinétique",
            "sous": "Mouvements plans, pendules et applications du TMC",
            "enonce": "https://drive.google.com/file/d/1MVQCyp0UlSreMRPQzKTybTdqmUVT27eJ/preview",
            "correction": "https://drive.google.com/file/d/1RhLpGKLS5Wjt3oY4owmvKhZ_fHb3g4sD/preview",
            "corriges": [
              {
                "id": "corr-meca-moment",
                "titre": "Corrigé Détaillé : Théorème du moment cinétique",
                "url": "https://drive.google.com/file/d/1RhLpGKLS5Wjt3oY4owmvKhZ_fHb3g4sD/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "meca-sup-ch6",
        "num": 6,
        "niveau": "sup",
        "titre": "Mouvement dans un champ de forces centrales",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Mécanique Sup",
        "description": "Conservation du moment cinétique, constante des aires, potentiel effectif, mouvement newtonien et lois de Kepler.",
        "cours": [
          {
            "id": "sess-meca-centrales",
            "titre": "Polycopié de Cours : Forces Centrales Conservatrices",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-meca-07-forces-centrales",
            "titre": "Résumé — Champ de force centrale conservatif",
            "sous": "8 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/meca-07-forces-centrales.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-meca-centrales",
            "titre": "TD 6 · Mouvement dans un Champ de Forces Centrales",
            "sous": "Loi de gravitation, satellites et orbites de transfert de Hohmann",
            "enonce": "https://drive.google.com/file/d/1GHeEEAhtnciJ_i3yAg3_npTJntXCJz6n/preview",
            "correction": "https://drive.google.com/file/d/1T3m4mojqPN5z0Af3yMAZXoiuZ6SjtCDP/preview",
            "corriges": [
              {
                "id": "corr-meca-centrales",
                "titre": "Corrigé Détaillé : Forces centrales",
                "url": "https://drive.google.com/file/d/1T3m4mojqPN5z0Af3yMAZXoiuZ6SjtCDP/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-4.1",
            "titre": "Mouvement dans un champ de forces centrales",
            "sous": "CCINP PSI · Exercice 4.1 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1EU-CreK_Bkz_hvqKWWxs9cHgQqQH_uFy/preview",
            "correction": "https://drive.google.com/file/d/1NRkFYRHCNJeCokXU9dL9mm6TScg03lqu/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-4.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1NRkFYRHCNJeCokXU9dL9mm6TScg03lqu/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-24.1",
            "titre": "Transfert d’un satellite entre deux orbites circulaires",
            "sous": "CCINP PSI · Exercice 24.1 (2p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1zlr5NinxfbMl-q0zeonA7wl3AG0oklRy/preview",
            "correction": "https://drive.google.com/file/d/19WpjrhQ6dSBehkT2Hj7ZSAlcvTihNZBH/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-24.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/19WpjrhQ6dSBehkT2Hj7ZSAlcvTihNZBH/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-4.2",
            "titre": "Orbite terrestre ralentie et chute vers le Soleil",
            "sous": "Mines-Ponts · Exercice 4.2 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1ps8cZSqXS-_L3VrPLj6yI6ge3MnPWJg2/preview",
            "correction": "https://drive.google.com/file/d/1nhFNGsS-x-Fq32KhKmzo9RTwLb70xA9W/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-4.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1nhFNGsS-x-Fq32KhKmzo9RTwLb70xA9W/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-15.1",
            "titre": "Loi de Kepler et période orbitale autour d’un cylindre massif",
            "sous": "Mines-Ponts · Exercice 15.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1zREbujjAysZ3OK5wPNDZKscHz18bVqYs/preview",
            "correction": "https://drive.google.com/file/d/1J-28g7NP5D_GjvqZqOW4iYlZdjqLpHUv/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-15.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1J-28g7NP5D_GjvqZqOW4iYlZdjqLpHUv/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-3.2",
            "titre": "Altitude et énergie d’un satellite géostationnaire",
            "sous": "Sup à Spé · Exercice 3.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Hpd1GhaOjubRi47jKPK99141vw_cqclQ/preview",
            "correction": "https://drive.google.com/file/d/1Z-sJ6L9uRdvU9F4zm5nNhlSJxOva3My1/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-3.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1Z-sJ6L9uRdvU9F4zm5nNhlSJxOva3My1/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-20.2",
            "titre": "Lancement d’un projectile dans le champ de gravitation terrestre",
            "sous": "Sup à Spé · Exercice 20.2 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1pd3qgQOWt64ZLeVFHUHRnwGpYN5b7bEu/preview",
            "correction": "https://drive.google.com/file/d/1BuTsjqW5sTbvPRq4sEaJpAAjNlJlLkLp/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-20.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1BuTsjqW5sTbvPRq4sEaJpAAjNlJlLkLp/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-23.1",
            "titre": "Trajectoire d’une particule soumise à une force centrale",
            "sous": "Sup à Spé · Exercice 23.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/181-GW2cJrAEm2PSrUAu8Gf3P1n7vT1vY/preview",
            "correction": "https://drive.google.com/file/d/10uv6cGL6psQJ8MA3ZwFHKqC7GllDDCH_/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-23.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/10uv6cGL6psQJ8MA3ZwFHKqC7GllDDCH_/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-24.1",
            "titre": "Distance minimale d’approche d’une particule alpha",
            "sous": "Sup à Spé · Exercice 24.1 (2p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/17t1gziMafgK7TLqzzUCKEs5lHFbFmtJn/preview",
            "correction": "https://drive.google.com/file/d/10mwKp9-dc_-IK7mj4IUEt5GDl-pyzN36/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-24.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/10mwKp9-dc_-IK7mj4IUEt5GDl-pyzN36/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "meca-sup-ch7",
        "num": 7,
        "niveau": "sup",
        "titre": "Changement de référentiel & Forces d'inertie",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Mécanique Sup",
        "description": "Lois de composition des vitesses et accélérations, accélération d'entraînement et de Coriolis, PFD en référentiel non galiléen.",
        "cours": [
          {
            "id": "sess-meca-ref",
            "titre": "Polycopié de Cours : Référentiels Non Galiléens",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview"
          }
        ],
        "fiches": [],
        "tds": [
          {
            "id": "td-meca-ref",
            "titre": "TD 7 · Changement de Référentiel",
            "sous": "Forces d'inertie en translation et rotation, équilibre relatif",
            "enonce": "https://drive.google.com/file/d/1TzDfO9vchPimQJ6HdCWA3083ZtexlEDK/preview",
            "correction": "https://drive.google.com/file/d/1AbTyHyVyCeqYSyTSTqioKPpMjl6v2qPN/preview",
            "corriges": [
              {
                "id": "corr-meca-ref",
                "titre": "Corrigé Détaillé : Changement de référentiel",
                "url": "https://drive.google.com/file/d/1AbTyHyVyCeqYSyTSTqioKPpMjl6v2qPN/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-19.1",
            "titre": "Effet de la force de Coriolis sur un motocycliste",
            "sous": "Mines-Ponts · Exercice 19.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1K-hIFX1iVJV47InrJoRsaiMe6judnJKH/preview",
            "correction": "https://drive.google.com/file/d/1E9LUFSixO5ItuMmhAoh-PhKCPtBpD8Za/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-19.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1E9LUFSixO5ItuMmhAoh-PhKCPtBpD8Za/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-21.2",
            "titre": "Effets de marée et stabilité de la surface d’un satellite synchrone",
            "sous": "Mines-Ponts · Exercice 21.2 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1IFg08Ygg9JPR5UTzU6u3jvQkoANsdRYk/preview",
            "correction": "https://drive.google.com/file/d/1QnhFcQilA5JPVGBVbkGjVn7HFtP4g2VV/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-21.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1QnhFcQilA5JPVGBVbkGjVn7HFtP4g2VV/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "optique-sup",
    "niveau": "sup",
    "titre": "Optique Géométrique",
    "icon": "🔬",
    "description": "Lois de Snell-Descartes, réflexion totale, miroirs plans, approximation de Gauss, lentilles minces convergentes et divergentes, instruments d'optique.",
    "chapitres": [
      {
        "id": "optique-sup-ch1",
        "num": 1,
        "niveau": "sup",
        "titre": "Les lois de l'optique géométrique & Réfraction",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Optique Sup",
        "description": "Indice de réfraction, principe de Fermat, lois de Snell-Descartes et phénomène de réflexion totale.",
        "cours": [
          {
            "id": "sess-optique-poly",
            "titre": "Polycopié de Cours Complet : Optique Géométrique",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1yq-mfP2tWqRHvk4TG7iAYu90kVuQyNXO/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-ondes-01-optique-geometrique",
            "titre": "Résumé — Lois de l'optique géométrique",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/ondes-01-optique-geometrique.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-optique-lois",
            "titre": "TD 1 · Lois de l'Optique Géométrique",
            "sous": "Réfraction, réflexion totale, prisme et fibres à saut d'indice",
            "enonce": "https://drive.google.com/file/d/1l5ch_Mcg7VD8Ns_SSnyLwWj6Rz4ym9J_/preview",
            "correction": "https://drive.google.com/file/d/1Bnwt0PmdbjagxB6exVKCTJQeGnJ2_R88/preview",
            "corriges": [
              {
                "id": "corr-optique-lois",
                "titre": "Corrigé Complet : Lois de l'optique géométrique",
                "url": "https://drive.google.com/file/d/1Bnwt0PmdbjagxB6exVKCTJQeGnJ2_R88/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-3.1",
            "titre": "Déviation d’un rayon par une lame de verre",
            "sous": "CCINP PSI · Exercice 3.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1XZlwvNteQvJYULIuEDNDVuNCiM6crgMN/preview",
            "correction": "https://drive.google.com/file/d/19JAt1rEcekoP2x6Hn5mPCic1xXzQcTN1/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-3.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/19JAt1rEcekoP2x6Hn5mPCic1xXzQcTN1/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-8.1",
            "titre": "Réflexion totale et ouverture d’une fibre à saut d’indice",
            "sous": "Sup à Spé · Exercice 8.1 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/16WDycdo41ngSFlYCsObbl72Y0WbKfzA2/preview",
            "correction": "https://drive.google.com/file/d/1_4ndGromGX6V6vB2c4gYHSsFZabrvNsq/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-8.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1_4ndGromGX6V6vB2c4gYHSsFZabrvNsq/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-15.1",
            "titre": "Détecteur de pluie par réflexion totale",
            "sous": "Sup à Spé · Exercice 15.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1K-U-XmJZez7sFVwt8dB-69gt1Z--DOm5/preview",
            "correction": "https://drive.google.com/file/d/13YFZN029hB6qK86rAsNLihyz7tbCgWiB/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-15.1-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/13YFZN029hB6qK86rAsNLihyz7tbCgWiB/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "optique-sup-ch2",
        "num": 2,
        "niveau": "sup",
        "titre": "Formation des images & Instruments d'optique",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Optique Sup",
        "description": "Conditions de Gauss, stigmatisme, formules de conjugaison de Descartes et Newton, loupe, microscope et lunette astronomique.",
        "cours": [
          {
            "id": "sess-optique-instruments",
            "titre": "Polycopié de Cours : Lentilles & Instruments",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1yq-mfP2tWqRHvk4TG7iAYu90kVuQyNXO/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-ondes-02-formation-images",
            "titre": "Résumé — Formation des images & Instruments",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/ondes-02-formation-images.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-optique-instruments",
            "titre": "TD 2 · Images & Instruments d'Optique",
            "sous": "Associations de lentilles minces, lunette afocale et pouvoir séparateur",
            "enonce": "https://drive.google.com/file/d/1b55wsdFEeaBx_YbBJHZDIo9dmUQqv1m0/preview",
            "correction": "https://drive.google.com/file/d/1KbCHBTpobGqhWw2yeQ5e9h7PePbNR0q2/preview",
            "corriges": [
              {
                "id": "corr-optique-instruments",
                "titre": "Corrigé Complet : Formation des images & Instruments d'optique",
                "url": "https://drive.google.com/file/d/1KbCHBTpobGqhWw2yeQ5e9h7PePbNR0q2/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-7.2",
            "titre": "Focale et profondeur de champ d’un appareil photo",
            "sous": "CCINP PSI · Exercice 7.2 (2p énoncé · 9p corrigé) · Le livre mentionne une planche en couleur. Le visuel présent dans les pages de l’exercice est conservé.",
            "enonce": "https://drive.google.com/file/d/1nVygABdipwlowB7WpMexOBsXsc6Nalmm/preview",
            "correction": "https://drive.google.com/file/d/1SCVTzYwxOkU55KRgqQ2xMHdpwNMVPy_P/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-7.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1SCVTzYwxOkU55KRgqQ2xMHdpwNMVPy_P/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-1.1",
            "titre": "Myopie et presbytie : correction par lunettes et lentilles",
            "sous": "Mines-Ponts · Exercice 1.1 (1p énoncé · 4p corrigé)",
            "enonce": "https://drive.google.com/file/d/1CrFsoQr2x4m4LM-ydsYlsEzEgJ4IXOxD/preview",
            "correction": "https://drive.google.com/file/d/1r_HVjHj6Nbst-K8c-LRPteyH34rNOCTC/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-1.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1r_HVjHj6Nbst-K8c-LRPteyH34rNOCTC/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-1.2",
            "titre": "Formation de l’image et grossissement d’un microscope",
            "sous": "Sup à Spé · Exercice 1.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1uYfcTouCW54QnJ5ZCAQO9srMyf-FQrYM/preview",
            "correction": "https://drive.google.com/file/d/1peSfjadOGJffEJBBVSlDmK9D2OoPcJ90/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-1.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1peSfjadOGJffEJBBVSlDmK9D2OoPcJ90/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-13.2",
            "titre": "Construire l’image d’un objet à travers une lentille convergente",
            "sous": "Sup à Spé · Exercice 13.2 (1p énoncé · 9p corrigé)",
            "enonce": "https://drive.google.com/file/d/1PXKS-WMQFf2FnB4GXAw8sbcYqRs9Wc8q/preview",
            "correction": "https://drive.google.com/file/d/1gDrVMZHABl49e98tqHx-M7FFb-SzlASu/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-13.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1gDrVMZHABl49e98tqHx-M7FFb-SzlASu/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-16.2",
            "titre": "Système afocal à deux lentilles et faisceau émergent",
            "sous": "Sup à Spé · Exercice 16.2 (1p énoncé · 3p corrigé)",
            "enonce": "https://drive.google.com/file/d/1D6dICNSKUynxGrxMbiD4HzsP_PwxT2_n/preview",
            "correction": "https://drive.google.com/file/d/1jEJPtI3f2fNl6YySbZKdT02K9lJYfj_B/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-16.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1jEJPtI3f2fNl6YySbZKdT02K9lJYfj_B/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "em-sup",
    "niveau": "sup",
    "titre": "Électromagnétisme Sup",
    "icon": "🧲",
    "description": "Électrostatique, champ et potentiel créés par des distributions de charges, théorème de Gauss, dipôle électrostatique et magnétostatique élémentaire.",
    "chapitres": [
      {
        "id": "em-sup-ch1",
        "num": 1,
        "niveau": "sup",
        "titre": "Électrostatique - Champ & Potentiel",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Électromagnétisme Sup",
        "description": "Loi de Coulomb, symétries et invariances, théorème de Gauss sous forme intégrale et locale, équation de Poisson.",
        "cours": [
          {
            "id": "sess-em-sup-poly",
            "titre": "Polycopié de Cours Complet : Électromagnétisme Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1IXFL4x4WRXmseqj3QpjGGyigOEgUetfE/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-meca-05-particules-chargees",
            "titre": "Résumé — Mouvement de particules chargées",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/meca-05-particules-chargees.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-em-sup-electrostatique",
            "titre": "TD 1 · Électrostatique",
            "sous": "Distributions de charges sphériques, cylindriques et planes, calcul du potentiel",
            "enonce": "https://drive.google.com/file/d/1TG3Cs2c0D7E28NJVGPYudfyj-kb_Ca3u/preview",
            "correction": "https://drive.google.com/file/d/1pz0QNJhshzgEu-bmYkOb8e4867VLAPeb/preview",
            "corriges": [
              {
                "id": "corr-em-sup-electrostatique",
                "titre": "Corrigé Détaillé : Électrostatique",
                "url": "https://drive.google.com/file/d/1pz0QNJhshzgEu-bmYkOb8e4867VLAPeb/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-12.2",
            "titre": "Capacité et inductance linéiques d’un câble coaxial",
            "sous": "CCINP PSI · Exercice 12.2 (2p énoncé · 9p corrigé) · Le livre mentionne une planche en couleur. Le visuel présent dans les pages de l’exercice est conservé.",
            "enonce": "https://drive.google.com/file/d/1UeogiUOyB2cgbGqjZB22zFK-xCUUf9vl/preview",
            "correction": "https://drive.google.com/file/d/1OZDAswBofAGRh_8f8qd0ZtderfEuhyBH/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-12.2-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1OZDAswBofAGRh_8f8qd0ZtderfEuhyBH/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-7.2",
            "titre": "Franchissement d’une couche chargée par une particule",
            "sous": "Mines-Ponts · Exercice 7.2 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/154f56ugiIRC9OwFHZ11c05516D9nSmgo/preview",
            "correction": "https://drive.google.com/file/d/1xeTWoMKhee4a9nlC4L30f7OUFmzyUMHn/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-7.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1xeTWoMKhee4a9nlC4L30f7OUFmzyUMHn/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-11.2",
            "titre": "Potentiel au centre d’un carré de charges et mouvement d’une particule",
            "sous": "Mines-Ponts · Exercice 11.2 (1p énoncé · 12p corrigé)",
            "enonce": "https://drive.google.com/file/d/1xhtA3w2QfFbI-bBGs8H7LvlGojOMDArZ/preview",
            "correction": "https://drive.google.com/file/d/1uGWfditwNe6CjVTUX7S-t5tNItrxnuis/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-11.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1uGWfditwNe6CjVTUX7S-t5tNItrxnuis/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-12.1",
            "titre": "Capacité et couple électrostatique d’un condensateur à armatures inclinées",
            "sous": "Mines-Ponts · Exercice 12.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1Jm9jTSw_AldwAPKCTVL9dgOA24RX5sym/preview",
            "correction": "https://drive.google.com/file/d/1H04jO9mde9mxrJ9b5JyQr8Y6YX_0jn6i/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-12.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1H04jO9mde9mxrJ9b5JyQr8Y6YX_0jn6i/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-14.2",
            "titre": "Force d’interaction entre deux dipôles électrostatiques",
            "sous": "Mines-Ponts · Exercice 14.2 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1xMS9xnHcuzX7sEZWE1A_uyVdaYk7AKeB/preview",
            "correction": "https://drive.google.com/file/d/1akt5ByuY_lIDongfjZ4Nj_xCleCsojSU/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-14.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1akt5ByuY_lIDongfjZ4Nj_xCleCsojSU/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "em-sup-ch2",
        "num": 2,
        "niveau": "sup",
        "titre": "Magnétostatique - Champ Créé par les Courants",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Électromagnétisme Sup",
        "description": "Courant électrique, loi de Biot-Savart, théorème d'Ampère, solénoïde et bobines de Helmholtz.",
        "cours": [
          {
            "id": "sess-em-sup-magneto",
            "titre": "Polycopié de Cours : Magnétostatique",
            "sous": "Support officiel Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/1IXFL4x4WRXmseqj3QpjGGyigOEgUetfE/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-signaux-06-champ-magnetique",
            "titre": "Résumé — Champ magnétique et ses actions",
            "sous": "4 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/signaux-06-champ-magnetique.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-em-sup-magnetostatique",
            "titre": "TD 2 · Magnétostatique",
            "sous": "Loi de Biot et Savart, fil infini, spire circulaire et théorème d'Ampère",
            "enonce": "https://drive.google.com/file/d/11cfGWWTqmFLd5yoOPvsuD5RA-9kofOY9/preview",
            "correction": "https://drive.google.com/file/d/11Xi3oeCv2Ssf65eUt2tXqfm0gETYz2us/preview",
            "corriges": [
              {
                "id": "corr-em-sup-magnetostatique",
                "titre": "Corrigé Détaillé : Magnétostatique",
                "url": "https://drive.google.com/file/d/11Xi3oeCv2Ssf65eUt2tXqfm0gETYz2us/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-ccinp-7.1",
            "titre": "Champs et énergie dans une ligne coaxiale",
            "sous": "CCINP PSI · Exercice 7.1 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1TR2NIv8QdckYShY-la0Lti-3bDS_bJas/preview",
            "correction": "https://drive.google.com/file/d/1k6Ma8NCY4Ga1s_I1A3BRMwFZZfaweZmX/preview",
            "corriges": [
              {
                "id": "ex-sep-ccinp-7.1-corr",
                "titre": "Corrigé (CCINP PSI)",
                "url": "https://drive.google.com/file/d/1k6Ma8NCY4Ga1s_I1A3BRMwFZZfaweZmX/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-sup-5.2",
            "titre": "Champ magnétique et lignes de champ des bobines de Helmholtz",
            "sous": "Sup à Spé · Exercice 5.2 (2p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1c31wMI6mAXxmmA80U3R_bWbJrABK8L8L/preview",
            "correction": "https://drive.google.com/file/d/1BlrYk-YbFqBHFRXjB2p3mXyxTXF1ly0i/preview",
            "corriges": [
              {
                "id": "ex-sep-sup-5.2-corr",
                "titre": "Corrigé (Sup à Spé)",
                "url": "https://drive.google.com/file/d/1BlrYk-YbFqBHFRXjB2p3mXyxTXF1ly0i/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "chimie-sup",
    "niveau": "sup",
    "titre": "Chimie Sup : Solutions, Cinétique & Structure de la Matière",
    "icon": "🧪",
    "description": "Chimie des solutions aqueuses (acido-basique, complexation, précipitation, oxydoréduction, diagrammes potentiel-pH), cinétique formelle et mécanismes réactionnels, modèle quantique de l'atome, classification périodique, structure électronique des molécules et cristallographie.",
    "chapitres": [
      {
        "id": "chimie-sup-ch1",
        "num": 1,
        "niveau": "sup",
        "titre": "Description d'un système chimique",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Composition d'un système (solution, mélange de gaz parfaits), réaction chimique, avancement, équilibre chimique, activité et quotient de réaction.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch1",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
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
            "id": "td-chimie-sup-ch1",
            "titre": "TD · Description d'un système chimique",
            "sous": "Gaz parfaits, mélanges gazeux, avancement et état d'équilibre",
            "enonce": "https://drive.google.com/file/d/1MdKV_tn4psXr7xSU11QVaXdhCYS_agwb/preview",
            "correction": "https://drive.google.com/file/d/1i9aMWo6yoXVrg6cYVM0Wzlt7IR89aMEa/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch1",
                "titre": "Corrigé Détaillé : Description d'un système chimique",
                "url": "https://drive.google.com/file/d/1i9aMWo6yoXVrg6cYVM0Wzlt7IR89aMEa/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-sup-ch2",
        "num": 2,
        "niveau": "sup",
        "titre": "Réactions acido-basiques",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Couples acides-bases, pH d'une solution, forces d'acides et de bases, diagrammes de prédominance et de distribution, réaction prépondérante et titrages acido-basiques.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch2",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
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
          }
        ],
        "tds": [
          {
            "id": "td-chimie-sup-ch2",
            "titre": "TD · Réactions acido-basiques",
            "sous": "pH, diagrammes de prédominance/distribution et titrage de l'acide phosphorique",
            "enonce": "https://drive.google.com/file/d/1nMWgPcImscbvfqrkZWP48LrWAhILnhRH/preview",
            "correction": "https://drive.google.com/file/d/1OcCoiPanpjNVs1ADuo4LytTuTPy1A_xi/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch2",
                "titre": "Corrigé Détaillé : Réactions acido-basiques",
                "url": "https://drive.google.com/file/d/1OcCoiPanpjNVs1ADuo4LytTuTPy1A_xi/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-sup-ch3",
        "num": 3,
        "niveau": "sup",
        "titre": "Réactions de complexation",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Constantes de formation et de dissociation des complexes, diagrammes de prédominance, titrages complexométriques et complexation par les ligands polyacides.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch3",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
          }
        ],
        "fiches": [],
        "tds": [
          {
            "id": "td-chimie-sup-ch3",
            "titre": "TD · Réactions de complexation",
            "sous": "Complexes du cuivre(II) avec NH3, constantes βn et titrages complexométriques",
            "enonce": "https://drive.google.com/file/d/1i2vlFN3Kx-FZkfRW6AUcVmch-xfxNw4r/preview",
            "correction": "https://drive.google.com/file/d/1X9r1BFIgRmuj1KXql9SB1YW3FsjrOG69/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch3",
                "titre": "Corrigé Détaillé : Réactions de complexation",
                "url": "https://drive.google.com/file/d/1X9r1BFIgRmuj1KXql9SB1YW3FsjrOG69/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-sup-ch4",
        "num": 4,
        "niveau": "sup",
        "titre": "Réactions de précipitation",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Produit de solubilité, courbes de précipitation, conditions de précipitation sélective et titrages précipimétriques.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch4",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-chimie-06-dissolution-precipitation",
            "titre": "Résumé — Dissolution et précipitation",
            "sous": "4 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-06-dissolution-precipitation.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-chimie-sup-ch4",
            "titre": "TD · Réactions de précipitation",
            "sous": "Hydroxyde de chrome, produit de solubilité et courbes de précipitation",
            "enonce": "https://drive.google.com/file/d/14u32PuVETxZmkc5Tbw56kTtjfj9dz3_6/preview",
            "correction": "https://drive.google.com/file/d/1nGB91lf358iqSdS3u0bimdFc2B-Ab2G5/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch4",
                "titre": "Corrigé Détaillé : Réactions de précipitation",
                "url": "https://drive.google.com/file/d/1nGB91lf358iqSdS3u0bimdFc2B-Ab2G5/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-sup-ch5",
        "num": 5,
        "niveau": "sup",
        "titre": "Réactions d'oxydoréduction",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Nombres d'oxydation, équilibrage des demi-réactions, potentiels standards, constante d'équilibre d'une réaction redox et titrages d'oxydoréduction.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch5",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-chimie-07-oxydoreduction",
            "titre": "Résumé — Réactions d'oxydo-réduction",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-07-oxydoreduction.pdf"
          }
        ],
        "tds": [
          {
            "id": "td-chimie-sup-ch5",
            "titre": "TD · Réactions d'oxydoréduction",
            "sous": "Équilibrage redox, constantes d'équilibre et dosage de l'eau oxygénée",
            "enonce": "https://drive.google.com/file/d/1DG-K-Uj01hmBg79UfW3eVVHvLBjE0L-O/preview",
            "correction": "https://drive.google.com/file/d/1rGffDE3lQ5AkAa3d-x2GLwA2l1Y3eFSH/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch5",
                "titre": "Corrigé Détaillé : Réactions d'oxydoréduction",
                "url": "https://drive.google.com/file/d/1rGffDE3lQ5AkAa3d-x2GLwA2l1Y3eFSH/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-sup-ch6",
        "num": 6,
        "niveau": "sup",
        "titre": "Diagrammes potentiel-pH (E-pH)",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Construction des diagrammes potentiel-pH, prédominance des espèces oxydées et réduites, domaines d'immunité, de corrosion et de passivation.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch6",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
          }
        ],
        "fiches": [
          {
            "id": "resume-chimie-08-diagramme-eph",
            "titre": "Résumé — Diagrammes potentiel-pH (E-pH)",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/chimie-08-diagramme-eph.pdf"
          }
        ],
        "tds": []
      },
      {
        "id": "chimie-sup-ch7",
        "num": 7,
        "niveau": "sup",
        "titre": "Cinétique formelle des systèmes chimiques",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Vitesse de réaction, lois de vitesse intégrées, ordres de réaction, temps de demi-réaction, dégénérescence de l'ordre et activité de catalyse.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch7",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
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
            "id": "td-chimie-sup-ch7",
            "titre": "TD · Cinétique formelle des systèmes chimiques",
            "sous": "Décomposition de SO2Cl2, ordres de réaction et suivis expérimentaux",
            "enonce": "https://drive.google.com/file/d/1wNpeS0_aQDY9HyhbFg7Ld1bQ0igl7oP3/preview",
            "correction": "https://drive.google.com/file/d/1HzIYnz7y9o5qGHh7qx67MoRgaI8P-HXH/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch7",
                "titre": "Corrigé Détaillé : Cinétique formelle",
                "url": "https://drive.google.com/file/d/1HzIYnz7y9o5qGHh7qx67MoRgaI8P-HXH/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-sup-ch8",
        "num": 8,
        "niveau": "sup",
        "titre": "Mécanismes réactionnels",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Actes élémentaires, mécanismes réactionnels complexes, approximation de l'état quasi-stationnaire (AEQS) et loi de vitesse globale.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch8",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
          }
        ],
        "fiches": [],
        "tds": [
          {
            "id": "td-chimie-sup-ch8",
            "titre": "TD · Mécanismes réactionnels",
            "sous": "Reconnaissance d'un processus élémentaire et établissement d'une loi de vitesse",
            "enonce": "https://drive.google.com/file/d/1mc0xfzSFJB1EtXk6NLMxoAC_ae8He4Vr/preview",
            "correction": "https://drive.google.com/file/d/11KkADx2Um4N0JO2LkdDZXcHKkc8Il_g3/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch8",
                "titre": "Corrigé Détaillé : Mécanismes réactionnels",
                "url": "https://drive.google.com/file/d/11KkADx2Um4N0JO2LkdDZXcHKkc8Il_g3/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-sup-ch9",
        "num": 9,
        "niveau": "sup",
        "titre": "Modèle quantique de l'atome & classification périodique",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Modèle quantique de l'atome d'hydrogène, nombres quantiques, configurations électroniques, classification périodique des éléments et tendances périodiques.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch9",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
            "sous": "Support rédigé officiel par Pr. Hassan EDDAMS",
            "support": "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview"
          }
        ],
        "fiches": [],
        "tds": [
          {
            "id": "td-chimie-sup-ch9",
            "titre": "TD · Modèle quantique de l'atome & classification périodique",
            "sous": "Isotopes, masse molaire atomique, nombres quantiques et configurations électroniques",
            "enonce": "https://drive.google.com/file/d/1qJCQznEJlmzssjRgy7_SFLRLSE989WmY/preview",
            "correction": "https://drive.google.com/file/d/1QlEADFDL8m-NOeIztN9EmOIC1n_KKILp/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch9",
                "titre": "Corrigé Détaillé : Atome quantique & classification périodique",
                "url": "https://drive.google.com/file/d/1QlEADFDL8m-NOeIztN9EmOIC1n_KKILp/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-sup-ch10",
        "num": 10,
        "niveau": "sup",
        "titre": "Structure électronique des molécules & géométrie des édifices",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Structures de Lewis, règle de l'octet et duet, charges formelles, géométrie des molécules (VSEPR) et orbitales moléculaires.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch10",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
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
            "id": "td-chimie-sup-ch10",
            "titre": "TD · Structure et géométrie des édifices chimiques",
            "sous": "Structures de Lewis, règle de l'octet et synthèse des engrais azotés",
            "enonce": "https://drive.google.com/file/d/1sSJNY0XWrN11nqgH2-wi5YfDc7cCFO8L/preview",
            "correction": "https://drive.google.com/file/d/1ok3kJH2W-Z7jAQk4wh5sdJWcBRM_hsSG/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch10",
                "titre": "Corrigé Détaillé : Structure et géométrie des édifices chimiques",
                "url": "https://drive.google.com/file/d/1ok3kJH2W-Z7jAQk4wh5sdJWcBRM_hsSG/preview",
                "type": "pdf"
              }
            ]
          }
        ]
      },
      {
        "id": "chimie-sup-ch11",
        "num": 11,
        "niveau": "sup",
        "titre": "Cristallographie",
        "badge": "Sup MPSI/PCSI/TSI",
        "moduleName": "Chimie Sup",
        "description": "Structure microscopique du solide, maille conventionnelle, réseaux cubiques centrés et à faces centrées, coordinence, compacité et sites interstitiels.",
        "cours": [
          {
            "id": "sess-chimie-sup-ch11",
            "titre": "Polycopié de Cours Complet : Chimie Sup",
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
            "id": "td-chimie-sup-ch11",
            "titre": "TD · Cristallographie",
            "sous": "Niobium (CC) d'après e3a : maille, population, masse volumique et coordinence",
            "enonce": "https://drive.google.com/file/d/1NHjUEyWHET-lfYRcf-cMDuXI9bqufz77/preview",
            "correction": "https://drive.google.com/file/d/1pczBnLY4mh_2COElVFYGy_cVOJLVufV_/preview",
            "corriges": [
              {
                "id": "corr-chimie-sup-ch11",
                "titre": "Corrigé Détaillé : Cristallographie",
                "url": "https://drive.google.com/file/d/1pczBnLY4mh_2COElVFYGy_cVOJLVufV_/preview",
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
        "tds": [
          {
            "id": "td-em-spe-1",
            "titre": "TD 1 · Électrostatique & Magnétostatique (Formes Locales)",
            "sous": "Opérateurs vectoriels, théorème de Gauss local, Ampère local et symétries",
            "enonce": "https://drive.google.com/file/d/1iiUgYOpI4JXj0E1UoGcUczUAW9dYNmt_/preview",
            "correction": "https://drive.google.com/file/d/1tRuTlH-4ysHEX3fOelj5oqtgV4tOD7W8/preview",
            "corriges": [
              {
                "id": "corr-em-spe-1",
                "titre": "Corrigé Détaillé : Électrostatique et magnétostatique",
                "url": "https://drive.google.com/file/d/1tRuTlH-4ysHEX3fOelj5oqtgV4tOD7W8/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-3.1",
            "titre": "Conduction dans l’argent et vitesse de dérive des électrons",
            "sous": "Mines-Ponts · Exercice 3.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1HivtyE96VBcHScxJyr8905peCr9SkpWF/preview",
            "correction": "https://drive.google.com/file/d/1T0dSkiBq1TawAVKZerG-uSu17VVdwrCs/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-3.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1T0dSkiBq1TawAVKZerG-uSu17VVdwrCs/preview",
                "type": "pdf"
              }
            ]
          }
        ]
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
        "tds": [
          {
            "id": "td-em-spe-3",
            "titre": "TD 3 · Équations de Maxwell & Énergie Électromagnétique",
            "sous": "Formes locale et intégrale, courant de déplacement, ARQS et vecteur de Poynting",
            "enonce": "https://drive.google.com/file/d/1435rnvqcA12nfX99U_mvke-uh8_1VGL2/preview",
            "correction": "https://drive.google.com/file/d/12VDyYo_QtTnayzppbemS9H6mfdkj0dfp/preview",
            "corriges": [
              {
                "id": "corr-em-spe-3",
                "titre": "Corrigé Détaillé : Équations de Maxwell & Énergie EM",
                "url": "https://drive.google.com/file/d/12VDyYo_QtTnayzppbemS9H6mfdkj0dfp/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-2.2",
            "titre": "Effet Meissner : pénétration du champ dans un supraconducteur",
            "sous": "Mines-Ponts · Exercice 2.2 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/14tyxPSqo1pvOafrAUsSXJo-wKe0n7Nsj/preview",
            "correction": "https://drive.google.com/file/d/1FDoLRqyEHLy_1JN_xFtQoO-OXhykQk8W/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-2.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1FDoLRqyEHLy_1JN_xFtQoO-OXhykQk8W/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-3.2",
            "titre": "Induction et rotation d’un cylindre chargé dans une bobine",
            "sous": "Mines-Ponts · Exercice 3.2 (1p énoncé · 9p corrigé)",
            "enonce": "https://drive.google.com/file/d/1T907lr5d3SBVxyfNpumwEHV2bIQLRWyw/preview",
            "correction": "https://drive.google.com/file/d/1HQNrc3cbm0xI2Qmmxa4VE7OkHgO7J7Zr/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-3.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1HQNrc3cbm0xI2Qmmxa4VE7OkHgO7J7Zr/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-6.2",
            "titre": "Induction et courants de Foucault dans un cylindre conducteur",
            "sous": "Mines-Ponts · Exercice 6.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1TbAE7b9pTXK4ybdLDew1gFBXXvn2SjZ-/preview",
            "correction": "https://drive.google.com/file/d/1xKuWItVwuuqJJe6f3sy586yMlFTAIce_/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-6.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1xKuWItVwuuqJJe6f3sy586yMlFTAIce_/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-9.2",
            "titre": "Oscillations d’un cadre conducteur amorties par induction",
            "sous": "Mines-Ponts · Exercice 9.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1cdk9ximoEzCR-aU2GCJbAx_Z4vpUT_3n/preview",
            "correction": "https://drive.google.com/file/d/1qA-AZFzujII-1EM9KiDc9IsrRZYzSPOm/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-9.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1qA-AZFzujII-1EM9KiDc9IsrRZYzSPOm/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-10.1",
            "titre": "Lévitation d’une bobine par induction mutuelle",
            "sous": "Mines-Ponts · Exercice 10.1 (1p énoncé · 8p corrigé)",
            "enonce": "https://drive.google.com/file/d/1vULQ-NorNRPEy4zOigSZbYp-uCDvcoTZ/preview",
            "correction": "https://drive.google.com/file/d/1ofVS89dTP3fqbdH3ShGHDI2YkFSDXqZu/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-10.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1ofVS89dTP3fqbdH3ShGHDI2YkFSDXqZu/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-17.2",
            "titre": "Onde électromagnétique transverse magnétique dans un guide cylindrique",
            "sous": "Mines-Ponts · Exercice 17.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1hV4KKdiPaMRFtDbTFL4N_HPDbtqTA0r5/preview",
            "correction": "https://drive.google.com/file/d/1yHfOQfPL72XcK7SLMgqQmwAQi95RnK3y/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-17.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1yHfOQfPL72XcK7SLMgqQmwAQi95RnK3y/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-18.1",
            "titre": "Champ rayonné par une antenne dipolaire au-dessus du sol",
            "sous": "Mines-Ponts · Exercice 18.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1d_nCGGw-3VtFoXIifpmaWzl18GsfPP-H/preview",
            "correction": "https://drive.google.com/file/d/1Slyw1OqI4DSzLkDdCTWQ6PZsCRBEJVD7/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-18.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1Slyw1OqI4DSzLkDdCTWQ6PZsCRBEJVD7/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-20.2",
            "titre": "Réponse d’une antenne à deux sphères à une onde polarisée circulairement",
            "sous": "Mines-Ponts · Exercice 20.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1ublxlKlIxlDKA6f4MmaxknX5otgmZnSs/preview",
            "correction": "https://drive.google.com/file/d/1dUf3T7oYFE7-w3L9dy-7L9U39AfvE0LA/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-20.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1dUf3T7oYFE7-w3L9dy-7L9U39AfvE0LA/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-21.1",
            "titre": "Moteur asynchrone : spire dans un champ magnétique tournant",
            "sous": "Mines-Ponts · Exercice 21.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1rXndbrbj9l3mFKYdqpznKdnf_wRjdcgJ/preview",
            "correction": "https://drive.google.com/file/d/1138XpcqW8UswpaCmiA8o3mZw31Go-eT8/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-21.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1138XpcqW8UswpaCmiA8o3mZw31Go-eT8/preview",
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
        "fiches": [
          {
            "id": "resume-ondes-04-mecanique-quantique",
            "titre": "Résumé — Introduction à la mécanique quantique",
            "sous": "6 pages · Fiche de révision ciblée · prepasciences.com",
            "url": "/resumes/ondes-04-mecanique-quantique.pdf"
          }
        ],
        "tds": [
          {
            "id": "ex-sep-mines-4.1",
            "titre": "État fondamental de l’oscillateur harmonique quantique",
            "sous": "Mines-Ponts · Exercice 4.1 (1p énoncé · 5p corrigé)",
            "enonce": "https://drive.google.com/file/d/1u6H8DNKDVhhwpJWXmG_XjLbSyxnpFQ4H/preview",
            "correction": "https://drive.google.com/file/d/1RPUjV8VGeL9VaXMRK-icuF1PtAY-0inh/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-4.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1RPUjV8VGeL9VaXMRK-icuF1PtAY-0inh/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-12.2",
            "titre": "Atome d’hydrogène : rayonnement classique et modèle de Bohr",
            "sous": "Mines-Ponts · Exercice 12.2 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1cQVjEZmoL5DkE08eh6EQdGaHbIKAt426/preview",
            "correction": "https://drive.google.com/file/d/17Y_wiQkokTvBZfXxBbYyRUOjbj-Zdrsl/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-12.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/17Y_wiQkokTvBZfXxBbYyRUOjbj-Zdrsl/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-14.1",
            "titre": "États liés dans un puits de potentiel semi-infini",
            "sous": "Mines-Ponts · Exercice 14.1 (1p énoncé · 7p corrigé)",
            "enonce": "https://drive.google.com/file/d/1CGDhfQlfH9KRxYPKSwgCylFdOjVmbGhV/preview",
            "correction": "https://drive.google.com/file/d/1D37cXSQNq3qnsxVWn5ljZyJsekAk7yvi/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-14.1-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1D37cXSQNq3qnsxVWn5ljZyJsekAk7yvi/preview",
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
        "tds": [
          {
            "id": "td-thermo-stat-3",
            "titre": "TD 3 · Thermodynamique Statistique (Boltzmann & Fonction de Partition)",
            "sous": "Facteur de Boltzmann, niveaux dégénérés, énergie moyenne et atmosphère adiabatique",
            "enonce": "https://drive.google.com/file/d/18nLKd7IepU7HsOp3pakBLT4DvOgEPDgx/preview",
            "correction": "https://drive.google.com/file/d/1AEVTQP_Y8roElKZixBgXxAyARx0HSi8x/preview",
            "corriges": [
              {
                "id": "corr-thermo-stat-3",
                "titre": "Corrigé Détaillé : Thermodynamique statistique",
                "url": "https://drive.google.com/file/d/1AEVTQP_Y8roElKZixBgXxAyARx0HSi8x/preview",
                "type": "pdf"
              }
            ]
          },
          {
            "id": "ex-sep-mines-23.2",
            "titre": "Énergie interne et capacité thermique d’un système à deux niveaux",
            "sous": "Mines-Ponts · Exercice 23.2 (1p énoncé · 6p corrigé)",
            "enonce": "https://drive.google.com/file/d/1-_FPyDuGSyP2OiRvg3e1s-yyexMzJT0q/preview",
            "correction": "https://drive.google.com/file/d/1HDg8Ol3SI_QBeRQZ3iApE503NLPzXd8F/preview",
            "corriges": [
              {
                "id": "ex-sep-mines-23.2-corr",
                "titre": "Corrigé (Mines-Ponts)",
                "url": "https://drive.google.com/file/d/1HDg8Ol3SI_QBeRQZ3iApE503NLPzXd8F/preview",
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
