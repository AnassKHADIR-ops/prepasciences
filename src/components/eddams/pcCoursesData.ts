import { CourseExercise, ModuleCoursBlock } from "@/types/courses";
import { EXERCICES_SEPARES_DATA } from "@/data/exercicesSeparesData";
export type { ChapitreItem, ModuleCoursBlock } from "@/types/courses";

// =========================================================================
// 1. PÔLE 1ère ANNÉE : SUP (MPSI / PCSI / TSI)
// =========================================================================
const PC_COURSES_DATA_SUP_BASE: ModuleCoursBlock[] = [
  // ── 1.1 ÉLECTRONIQUE & ÉLECTROCINÉTIQUE (SUP) ──
  {
    id: "elec-sup",
    niveau: "sup",
    titre: "Électronique & Électrocinétique",
    icon: "⚡",
    description: "Circuits dans l'ARQS, ponts diviseurs, régimes transitoires (RC, RL, RLC), régime sinusoïdal forcé, filtrage linéaire et amplificateur opérationnel (AOP).",
    chapitres: [
      {
        id: "elec-sup-ch1",
        num: 1,
        niveau: "sup",
        titre: "Circuits électriques dans l'ARQS",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Électronique Sup",
        description: "Lois des nœuds, lois des mailles, potentiels de nœuds, dipôles et bilans de puissance.",
        cours: [
          {
            id: "sess-elec-sup-poly",
            titre: "Polycopié de Cours Complet : Électronique Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview",
          },
          {
            id: "sess-elec-sup-resume",
            titre: "Cours Résumé Général : Formulaire CPGE",
            sous: "Mémento transversal pour les concours",
            support: "https://drive.google.com/file/d/1SSGNCrI8dKFy0Pfk6FY3bEgfqtW_1sv_/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-elec-arqs",
            titre: "TD 1 · Circuits dans l'ARQS",
            sous: "Lois fondamentales, calculs de résistances équivalentes et bilans",
            enonce: "https://drive.google.com/file/d/1YgEMY3tNsiAYBgbM2lJPeNQly4o6x9HQ/preview",
            correction: "https://drive.google.com/file/d/1vGrKZbQlsuKEhQtInHAr3IGFlwmKVzxo/preview",
            corriges: [
              {
                id: "corr-elec-arqs",
                titre: "Corrigé Détaillé : Circuits dans l'ARQS",
                url: "https://drive.google.com/file/d/1vGrKZbQlsuKEhQtInHAr3IGFlwmKVzxo/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "elec-sup-ch2",
        num: 2,
        niveau: "sup",
        titre: "Ponts diviseurs & Théorèmes généraux en électrocinétique",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Électronique Sup",
        description: "Diviseurs de tension et de courant, théorèmes de Thévenin, Norton, Millman et superposition.",
        cours: [
          {
            id: "sess-elec-sup-poly-2",
            titre: "Polycopié de Cours Complet : Électronique Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-elec-ponts",
            titre: "TD 2 · Ponts Diviseurs & Théorèmes Généraux",
            sous: "Théorème de Thévenin, Norton, Millman et méthode des ponts",
            enonce: "https://drive.google.com/file/d/1kT1VzsQLUjxQg3U7g-6QcaI6irVQV3yF/preview",
            correction: "https://drive.google.com/file/d/1RBcpHXZnTiN-2b1Dn5B4RKn-nWNgkhYB/preview",
            corriges: [
              {
                id: "corr-elec-ponts",
                titre: "Corrigé Détaillé : Ponts diviseurs & Théorèmes",
                url: "https://drive.google.com/file/d/1RBcpHXZnTiN-2b1Dn5B4RKn-nWNgkhYB/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "elec-sup-ch3",
        num: 3,
        niveau: "sup",
        titre: "Régime transitoire (RC, RL, RLC)",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Électronique Sup",
        description: "Équations différentielles du 1er et 2nd ordre, réponse à un échelon, temps caractéristique et facteur de qualité Q.",
        cours: [
          {
            id: "sess-elec-transitoires",
            titre: "Polycopié de Cours : Régimes Transitoires",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-elec-transitoires",
            titre: "TD 3 · Régimes Transitoires (RC, RL, RLC)",
            sous: "Échelons de tension, réponses oscillatoires, amorties et critiques",
            enonce: "https://drive.google.com/file/d/1lpIaqbEFiDPtyHpcEoirYoDI5fRQebi4/preview",
            correction: "https://drive.google.com/file/d/1hOrVG5tS9nEhFc-yYb7PUsw431p5NRE3/preview",
            corriges: [
              {
                id: "corr-elec-transitoires",
                titre: "Corrigé Détaillé : Régimes transitoires",
                url: "https://drive.google.com/file/d/1hOrVG5tS9nEhFc-yYb7PUsw431p5NRE3/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "elec-sup-ch4",
        num: 4,
        niveau: "sup",
        titre: "Circuits linéaires en régime sinusoïdal forcé (RSF)",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Électronique Sup",
        description: "Impédances et admittances complexes, résonance en intensité et en charge, bande passante.",
        cours: [
          {
            id: "sess-elec-rsf",
            titre: "Polycopié de Cours : Régime Sinusoïdal Forcé",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-elec-rsf",
            titre: "TD 4 · Régime Sinusoïdal Forcé",
            sous: "Calculs d'admittances complexes, résonances et déphasages",
            enonce: "https://drive.google.com/file/d/1K8BoWMrZ79GNRCShN3jyKKl8SnKeVznM/preview",
            correction: "https://drive.google.com/file/d/1lvvMNHHaZZgKnw3F40L3AckV8tC4tIBf/preview",
            corriges: [
              {
                id: "corr-elec-rsf",
                titre: "Corrigé Détaillé : Régime sinusoïdal forcé",
                url: "https://drive.google.com/file/d/1lvvMNHHaZZgKnw3F40L3AckV8tC4tIBf/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "elec-sup-ch5",
        num: 5,
        niveau: "sup",
        titre: "Filtrage linéaire",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Électronique Sup",
        description: "Fonctions de transfert harmoniques, diagrammes de Bode (gain et phase), filtres passifs du 1er et 2nd ordre.",
        cours: [
          {
            id: "sess-elec-filtrage",
            titre: "Polycopié de Cours : Filtrage Linéaire",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-elec-filtrage",
            titre: "TD 5 · Filtrage Linéaire",
            sous: "Filtres passe-bas, passe-haut, passe-bande et diagrammes de Bode",
            enonce: "https://drive.google.com/file/d/1jq7t-KOboiScunpVHI0El2hJ7eOP2UkU/preview",
            correction: "https://drive.google.com/file/d/15Zskn9DpCPZeCSNaw0Kma7WYgYW__WDX/preview",
            corriges: [
              {
                id: "corr-elec-filtrage",
                titre: "Corrigé Détaillé : Filtrage linéaire",
                url: "https://drive.google.com/file/d/15Zskn9DpCPZeCSNaw0Kma7WYgYW__WDX/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "elec-sup-ch6",
        num: 6,
        niveau: "sup",
        titre: "Amplificateur opérationnel (AOP / ALI)",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Électronique Sup",
        description: "Modèle de l'AOP idéal, fonctionnement en régime linéaire et non linéaire (comparateur), montages amplificateurs fondamentaux.",
        cours: [
          {
            id: "sess-elec-aop",
            titre: "Polycopié de Cours : Amplificateur Opérationnel",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-elec-aop",
            titre: "TD 6 · Amplificateur Opérationnel",
            sous: "Montages à contre-réaction négative, filtres actifs et stabilité",
            enonce: "https://drive.google.com/file/d/1wHXVaFMlHegIKIapiPKgURosIC3ByQSL/preview",
            correction: "https://drive.google.com/file/d/1CVVo1LSjLHGko9KHieWebWYc_kwrk3N2/preview",
            corriges: [
              {
                id: "corr-elec-aop",
                titre: "Corrigé Détaillé : Amplificateur opérationnel",
                url: "https://drive.google.com/file/d/1CVVo1LSjLHGko9KHieWebWYc_kwrk3N2/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 1.2 THERMODYNAMIQUE (SUP) ──
  {
    id: "thermo-sup",
    niveau: "sup",
    titre: "Thermodynamique Sup",
    icon: "🔥",
    description: "Systèmes à l'équilibre, statique des fluides, 1er et 2nd principes, cycles thermiques, machines motrices et changement d'état d'un corps pur.",
    chapitres: [
      {
        id: "thermo-sup-ch1",
        num: 1,
        niveau: "sup",
        titre: "Système thermodynamique à l'équilibre",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Thermodynamique Sup",
        description: "Grandeurs macroscopiques, équation d'état des gaz parfaits, équilibre thermique et mécanique.",
        cours: [
          {
            id: "sess-thermo-poly",
            titre: "Polycopié de Cours Complet : Thermodynamique Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-thermo-equilibre",
            titre: "TD 1 · Système Thermodynamique à l'Équilibre",
            sous: "Variables d'état, gaz parfait et mélanges",
            enonce: "https://drive.google.com/file/d/1aoAZI2cnGwfBJIdpsargPkQCGIsecQZa/preview",
            correction: "https://drive.google.com/file/d/1yw7NqWzOYMy6ZSgqtbfqEtB1mpdRnhrV/preview",
            corriges: [
              {
                id: "corr-thermo-equilibre",
                titre: "Corrigé Détaillé : Système thermodynamique",
                url: "https://drive.google.com/file/d/1yw7NqWzOYMy6ZSgqtbfqEtB1mpdRnhrV/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "thermo-sup-ch2",
        num: 2,
        niveau: "sup",
        titre: "Statique des fluides",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Thermodynamique Sup",
        description: "Loi fondamentale de la statique des fluides, poussée d'Archimède, atmosphère isotherme et polytropique.",
        cours: [
          {
            id: "sess-thermo-statique",
            titre: "Polycopié de Cours : Statique des Fluides",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-thermo-statique",
            titre: "TD 2 · Statique des Fluides",
            sous: "Loi fondamentale de l'hydrostatique et calculs de résultantes",
            enonce: "https://drive.google.com/file/d/1BUkON08kWAJaRdukyfHtdrHhMk4SUQqF/preview",
            correction: "https://drive.google.com/file/d/1fBgnt12V5d9QKF8NGYyiAuESObl8bxGf/preview",
            corriges: [
              {
                id: "corr-thermo-statique",
                titre: "Corrigé Détaillé : Statique des fluides",
                url: "https://drive.google.com/file/d/1fBgnt12V5d9QKF8NGYyiAuESObl8bxGf/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "thermo-sup-ch3",
        num: 3,
        niveau: "sup",
        titre: "Premier principe de la thermodynamique",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Thermodynamique Sup",
        description: "Énergie interne U, enthalpie H, travail des forces de pression, transferts thermiques et bilans d'énergie.",
        cours: [
          {
            id: "sess-thermo-1er",
            titre: "Polycopié de Cours : Premier Principe",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-thermo-1er",
            titre: "TD 3 · Premier Principe de la Thermodynamique",
            sous: "Transformations thermodynamiques, loi de Laplace et bilans",
            enonce: "https://drive.google.com/file/d/1ihIKAYDiwJP4W9QRURuMS51gZ5MONPai/preview",
            correction: "https://drive.google.com/file/d/1WnuZIPir8vY1qSqUxu-lGOwgFiyiyG-K/preview",
            corriges: [
              {
                id: "corr-thermo-1er",
                titre: "Corrigé Détaillé : Premier principe",
                url: "https://drive.google.com/file/d/1WnuZIPir8vY1qSqUxu-lGOwgFiyiyG-K/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "thermo-sup-ch4",
        num: 4,
        niveau: "sup",
        titre: "Second principe de la thermodynamique",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Thermodynamique Sup",
        description: "Entropie S, création d'entropie, échange d'entropie, irréversibilité et équilibre thermodynamique.",
        cours: [
          {
            id: "sess-thermo-2nd",
            titre: "Polycopié de Cours : Second Principe",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-thermo-2nd",
            titre: "TD 4 · Second Principe de la Thermodynamique",
            sous: "Calculs d'entropie échangée et d'entropie créée sur des cycles",
            enonce: "https://drive.google.com/file/d/1D9VknbaqFGargiwADMIE4SYSxFZNWb9A/preview",
            correction: "https://drive.google.com/file/d/1yw8dSR75s5oLywTES8x2UGoL5Y5nbknf/preview",
            corriges: [
              {
                id: "corr-thermo-2nd",
                titre: "Corrigé Détaillé : Second principe",
                url: "https://drive.google.com/file/d/1yw8dSR75s5oLywTES8x2UGoL5Y5nbknf/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "thermo-sup-ch5",
        num: 5,
        niveau: "sup",
        titre: "Machines thermiques",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Thermodynamique Sup",
        description: "Cycles dithermes et polythermes, théorème de Carnot, rendement moteur, efficacité frigorifique et pompe à chaleur.",
        cours: [
          {
            id: "sess-thermo-machines",
            titre: "Polycopié de Cours : Machines Thermiques",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-thermo-machines",
            titre: "TD 5 · Machines Thermiques",
            sous: "Moteurs thermiques, réfrigérateurs, pompes à chaleur et cycle de Stirling",
            enonce: "https://drive.google.com/file/d/1ChZ7fE7g3UBmB55j1b90403z0n9q4tbC/preview",
            correction: "https://drive.google.com/file/d/1bMQkVKU0NBaWDIQ7UEm7YtlNNICTRTR3/preview",
            corriges: [
              {
                id: "corr-thermo-machines",
                titre: "Corrigé Détaillé : Machines thermiques",
                url: "https://drive.google.com/file/d/1bMQkVKU0NBaWDIQ7UEm7YtlNNICTRTR3/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "thermo-sup-ch6",
        num: 6,
        niveau: "sup",
        titre: "Changement de phase d'un corps pur",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Thermodynamique Sup",
        description: "Équilibres liquide-vapeur, solide-liquide, diagrammes (P,T) et (P,v), formule de Clapeyron et enthalpie de transition.",
        cours: [
          {
            id: "sess-thermo-phase",
            titre: "Polycopié de Cours : Changement de Phase",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-thermo-phase",
            titre: "TD 6 · Changement de Phase d'un Corps Pur",
            sous: "Ébullition, vaporisation, théorème des moments et calculs d'entropie",
            enonce: "https://drive.google.com/file/d/1u_AueUWwL9IYF6C4y6W8oJCY04f1J-A9/preview",
            correction: "https://drive.google.com/file/d/1RMS9jOhHf3xw4bTYu8Z5dnhwD1ZFEHs4/preview",
            corriges: [
              {
                id: "corr-thermo-phase",
                titre: "Corrigé Détaillé : Changement de phase",
                url: "https://drive.google.com/file/d/1RMS9jOhHf3xw4bTYu8Z5dnhwD1ZFEHs4/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 1.3 MÉCANIQUE DU POINT MATÉRIEL (SUP) ──
  {
    id: "meca-sup",
    niveau: "sup",
    titre: "Mécanique du Point Matériel",
    icon: "🎯",
    description: "Cinématique en coordonnées cartésiennes, cylindriques et sphériques, dynamique newtonienne, théorèmes énergétiques, oscillateurs harmoniques, moment cinétique et forces centrales.",
    chapitres: [
      {
        id: "meca-sup-ch1",
        num: 1,
        niveau: "sup",
        titre: "Cinématique du point matériel",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Mécanique Sup",
        description: "Vecteur position, vitesse, accélération, repères cartésien, polaire, cylindrique et repère de Frenet.",
        cours: [
          {
            id: "sess-meca-poly",
            titre: "Polycopié de Cours Complet : Mécanique Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-meca-cinematique",
            titre: "TD 1 · Cinématique du Point Matériel",
            sous: "Trajectoires, coordonnées polaires et base de Frenet",
            enonce: "https://drive.google.com/file/d/1miwTY0S3G-A0Q_O7--kbVc3iJwiWeXA9/preview",
            correction: "https://drive.google.com/file/d/1VcNEfQZNDb5jrV2Q_K6fXkEBK9Uo8uNO/preview",
            corriges: [
              {
                id: "corr-meca-cinematique",
                titre: "Corrigé Détaillé : Cinématique du point matériel",
                url: "https://drive.google.com/file/d/1VcNEfQZNDb5jrV2Q_K6fXkEBK9Uo8uNO/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "meca-sup-ch2",
        num: 2,
        niveau: "sup",
        titre: "Dynamique du point matériel & Lois de Newton",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Mécanique Sup",
        description: "Principe fondamental de la dynamique (PFD), frottements solides (Coulomb) et fluides, pendule simple.",
        cours: [
          {
            id: "sess-meca-dynamique",
            titre: "Polycopié de Cours : Dynamique du Point",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-meca-dynamique",
            titre: "TD 2 · Dynamique du Point Matériel",
            sous: "Lois de Newton, frottement fluide et équations du mouvement",
            enonce: "https://drive.google.com/file/d/1Wl4NxyDH4tntqG4OEJnxYniPdk42QZWE/preview",
            correction: "https://drive.google.com/file/d/1aoiyPkvZyCnv5543yKKJ_EDNAob9apvo/preview",
            corriges: [
              {
                id: "corr-meca-dynamique",
                titre: "Corrigé Détaillé : Dynamique du point matériel",
                url: "https://drive.google.com/file/d/1aoiyPkvZyCnv5543yKKJ_EDNAob9apvo/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "meca-sup-ch3",
        num: 3,
        niveau: "sup",
        titre: "Aspect énergétique de la dynamique du point matériel",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Mécanique Sup",
        description: "Énergie cinétique, travail d'une force, forces conservatives et énergie potentielle, conservation de l'énergie mécanique.",
        cours: [
          {
            id: "sess-meca-energie",
            titre: "Polycopié de Cours : Théorèmes Énergétiques",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-meca-energie",
            titre: "TD 3 · Aspect Énergétique de la Dynamique",
            sous: "Calculs de travaux, intégrales premières de l'énergie et petits mouvements",
            enonce: "https://drive.google.com/file/d/1SvhBN53D6Yw_1mZkax1b5HjbTM9JU-eW/preview",
            correction: "https://drive.google.com/file/d/1wvDJSD6tYuBbWBNwlr8VCXdjESQqV7Ki/preview",
            corriges: [
              {
                id: "corr-meca-energie",
                titre: "Corrigé Détaillé : Aspect énergétique de la dynamique",
                url: "https://drive.google.com/file/d/1wvDJSD6tYuBbWBNwlr8VCXdjESQqV7Ki/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "meca-sup-ch4",
        num: 4,
        niveau: "sup",
        titre: "Oscillateurs harmoniques",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Mécanique Sup",
        description: "Oscillateur harmonique libre, amorti par frottement fluide, résonance en régime sinusoïdal forcé, portrait de phase et bilans d'énergie.",
        cours: [
          {
            id: "sess-meca-osc-poly",
            titre: "Polycopié de Cours Complet : Mécanique Sup (Oscillateurs)",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview",
          },
          {
            id: "sess-meca-osc-ressort",
            titre: "Séance 1 : Mise en équation des oscillateurs & ressorts",
            sous: "Ressort horizontal, vertical, plan incliné et conditions initiales (E-Learning Physique)",
            video: "https://www.youtube.com/watch?v=t-6ZjOihEiY",
            support: "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview",
          },
          {
            id: "sess-meca-osc-equadiff",
            titre: "Séance 2 : Résolution mathématique de l'oscillateur harmonique",
            sous: "Équation caractéristique, pulsation propre, amplitude et phase (E-Learning Physique)",
            video: "https://www.youtube.com/watch?v=xJq9VrOg26A",
            support: "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-meca-osc",
            titre: "TD 4 · Oscillateurs Harmoniques & Petits Mouvements",
            sous: "Oscillateur harmonique à 1 degré de liberté, pendules, résonance et amortissement",
            enonce: "https://drive.google.com/file/d/1n0TOYoEPGAt7ZKkTDKpwOqLCFPqKfSNl/preview",
            correction: "https://drive.google.com/file/d/1AioTufxcRLmW_S0KXnXmgAiVrxHBPaoG/preview",
            corriges: [
              {
                id: "corr-meca-osc",
                titre: "Corrigé Complet : Oscillateur harmonique (Exercices 1 à 6)",
                url: "https://drive.google.com/file/d/1AioTufxcRLmW_S0KXnXmgAiVrxHBPaoG/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "meca-sup-ch5",
        num: 5,
        niveau: "sup",
        titre: "Théorème du moment cinétique",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Mécanique Sup",
        description: "Moment d'une force par rapport à un point et à un axe, théorème du moment cinétique pour un point matériel.",
        cours: [
          {
            id: "sess-meca-moment",
            titre: "Polycopié de Cours : Moment Cinétique",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-meca-moment",
            titre: "TD 5 · Théorème du Moment Cinétique",
            sous: "Mouvements plans, pendules et applications du TMC",
            enonce: "https://drive.google.com/file/d/1MVQCyp0UlSreMRPQzKTybTdqmUVT27eJ/preview",
            correction: "https://drive.google.com/file/d/1RhLpGKLS5Wjt3oY4owmvKhZ_fHb3g4sD/preview",
            corriges: [
              {
                id: "corr-meca-moment",
                titre: "Corrigé Détaillé : Théorème du moment cinétique",
                url: "https://drive.google.com/file/d/1RhLpGKLS5Wjt3oY4owmvKhZ_fHb3g4sD/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "meca-sup-ch6",
        num: 6,
        niveau: "sup",
        titre: "Mouvement dans un champ de forces centrales",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Mécanique Sup",
        description: "Conservation du moment cinétique, constante des aires, potentiel effectif, mouvement newtonien et lois de Kepler.",
        cours: [
          {
            id: "sess-meca-centrales",
            titre: "Polycopié de Cours : Forces Centrales Conservatrices",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-meca-centrales",
            titre: "TD 6 · Mouvement dans un Champ de Forces Centrales",
            sous: "Loi de gravitation, satellites et orbites de transfert de Hohmann",
            enonce: "https://drive.google.com/file/d/1GHeEEAhtnciJ_i3yAg3_npTJntXCJz6n/preview",
            correction: "https://drive.google.com/file/d/1T3m4mojqPN5z0Af3yMAZXoiuZ6SjtCDP/preview",
            corriges: [
              {
                id: "corr-meca-centrales",
                titre: "Corrigé Détaillé : Forces centrales",
                url: "https://drive.google.com/file/d/1T3m4mojqPN5z0Af3yMAZXoiuZ6SjtCDP/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "meca-sup-ch7",
        num: 7,
        niveau: "sup",
        titre: "Changement de référentiel & Forces d'inertie",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Mécanique Sup",
        description: "Lois de composition des vitesses et accélérations, accélération d'entraînement et de Coriolis, PFD en référentiel non galiléen.",
        cours: [
          {
            id: "sess-meca-ref",
            titre: "Polycopié de Cours : Référentiels Non Galiléens",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-meca-ref",
            titre: "TD 7 · Changement de Référentiel",
            sous: "Forces d'inertie en translation et rotation, équilibre relatif",
            enonce: "https://drive.google.com/file/d/1TzDfO9vchPimQJ6HdCWA3083ZtexlEDK/preview",
            correction: "https://drive.google.com/file/d/1AbTyHyVyCeqYSyTSTqioKPpMjl6v2qPN/preview",
            corriges: [
              {
                id: "corr-meca-ref",
                titre: "Corrigé Détaillé : Changement de référentiel",
                url: "https://drive.google.com/file/d/1AbTyHyVyCeqYSyTSTqioKPpMjl6v2qPN/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 1.4 OPTIQUE GÉOMÉTRIQUE (SUP) ──
  {
    id: "optique-sup",
    niveau: "sup",
    titre: "Optique Géométrique",
    icon: "🔬",
    description: "Lois de Snell-Descartes, réflexion totale, miroirs plans, approximation de Gauss, lentilles minces convergentes et divergentes, instruments d'optique.",
    chapitres: [
      {
        id: "optique-sup-ch1",
        num: 1,
        niveau: "sup",
        titre: "Les lois de l'optique géométrique & Réfraction",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Optique Sup",
        description: "Indice de réfraction, principe de Fermat, lois de Snell-Descartes et phénomène de réflexion totale.",
        cours: [
          {
            id: "sess-optique-poly",
            titre: "Polycopié de Cours Complet : Optique Géométrique",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1yq-mfP2tWqRHvk4TG7iAYu90kVuQyNXO/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-optique-lois",
            titre: "TD 1 · Lois de l'Optique Géométrique",
            sous: "Réfraction, réflexion totale, prisme et fibres à saut d'indice",
            enonce: "https://drive.google.com/file/d/1l5ch_Mcg7VD8Ns_SSnyLwWj6Rz4ym9J_/preview",
            correction: "https://drive.google.com/file/d/1Bnwt0PmdbjagxB6exVKCTJQeGnJ2_R88/preview",
            corriges: [
              {
                id: "corr-optique-lois",
                titre: "Corrigé Complet : Lois de l'optique géométrique",
                url: "https://drive.google.com/file/d/1Bnwt0PmdbjagxB6exVKCTJQeGnJ2_R88/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "optique-sup-ch2",
        num: 2,
        niveau: "sup",
        titre: "Formation des images & Instruments d'optique",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Optique Sup",
        description: "Conditions de Gauss, stigmatisme, formules de conjugaison de Descartes et Newton, loupe, microscope et lunette astronomique.",
        cours: [
          {
            id: "sess-optique-instruments",
            titre: "Polycopié de Cours : Lentilles & Instruments",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1yq-mfP2tWqRHvk4TG7iAYu90kVuQyNXO/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-optique-instruments",
            titre: "TD 2 · Images & Instruments d'Optique",
            sous: "Associations de lentilles minces, lunette afocale et pouvoir séparateur",
            enonce: "https://drive.google.com/file/d/1b55wsdFEeaBx_YbBJHZDIo9dmUQqv1m0/preview",
            correction: "https://drive.google.com/file/d/1KbCHBTpobGqhWw2yeQ5e9h7PePbNR0q2/preview",
            corriges: [
              {
                id: "corr-optique-instruments",
                titre: "Corrigé Complet : Formation des images & Instruments d'optique",
                url: "https://drive.google.com/file/d/1KbCHBTpobGqhWw2yeQ5e9h7PePbNR0q2/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 1.5 ÉLECTROMAGNÉTISME SUP (SUP) ──
  {
    id: "em-sup",
    niveau: "sup",
    titre: "Électromagnétisme Sup",
    icon: "🧲",
    description: "Électrostatique, champ et potentiel créés par des distributions de charges, théorème de Gauss, dipôle électrostatique et magnétostatique élémentaire.",
    chapitres: [
      {
        id: "em-sup-ch1",
        num: 1,
        niveau: "sup",
        titre: "Électrostatique - Champ & Potentiel",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Électromagnétisme Sup",
        description: "Loi de Coulomb, symétries et invariances, théorème de Gauss sous forme intégrale et locale, équation de Poisson.",
        cours: [
          {
            id: "sess-em-sup-poly",
            titre: "Polycopié de Cours Complet : Électromagnétisme Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1IXFL4x4WRXmseqj3QpjGGyigOEgUetfE/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-em-sup-electrostatique",
            titre: "TD 1 · Électrostatique",
            sous: "Distributions de charges sphériques, cylindriques et planes, calcul du potentiel",
            enonce: "https://drive.google.com/file/d/1TG3Cs2c0D7E28NJVGPYudfyj-kb_Ca3u/preview",
            correction: "https://drive.google.com/file/d/1pz0QNJhshzgEu-bmYkOb8e4867VLAPeb/preview",
            corriges: [
              {
                id: "corr-em-sup-electrostatique",
                titre: "Corrigé Détaillé : Électrostatique",
                url: "https://drive.google.com/file/d/1pz0QNJhshzgEu-bmYkOb8e4867VLAPeb/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "em-sup-ch2",
        num: 2,
        niveau: "sup",
        titre: "Magnétostatique - Champ Créé par les Courants",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Électromagnétisme Sup",
        description: "Courant électrique, loi de Biot-Savart, théorème d'Ampère, solénoïde et bobines de Helmholtz.",
        cours: [
          {
            id: "sess-em-sup-magneto",
            titre: "Polycopié de Cours : Magnétostatique",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1IXFL4x4WRXmseqj3QpjGGyigOEgUetfE/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-em-sup-magnetostatique",
            titre: "TD 2 · Magnétostatique",
            sous: "Loi de Biot et Savart, fil infini, spire circulaire et théorème d'Ampère",
            enonce: "https://drive.google.com/file/d/11cfGWWTqmFLd5yoOPvsuD5RA-9kofOY9/preview",
            correction: "https://drive.google.com/file/d/11Xi3oeCv2Ssf65eUt2tXqfm0gETYz2us/preview",
            corriges: [
              {
                id: "corr-em-sup-magnetostatique",
                titre: "Corrigé Détaillé : Magnétostatique",
                url: "https://drive.google.com/file/d/11Xi3oeCv2Ssf65eUt2tXqfm0gETYz2us/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 1.7 CHIMIE SUP : SOLUTIONS AQUEUSES, CINÉTIQUE, STRUCTURE & CRISTALLOGRAPHIE ──
  // Polycopié officiel « Chimie — Première année (TSI · MPSI · PCSI) » de Pr. Hassan EDDAMS
  // (140 p.) et ses 10 TDs énoncé+corrigé, déposés dans le Drive « Chimie sup ».
  {
    id: "chimie-sup",
    niveau: "sup",
    titre: "Chimie Sup : Solutions, Cinétique & Structure de la Matière",
    icon: "🧪",
    description: "Chimie des solutions aqueuses (acido-basique, complexation, précipitation, oxydoréduction, diagrammes potentiel-pH), cinétique formelle et mécanismes réactionnels, modèle quantique de l'atome, classification périodique, structure électronique des molécules et cristallographie.",
    chapitres: [
      {
        id: "chimie-sup-ch1",
        num: 1,
        niveau: "sup",
        titre: "Description d'un système chimique",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Composition d'un système (solution, mélange de gaz parfaits), réaction chimique, avancement, équilibre chimique, activité et quotient de réaction.",
        cours: [
          {
            id: "sess-chimie-sup-ch1",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch1",
            titre: "TD · Description d'un système chimique",
            sous: "Gaz parfaits, mélanges gazeux, avancement et état d'équilibre",
            enonce: "https://drive.google.com/file/d/1MdKV_tn4psXr7xSU11QVaXdhCYS_agwb/preview",
            correction: "https://drive.google.com/file/d/1i9aMWo6yoXVrg6cYVM0Wzlt7IR89aMEa/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch1",
                titre: "Corrigé Détaillé : Description d'un système chimique",
                url: "https://drive.google.com/file/d/1i9aMWo6yoXVrg6cYVM0Wzlt7IR89aMEa/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-sup-ch2",
        num: 2,
        niveau: "sup",
        titre: "Réactions acido-basiques",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Couples acides-bases, pH d'une solution, forces d'acides et de bases, diagrammes de prédominance et de distribution, réaction prépondérante et titrages acido-basiques.",
        cours: [
          {
            id: "sess-chimie-sup-ch2",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch2",
            titre: "TD · Réactions acido-basiques",
            sous: "pH, diagrammes de prédominance/distribution et titrage de l'acide phosphorique",
            enonce: "https://drive.google.com/file/d/1nMWgPcImscbvfqrkZWP48LrWAhILnhRH/preview",
            correction: "https://drive.google.com/file/d/1OcCoiPanpjNVs1ADuo4LytTuTPy1A_xi/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch2",
                titre: "Corrigé Détaillé : Réactions acido-basiques",
                url: "https://drive.google.com/file/d/1OcCoiPanpjNVs1ADuo4LytTuTPy1A_xi/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-sup-ch3",
        num: 3,
        niveau: "sup",
        titre: "Réactions de complexation",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Constantes de formation et de dissociation des complexes, diagrammes de prédominance, titrages complexométriques et complexation par les ligands polyacides.",
        cours: [
          {
            id: "sess-chimie-sup-ch3",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch3",
            titre: "TD · Réactions de complexation",
            sous: "Complexes du cuivre(II) avec NH3, constantes βn et titrages complexométriques",
            enonce: "https://drive.google.com/file/d/1i2vlFN3Kx-FZkfRW6AUcVmch-xfxNw4r/preview",
            correction: "https://drive.google.com/file/d/1X9r1BFIgRmuj1KXql9SB1YW3FsjrOG69/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch3",
                titre: "Corrigé Détaillé : Réactions de complexation",
                url: "https://drive.google.com/file/d/1X9r1BFIgRmuj1KXql9SB1YW3FsjrOG69/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-sup-ch4",
        num: 4,
        niveau: "sup",
        titre: "Réactions de précipitation",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Produit de solubilité, courbes de précipitation, conditions de précipitation sélective et titrages précipimétriques.",
        cours: [
          {
            id: "sess-chimie-sup-ch4",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch4",
            titre: "TD · Réactions de précipitation",
            sous: "Hydroxyde de chrome, produit de solubilité et courbes de précipitation",
            enonce: "https://drive.google.com/file/d/14u32PuVETxZmkc5Tbw56kTtjfj9dz3_6/preview",
            correction: "https://drive.google.com/file/d/1nGB91lf358iqSdS3u0bimdFc2B-Ab2G5/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch4",
                titre: "Corrigé Détaillé : Réactions de précipitation",
                url: "https://drive.google.com/file/d/1nGB91lf358iqSdS3u0bimdFc2B-Ab2G5/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-sup-ch5",
        num: 5,
        niveau: "sup",
        titre: "Réactions d'oxydoréduction",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Nombres d'oxydation, équilibrage des demi-réactions, potentiels standards, constante d'équilibre d'une réaction redox et titrages d'oxydoréduction.",
        cours: [
          {
            id: "sess-chimie-sup-ch5",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch5",
            titre: "TD · Réactions d'oxydoréduction",
            sous: "Équilibrage redox, constantes d'équilibre et dosage de l'eau oxygénée",
            enonce: "https://drive.google.com/file/d/1DG-K-Uj01hmBg79UfW3eVVHvLBjE0L-O/preview",
            correction: "https://drive.google.com/file/d/1rGffDE3lQ5AkAa3d-x2GLwA2l1Y3eFSH/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch5",
                titre: "Corrigé Détaillé : Réactions d'oxydoréduction",
                url: "https://drive.google.com/file/d/1rGffDE3lQ5AkAa3d-x2GLwA2l1Y3eFSH/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-sup-ch6",
        num: 6,
        niveau: "sup",
        titre: "Diagrammes potentiel-pH (E-pH)",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Construction des diagrammes potentiel-pH, prédominance des espèces oxydées et réduites, domaines d'immunité, de corrosion et de passivation.",
        cours: [
          {
            id: "sess-chimie-sup-ch6",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [],
      },
      {
        id: "chimie-sup-ch7",
        num: 7,
        niveau: "sup",
        titre: "Cinétique formelle des systèmes chimiques",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Vitesse de réaction, lois de vitesse intégrées, ordres de réaction, temps de demi-réaction, dégénérescence de l'ordre et activité de catalyse.",
        cours: [
          {
            id: "sess-chimie-sup-ch7",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch7",
            titre: "TD · Cinétique formelle des systèmes chimiques",
            sous: "Décomposition de SO2Cl2, ordres de réaction et suivis expérimentaux",
            enonce: "https://drive.google.com/file/d/1wNpeS0_aQDY9HyhbFg7Ld1bQ0igl7oP3/preview",
            correction: "https://drive.google.com/file/d/1HzIYnz7y9o5qGHh7qx67MoRgaI8P-HXH/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch7",
                titre: "Corrigé Détaillé : Cinétique formelle",
                url: "https://drive.google.com/file/d/1HzIYnz7y9o5qGHh7qx67MoRgaI8P-HXH/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-sup-ch8",
        num: 8,
        niveau: "sup",
        titre: "Mécanismes réactionnels",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Actes élémentaires, mécanismes réactionnels complexes, approximation de l'état quasi-stationnaire (AEQS) et loi de vitesse globale.",
        cours: [
          {
            id: "sess-chimie-sup-ch8",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch8",
            titre: "TD · Mécanismes réactionnels",
            sous: "Reconnaissance d'un processus élémentaire et établissement d'une loi de vitesse",
            enonce: "https://drive.google.com/file/d/1mc0xfzSFJB1EtXk6NLMxoAC_ae8He4Vr/preview",
            correction: "https://drive.google.com/file/d/11KkADx2Um4N0JO2LkdDZXcHKkc8Il_g3/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch8",
                titre: "Corrigé Détaillé : Mécanismes réactionnels",
                url: "https://drive.google.com/file/d/11KkADx2Um4N0JO2LkdDZXcHKkc8Il_g3/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-sup-ch9",
        num: 9,
        niveau: "sup",
        titre: "Modèle quantique de l'atome & classification périodique",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Modèle quantique de l'atome d'hydrogène, nombres quantiques, configurations électroniques, classification périodique des éléments et tendances périodiques.",
        cours: [
          {
            id: "sess-chimie-sup-ch9",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch9",
            titre: "TD · Modèle quantique de l'atome & classification périodique",
            sous: "Isotopes, masse molaire atomique, nombres quantiques et configurations électroniques",
            enonce: "https://drive.google.com/file/d/1qJCQznEJlmzssjRgy7_SFLRLSE989WmY/preview",
            correction: "https://drive.google.com/file/d/1QlEADFDL8m-NOeIztN9EmOIC1n_KKILp/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch9",
                titre: "Corrigé Détaillé : Atome quantique & classification périodique",
                url: "https://drive.google.com/file/d/1QlEADFDL8m-NOeIztN9EmOIC1n_KKILp/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-sup-ch10",
        num: 10,
        niveau: "sup",
        titre: "Structure électronique des molécules & géométrie des édifices",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Structures de Lewis, règle de l'octet et duet, charges formelles, géométrie des molécules (VSEPR) et orbitales moléculaires.",
        cours: [
          {
            id: "sess-chimie-sup-ch10",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch10",
            titre: "TD · Structure et géométrie des édifices chimiques",
            sous: "Structures de Lewis, règle de l'octet et synthèse des engrais azotés",
            enonce: "https://drive.google.com/file/d/1sSJNY0XWrN11nqgH2-wi5YfDc7cCFO8L/preview",
            correction: "https://drive.google.com/file/d/1ok3kJH2W-Z7jAQk4wh5sdJWcBRM_hsSG/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch10",
                titre: "Corrigé Détaillé : Structure et géométrie des édifices chimiques",
                url: "https://drive.google.com/file/d/1ok3kJH2W-Z7jAQk4wh5sdJWcBRM_hsSG/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-sup-ch11",
        num: 11,
        niveau: "sup",
        titre: "Cristallographie",
        badge: "Sup MPSI/PCSI/TSI",
        moduleName: "Chimie Sup",
        description: "Structure microscopique du solide, maille conventionnelle, réseaux cubiques centrés et à faces centrées, coordinence, compacité et sites interstitiels.",
        cours: [
          {
            id: "sess-chimie-sup-ch11",
            titre: "Polycopié de Cours Complet : Chimie Sup",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-sup-ch11",
            titre: "TD · Cristallographie",
            sous: "Niobium (CC) d'après e3a : maille, population, masse volumique et coordinence",
            enonce: "https://drive.google.com/file/d/1NHjUEyWHET-lfYRcf-cMDuXI9bqufz77/preview",
            correction: "https://drive.google.com/file/d/1pczBnLY4mh_2COElVFYGy_cVOJLVufV_/preview",
            corriges: [
              {
                id: "corr-chimie-sup-ch11",
                titre: "Corrigé Détaillé : Cristallographie",
                url: "https://drive.google.com/file/d/1pczBnLY4mh_2COElVFYGy_cVOJLVufV_/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },
];

// =========================================================================
// 2. PÔLE 2ème ANNÉE : SPÉ (MP / PSI / TSI)
// =========================================================================
const PC_COURSES_DATA_SPE_BASE: ModuleCoursBlock[] = [
  // ── 2.1 ÉLECTRONIQUE SPÉ (MP) ──
  {
    id: "elec-spe",
    niveau: "spe",
    titre: "Électronique Spé & Traitement Numérique",
    icon: "⚡",
    description: "Analyse spectrale avancée, filtrage analogique des signaux périodiques, électronique numérique CAN/CNA et modulation d'amplitude.",
    chapitres: [
      {
        id: "elec-spe-ch1",
        num: 1,
        niveau: "spe",
        titre: "Analyse Spectrale & Filtrage Linéaire Harmonique",
        badge: "Spé MP / PSI / TSI",
        moduleName: "Électronique Spé",
        description: "Décomposition de Fourier, spectre d'un signal non sinusoïdal, effet d'un filtre et distorsion.",
        cours: [
          {
            id: "sess-elec-spe-1",
            titre: "Séance 1 : Analyse spectrale",
            sous: "Replay vidéo : Décomposition en séries de Fourier & Spectre d'un signal périodique",
            video: "https://youtu.be/hY2cU-RNsSc",
            support: "https://drive.google.com/file/d/1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo/preview",
          },
          {
            id: "sess-elec-spe-2",
            titre: "Séance 2 : Effet d'un filtre sur un signal non sinusoïdal",
            sous: "Replay vidéo : Filtrage harmonique, gain en dB et distorsion",
            video: "https://youtu.be/eMNgqbLxWEw",
            support: "https://drive.google.com/file/d/1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-elec-spe-1",
            titre: "TD 1 · Analyse de Fourier & Filtrage des Signaux Périodiques",
            sous: "Spectres de signaux périodiques, filtrage idéal et non-linéarités",
            enonce: "https://drive.google.com/file/d/1X3fbP3JDxbrGqC6H3nXW2kzCf7afSOWE/preview",
            correction: "https://drive.google.com/file/d/12DbYXLfRjDkd2716lPTgrjWx7RQmPEUn/preview",
            corriges: [
              {
                id: "corr-elec-spe-1",
                titre: "Corrigé Détaillé : Analyse de Fourier & Filtrage",
                url: "https://drive.google.com/file/d/12DbYXLfRjDkd2716lPTgrjWx7RQmPEUn/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "elec-spe-ch2",
        num: 2,
        niveau: "spe",
        titre: "Électronique Numérique, CAN/CNA & Modulation",
        badge: "Spé MP / PSI / TSI",
        moduleName: "Électronique Spé",
        description: "Échantillonnage, théorème de Shannon, quantification, systèmes asservis linéaires, oscillateurs auto-entretenus, modulation et démodulation d'amplitude (AM).",
        cours: [
          {
            id: "sess-elec-spe-3",
            titre: "Séance 3 : Électronique numérique (CAN / CNA)",
            sous: "Replay vidéo : Échantillonnage, Shannon et convertisseurs",
            video: "https://youtu.be/0bXfitifdIQ",
            support: "https://drive.google.com/file/d/1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo/preview",
          },
          {
            id: "sess-elec-spe-4",
            titre: "Séance 4 : Modulation et démodulation d'amplitude",
            sous: "Replay vidéo : Spectre d'un signal modulé et détection d'enveloppe",
            video: "https://youtu.be/gNlMZUam4Qk",
            support: "https://drive.google.com/file/d/1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-elec-spe-2",
            titre: "TD 2 · Électronique Numérique (CAN / CNA & Shannon)",
            sous: "Quantification, critère de Shannon, repliement spectral et filtres anti-repliement",
            enonce: "https://drive.google.com/file/d/1RxE1Mdrl-N7-RwwlJoUzW6YyrTX-n6KO/preview",
            correction: "https://drive.google.com/file/d/1gmTIVX6zdAUJ-Qf10kz6TrOJqJ1uYBQo/preview",
            corriges: [
              {
                id: "corr-elec-spe-2",
                titre: "Corrigé Détaillé : Électronique numérique",
                url: "https://drive.google.com/file/d/1gmTIVX6zdAUJ-Qf10kz6TrOJqJ1uYBQo/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-elec-spe-3",
            titre: "TD 3 · Systèmes Asservis Linéaires",
            sous: "Chaîne directe et retour, stabilité, précision et régulation linéaire",
            enonce: "https://drive.google.com/file/d/1xlJkHnNYa6O60-TcUqbuwrtaJDDcqO3J/preview",
            correction: "https://drive.google.com/file/d/1FPpgUDtZhDzk0mue4BCgOOMBjUFM_niU/preview",
            corriges: [
              {
                id: "corr-elec-spe-3",
                titre: "Corrigé Détaillé : Systèmes asservis linéaires",
                url: "https://drive.google.com/file/d/1FPpgUDtZhDzk0mue4BCgOOMBjUFM_niU/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-elec-spe-4",
            titre: "TD 4 · Oscillateurs Auto-Entretenus (PSI / TSI)",
            sous: "Oscillateurs de relaxation, multivibrateurs astables et pont de Wien",
            enonce: "https://drive.google.com/file/d/1Ayy3FVWh-X2NtoRF1I1rOVirINETX_-S/preview",
            correction: "https://drive.google.com/file/d/1IPipTkKwH81SapRrNOcmPGVUJyheqBS5/preview",
            corriges: [
              {
                id: "corr-elec-spe-4",
                titre: "Corrigé Détaillé : Oscillateurs auto-entretenus",
                url: "https://drive.google.com/file/d/1IPipTkKwH81SapRrNOcmPGVUJyheqBS5/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-elec-spe-5",
            titre: "TD 5 · Modulation & Démodulation",
            sous: "Modulation d'amplitude (AM), spectre modulé et détection synchrone/enveloppe",
            enonce: "https://drive.google.com/file/d/1mHnkLZYCZkQUFM_jQZi31kiAySY5LStv/preview",
            correction: "https://drive.google.com/file/d/1yiW_V2ykHOXe4HbgQkx630AbOFIhNfEQ/preview",
            corriges: [
              {
                id: "corr-elec-spe-5",
                titre: "Corrigé Détaillé : Modulation et démodulation",
                url: "https://drive.google.com/file/d/1yiW_V2ykHOXe4HbgQkx630AbOFIhNfEQ/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 2.2 ÉLECTROMAGNÉTISME & ÉQUATIONS DE MAXWELL (SPÉ) ──
  {
    id: "em-spe",
    niveau: "spe",
    titre: "Électromagnétisme & Équations de Maxwell",
    icon: "🧲",
    description: "Opérateurs différentiels (grad, div, rot, laplacien), conservation de la charge, loi d'Ohm locale, équations de Maxwell, vecteur de Poynting et induction.",
    chapitres: [
      {
        id: "em-spe-ch1",
        num: 1,
        niveau: "spe",
        titre: "Opérateurs Vectoriels, Loi d'Ohm & Conservation de la Charge",
        badge: "Cœur Spé MP",
        moduleName: "Électromagnétisme Spé",
        description: "Gradient, divergence, rotationnel, courant de déplacement, conservation de la charge et conduction locale.",
        cours: [
          {
            id: "sess-em-spe-op",
            titre: "Séance 1 : Opérateurs vectoriels",
            sous: "Replay vidéo : Analyse vectorielle appliquée à l'électromagnétisme",
            video: "https://youtu.be/dmTOvubS8YI",
            support: "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview",
          },
          {
            id: "sess-em-spe-charge",
            titre: "Séance 2 : Conservation de la charge",
            sous: "Replay vidéo : Équation de continuité locale et intégrale",
            video: "https://youtu.be/leS6MU_6Ryw",
            support: "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview",
          },
          {
            id: "sess-em-spe-ohm",
            titre: "Séance 3 : Loi d'Ohm locale et intégrale",
            sous: "Replay vidéo : Modèle de Drude, conductivité et résistance",
            video: "https://youtu.be/pLLrpWyzTDU",
            support: "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-em-spe-1",
            titre: "TD 1 · Électrostatique & Magnétostatique (Formes Locales)",
            sous: "Opérateurs vectoriels, théorème de Gauss local, Ampère local et symétries",
            enonce: "https://drive.google.com/file/d/1iiUgYOpI4JXj0E1UoGcUczUAW9dYNmt_/preview",
            correction: "https://drive.google.com/file/d/1tRuTlH-4ysHEX3fOelj5oqtgV4tOD7W8/preview",
            corriges: [
              {
                id: "corr-em-spe-1",
                titre: "Corrigé Détaillé : Électrostatique et magnétostatique",
                url: "https://drive.google.com/file/d/1tRuTlH-4ysHEX3fOelj5oqtgV4tOD7W8/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "em-spe-ch2",
        num: 2,
        niveau: "spe",
        titre: "Équations de Maxwell & Énergie Électromagnétique",
        badge: "Cœur Spé MP",
        moduleName: "Électromagnétisme Spé",
        description: "Maxwell-Gauss, Maxwell-Thomson, Maxwell-Faraday, Maxwell-Ampère, vecteur de Poynting et bilans énergétiques.",
        cours: [
          {
            id: "sess-em-spe-maxwell",
            titre: "Polycopié de Cours : Équations de Maxwell",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-em-spe-3",
            titre: "TD 3 · Équations de Maxwell & Énergie Électromagnétique",
            sous: "Formes locale et intégrale, courant de déplacement, ARQS et vecteur de Poynting",
            enonce: "https://drive.google.com/file/d/1435rnvqcA12nfX99U_mvke-uh8_1VGL2/preview",
            correction: "https://drive.google.com/file/d/12VDyYo_QtTnayzppbemS9H6mfdkj0dfp/preview",
            corriges: [
              {
                id: "corr-em-spe-3",
                titre: "Corrigé Détaillé : Équations de Maxwell & Énergie EM",
                url: "https://drive.google.com/file/d/12VDyYo_QtTnayzppbemS9H6mfdkj0dfp/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 2.3 OPTIQUE ONDULATOIRE (SPÉ) ──
  {
    id: "optique-spe",
    niveau: "spe",
    titre: "Optique Ondulatoire (Spé MP / PSI / TSI)",
    icon: "🌈",
    description: "Modèle scalaire des ondes lumineuses, cohérence spatiale et temporelle, interférences à deux ondes, division du front d'onde et interféromètre de Michelson.",
    chapitres: [
      {
        id: "optique-spe-ch1",
        num: 1,
        niveau: "spe",
        titre: "Interférences Lumineuses & Interféromètre de Michelson",
        badge: "Spé MP / PSI / TSI",
        moduleName: "Optique Ondulatoire Spé",
        description: "Formule de Fresnel, contraste, franges d'égale inclinaison et d'égale épaisseur au Michelson.",
        cours: [
          {
            id: "sess-optique-spe-poly",
            titre: "Polycopié de Cours Complet : Optique Ondulatoire Spé",
            sous: "Support officiel rédigé par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1hLTf4KE6Zu9efEdtEA1yKyl9GLjy_QQ2/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-optique-spe-1",
            titre: "TD 1 · Modèle Scalaire des Ondes Lumineuses",
            sous: "Trains d'ondes, cohérence temporelle, formule de Fresnel et surfaces d'onde",
            enonce: "https://drive.google.com/file/d/13R_OJc3uhfuXUXpoz8hLNRySSOFlo8qm/preview",
            correction: "https://drive.google.com/file/d/1YzMcvU_UVPocGDd9O6qnbkfJio5EjmQD/preview",
            corriges: [
              {
                id: "corr-optique-spe-1",
                titre: "Corrigé Détaillé : Modèle scalaire des ondes lumineuses",
                url: "https://drive.google.com/file/d/1YzMcvU_UVPocGDd9O6qnbkfJio5EjmQD/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-optique-spe-2",
            titre: "TD 2 · Interférences par Division du Front d'Onde",
            sous: "Trous d'Young, interféromètre de Rayleigh, miroir de Lloyd et réseaux",
            enonce: "https://drive.google.com/file/d/1PI08PpRtHxGFI4ygmeRbhybegaOyrZfQ/preview",
            correction: "https://drive.google.com/file/d/1Y96OT6sjGSe1a0m7rqQsESjPuaYWyncB/preview",
            corriges: [
              {
                id: "corr-optique-spe-2",
                titre: "Corrigé Détaillé : Division du front d'onde",
                url: "https://drive.google.com/file/d/1Y96OT6sjGSe1a0m7rqQsESjPuaYWyncB/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-optique-spe-3",
            titre: "TD 3 · Interférences par Division d'Amplitude (Michelson)",
            sous: "Interféromètre de Michelson en lame d'air et coin d'air, doublet et cohérence",
            enonce: "https://drive.google.com/file/d/1423H5DZPYjlHfimdEE2VAepdqRLCh9gk/preview",
            correction: "https://drive.google.com/file/d/14fxOFgqXDEBVJtF2VsKDgGbrEjZJBn1s/preview",
            corriges: [
              {
                id: "corr-optique-spe-3",
                titre: "Corrigé Détaillé : Division d'amplitude & Michelson",
                url: "https://drive.google.com/file/d/14fxOFgqXDEBVJtF2VsKDgGbrEjZJBn1s/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 2.4 THERMODYNAMIQUE SPÉ & TRANSFERTS THERMIQUES (SPÉ) ──
  {
    id: "thermo-spe",
    niveau: "spe",
    titre: "Thermodynamique Spé & Transferts Thermiques",
    icon: "♨️",
    description: "Conduction thermique, loi de Fourier, équation de diffusion de la chaleur, bilans en régime stationnaire et instationnaire, rayonnement thermique.",
    chapitres: [
      {
        id: "thermo-spe-ch1",
        num: 1,
        niveau: "spe",
        titre: "Diffusion Thermique & Conduction de la Chaleur",
        badge: "Spé MP / PSI / TSI",
        moduleName: "Thermodynamique Spé",
        description: "Vecteur densité de courant thermique, loi de Fourier, équation de la chaleur en géométries cartésienne et cylindrique.",
        cours: [
          {
            id: "sess-thermo-spe-poly",
            titre: "Polycopié de Cours Complet : Thermodynamique Spé",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1GwosJTWJojXQ4g5AE8fWs6t-CdHyqVVn/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-thermo-spe-1",
            titre: "TD 1 · Principes Thermodynamiques, Diagrammes d'État & Machines Thermiques",
            sous: "Bilans en écoulement stationnaire, diagramme des frigoristes et cycles industriels",
            enonce: "https://drive.google.com/file/d/13G7inu-uDZwwBTvYrkpzLrqnVU173UCR/preview",
            correction: "https://drive.google.com/file/d/1t3qq8plWVLOixuUzJw9Sxo8k7H4otni1/preview",
            corriges: [
              {
                id: "corr-thermo-spe-1",
                titre: "Corrigé Détaillé : Principes, Diagrammes & Machines Thermiques",
                url: "https://drive.google.com/file/d/1t3qq8plWVLOixuUzJw9Sxo8k7H4otni1/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-thermo-spe-2",
            titre: "TD 2 · Transferts Thermiques & Conduction",
            sous: "Loi de Fourier, équation de la chaleur, résistances thermiques et loi de Newton",
            enonce: "https://drive.google.com/file/d/18GXKQ8PPD-85wbn5-ERqQ3Y8L3JznJso/preview",
            correction: "https://drive.google.com/file/d/1nFKl3paaPfa0QzIaXqz1iaaGCTkhbYHK/preview",
            corriges: [
              {
                id: "corr-thermo-spe-2",
                titre: "Corrigé Détaillé : Transferts thermiques",
                url: "https://drive.google.com/file/d/1nFKl3paaPfa0QzIaXqz1iaaGCTkhbYHK/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 2.5 PHYSIQUE DES ONDES (SPÉ) ──
  {
    id: "ondes-spe",
    niveau: "spe",
    titre: "Physique des Ondes (Spé MP / PSI / TSI)",
    icon: "🌊",
    description: "Équation de d'Alembert, ondes sonores dans les fluides, impédance acoustique, dispersion, absorption et réflexion/transmission sous incidence normale.",
    chapitres: [
      {
        id: "ondes-spe-ch1",
        num: 1,
        niveau: "spe",
        titre: "Propagation des Ondes Mécaniques & Sonores",
        badge: "Spé MP / PSI / TSI",
        moduleName: "Physique des Ondes Spé",
        description: "Vitesse du son, ondes planes progressives harmoniques (OPPH), ondes stationnaires et coefficients de réflexion.",
        cours: [
          {
            id: "sess-ondes-spe-poly",
            titre: "Polycopié de Cours Complet : Physique des Ondes Spé",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1YPJGKYVI6Np_lWabFGxQkLLkVtBzJX0F/preview",
          },
        ],
        fiches: [],
        tds: [],
      },
    ],
  },

  // ── 2.6 PHYSIQUE QUANTIQUE (SPÉ) ──
  {
    id: "quantique-spe",
    niveau: "spe",
    titre: "Physique Quantique (Spé MP / PC)",
    icon: "⚛️",
    description: "Dualité onde-corpuscule, relations de de Broglie et Planck-Einstein, paquet d'ondes, fonction d'onde, équation de Schrödinger à 1D, puits de potentiel et effet tunnel.",
    chapitres: [
      {
        id: "quantique-spe-ch1",
        num: 1,
        niveau: "spe",
        titre: "Dualité Onde-Corpuscule & Équation de Schrödinger",
        badge: "Spé MP / PC",
        moduleName: "Physique Quantique Spé",
        description: "Inégalités d'Heisenberg, probabilité de présence, états stationnaires et quantification de l'énergie.",
        cours: [
          {
            id: "sess-quantique-spe-poly",
            titre: "Polycopié de Cours Complet : Physique Quantique Spé",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1Nxj6Huyzj6XSuSfxgwIybwXpyEQEIzfp/preview",
          },
        ],
        fiches: [],
        tds: [],
      },
    ],
  },

  // ── 2.7 MÉCANIQUE DES FLUIDES SPÉ (NAVİER-STOKES & BILANS) ──
  {
    id: "fluides-spe",
    niveau: "spe",
    titre: "Mécanique des Fluides Spé & Dynamique (Navier-Stokes)",
    icon: "🌊",
    description: "Écoulements parfaits et visqueux newtoniens, équations de Navier-Stokes, écoulements de Poiseuille et Couette, analyse dimensionnelle, bilans de quantité de mouvement et pertes de charge (Cœur PSI / PC).",
    chapitres: [
      {
        id: "fluides-spe-ch1",
        num: 1,
        niveau: "spe",
        titre: "Dynamique des Fluides Incompressibles & Navier-Stokes",
        badge: "Cœur PSI / PC",
        moduleName: "Mécanique des Fluides Spé",
        description: "Dérivée particulaire, viscosité dynamique, équation de Navier-Stokes, écoulements unidirectionnels de Poiseuille et bilans de forces.",
        cours: [
          {
            id: "sess-fluides-spe-poly",
            titre: "Polycopié de Cours : Mécanique des Fluides Spé (PSI / PC)",
            sous: "Support officiel de référence CPGE · Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1j2U0ey-yZjOWKXkqT2e0JdqRZQEOZ5sk/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-fluides-spe-poiseuille",
            titre: "TD · Écoulements Visqueux & Équation de Navier-Stokes",
            sous: "Écoulement plan de Poiseuille, profil parabolique et débit volumique",
            enonce: "https://drive.google.com/file/d/1j2U0ey-yZjOWKXkqT2e0JdqRZQEOZ5sk/preview",
          },
        ],
      },
    ],
  },

  // ── 2.8 INDUCTION, CONVERSION ÉLECTROMÉCANIQUE & ONDES EM (SPÉ) ──
  {
    id: "em-induction-comp",
    niveau: "spe",
    titre: "Induction, Conversion Électromécanique & Ondes EM",
    icon: "🔌",
    description: "Phénomènes d'induction électromagnétique (Faraday, rails de Laplace, freinage magnétique, moteurs), matériaux ferromagnétiques, hystérésis et propagation d'ondes électromagnétiques sur lignes.",
    chapitres: [
      {
        id: "em-induction-ch1",
        num: 1,
        niveau: "spe",
        titre: "Induction & Conversion Électromécanique",
        badge: "Spé MP / PSI / PC / TSI",
        moduleName: "Induction & Conversion",
        description: "Loi de Faraday, inductance mutuelle, rails de Laplace, courants de Foucault, freinage magnétique et couplage électromécanique.",
        cours: [
          {
            id: "sess-em-ind-poly",
            titre: "Polycopié de Cours : Électromagnétisme & Induction Spé",
            sous: "Support officiel Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-em-spe-2",
            titre: "TD 2 · Induction Électromagnétique",
            sous: "Force de Laplace, loi de Faraday, mutuelle inductance et conversion électromécanique",
            enonce: "https://drive.google.com/file/d/1g1du9wUwpXjAJ1P4t10abry4E0uyFTjg/preview",
            correction: "https://drive.google.com/file/d/16LSx940KVGLnkm4-FRbxggTnX6v_vcwb/preview",
            corriges: [
              {
                id: "corr-em-spe-2",
                titre: "Corrigé Détaillé : Induction électromagnétique",
                url: "https://drive.google.com/file/d/16LSx940KVGLnkm4-FRbxggTnX6v_vcwb/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "em-materiaux-ch2",
        num: 2,
        niveau: "spe",
        titre: "Matériaux Magnétiques & Hystérésis",
        badge: "Spé PSI / TSI / MP",
        moduleName: "Induction & Conversion",
        description: "Ferromagnétisme, cycles d'hystérésis, circuits magnétiques, transformateurs et transitions magnétiques.",
        cours: [],
        fiches: [],
        tds: [],
      },
      {
        id: "em-ondes-lignes-ch3",
        num: 3,
        niveau: "spe",
        titre: "Ondes Électromagnétiques & Lignes de Transmission",
        badge: "Spé MP / PSI / PC",
        moduleName: "Induction & Conversion",
        description: "Propagation d'ondes électromagnétiques dans le vide, les conducteurs, les plasmas (milieux dispersifs), rayonnement dipolaire et lignes bifilaires.",
        cours: [
          {
            id: "sess-em-ondes-poly",
            titre: "Polycopié de Cours : Électromagnétisme & Ondes EM Spé",
            sous: "Support officiel rédigé par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-em-spe-4",
            titre: "TD 4 · Ondes Électromagnétiques dans le Vide",
            sous: "Équation de d'Alembert, OPPH, polarisation et vecteur de Poynting",
            enonce: "https://drive.google.com/file/d/1E8iwLxpFjSRat-pGvjAncr79qiiLQPUH/preview",
            correction: "https://drive.google.com/file/d/1_gjlOxmb6an7ubfbYMSzd3J7xCpikP2n/preview",
            corriges: [
              {
                id: "corr-em-spe-4",
                titre: "Corrigé Détaillé : Ondes EM dans le vide",
                url: "https://drive.google.com/file/d/1_gjlOxmb6an7ubfbYMSzd3J7xCpikP2n/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-em-spe-5",
            titre: "TD 5 · Ondes Électromagnétiques dans les Conducteurs",
            sous: "Effet de peau, équation de diffusion, réflexion sur conducteur parfait et cavités",
            enonce: "https://drive.google.com/file/d/16Tmmm2jU6G66mz20-X_SRsQYM-A1Jeia/preview",
            correction: "https://drive.google.com/file/d/1tK_JdoFOF-UiKhC0MbYzLpFoTva39MLD/preview",
            corriges: [
              {
                id: "corr-em-spe-5",
                titre: "Corrigé Détaillé : Ondes EM dans les conducteurs",
                url: "https://drive.google.com/file/d/1tK_JdoFOF-UiKhC0MbYzLpFoTva39MLD/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-em-spe-6",
            titre: "TD 6 · Ondes Électromagnétiques dans les Milieux Dispersifs (Plasmas)",
            sous: "Conductivité complexe, pulsation plasma, relation de dispersion et bilan énergétique",
            enonce: "https://drive.google.com/file/d/1Opr3J_yOjhByJt06QnOPG2dz6UC6esnf/preview",
            correction: "https://drive.google.com/file/d/1tQbWD-gD0EymDX_iLkFiaBMegiwzgzw9/preview",
            corriges: [
              {
                id: "corr-em-spe-6",
                titre: "Corrigé Détaillé : Milieux dispersifs & Plasmas",
                url: "https://drive.google.com/file/d/1tQbWD-gD0EymDX_iLkFiaBMegiwzgzw9/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-em-spe-7",
            titre: "TD 7 · Rayonnement Dipolaire Électrique",
            sous: "Approximation dipolaire, zone de rayonnement, antennes et puissance rayonnée",
            enonce: "https://drive.google.com/file/d/1XYXK_CzVOL0puBO8UKSInLyRcAFOswTd/preview",
            correction: "https://drive.google.com/file/d/1lnoubPIpngwoz28E4gzTn42omOAhMqRh/preview",
            corriges: [
              {
                id: "corr-em-spe-7",
                titre: "Corrigé Détaillé : Rayonnement dipolaire électrique",
                url: "https://drive.google.com/file/d/1lnoubPIpngwoz28E4gzTn42omOAhMqRh/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 2.9 MÉCANIQUE DU SOLIDE & ASTROPHYSIQUE (SPÉ) ──
  {
    id: "meca-solide-comp",
    niveau: "spe",
    titre: "Mécanique du Solide & Astrophysique",
    icon: "🪐",
    description: "Dynamique du solide en rotation, moments d'inertie, lois de Coulomb (glissement/non-glissement), volants d'inertie et gravitation astrophysique.",
    chapitres: [
      {
        id: "meca-solide-ch1",
        num: 1,
        niveau: "spe",
        titre: "Mécanique du Solide Indéformable & Frottement",
        badge: "Spé MP / PSI / PC / TSI",
        moduleName: "Mécanique du Solide",
        description: "Cinématique du solide, centre de masse, moment cinétique axial, moments d'inertie, lois de Coulomb et théorèmes énergétiques.",
        cours: [
          {
            id: "sess-meca-solide-poly",
            titre: "Polycopié de Cours Complet : Mécanique des Solides Spé",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS (PSI / MP / TSI)",
            support: "https://drive.google.com/file/d/10gkllOXDtV2m6U0o37LbpNhAhQgEuu1f/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-meca-solide-1",
            titre: "TD · Mécanique du Solide Indéformable",
            sous: "Cinématique, lois de Coulomb, moments d'inertie, TRC, TMC et bilans énergétiques",
            enonce: "https://drive.google.com/file/d/1trASlbyq8yI8Ak5Vnt_EGfWZpwOc3lW0/preview",
            correction: "https://drive.google.com/file/d/13KqBNBunrZ_e8VB6pxFHtNbkWiKAqqtR/preview",
            corriges: [
              {
                id: "corr-meca-solide-1",
                titre: "Corrigé Détaillé : Mécanique du solide",
                url: "https://drive.google.com/file/d/13KqBNBunrZ_e8VB6pxFHtNbkWiKAqqtR/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "astro-ch1",
        num: 2,
        niveau: "spe",
        titre: "Astrophysique & Gravitation Avancée",
        badge: "Approfondissement Concours",
        moduleName: "Mécanique du Solide",
        description: "Énergie gravitationnelle des astres, stabilité des étoiles à neutrons et mécanique céleste.",
        cours: [],
        fiches: [],
        tds: [],
      },
    ],
  },

  // ── 2.10 PHYSIQUE STATISTIQUE & DIFFUSION (SPÉ) ──
  {
    id: "thermo-stat-comp",
    niveau: "spe",
    titre: "Physique Statistique & Diffusion",
    icon: "📊",
    description: "Facteur de Boltzmann, systèmes à deux niveaux, capacité thermique des solides, entropie statistique et diffusion de particules.",
    chapitres: [
      {
        id: "thermo-stat-ch1",
        num: 1,
        niveau: "spe",
        titre: "Physique Statistique & Facteur de Boltzmann",
        badge: "Spé MP / PC",
        moduleName: "Physique Statistique",
        description: "Distribution de Boltzmann, énergie interne moyenne, capacité thermique d'un système à deux niveaux et loi de Fick.",
        cours: [
          {
            id: "sess-thermo-stat-poly",
            titre: "Polycopié de Cours : Thermodynamique & Physique Statistique Spé",
            sous: "Support officiel rédigé par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1GwosJTWJojXQ4g5AE8fWs6t-CdHyqVVn/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-thermo-stat-3",
            titre: "TD 3 · Thermodynamique Statistique (Boltzmann & Fonction de Partition)",
            sous: "Facteur de Boltzmann, niveaux dégénérés, énergie moyenne et atmosphère adiabatique",
            enonce: "https://drive.google.com/file/d/18nLKd7IepU7HsOp3pakBLT4DvOgEPDgx/preview",
            correction: "https://drive.google.com/file/d/1AEVTQP_Y8roElKZixBgXxAyARx0HSi8x/preview",
            corriges: [
              {
                id: "corr-thermo-stat-3",
                titre: "Corrigé Détaillé : Thermodynamique statistique",
                url: "https://drive.google.com/file/d/1AEVTQP_Y8roElKZixBgXxAyARx0HSi8x/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 2.11 CHIMIE CPGE SPÉ : LES 8 CHAPITRES DU RÉFÉRENTIEL CONCOURS ──
  // Les identifiants chimie-*-ch1..ch8 sont ceux référencés par les 750 épreuves
  // de chimie de la banque d'annales (concoursData.json) : chaque chapitre
  // affiche ainsi automatiquement ses annales liées (moteur de correspondances).
  // Polycopié spé « Chimie — Deuxième année (TSI · MP · PSI) » (60 p. : thermo-
  // chimie, équilibres, électrochimie) déposé dans le Drive « Chimie spé ».
  {
    id: "chimie-comp",
    niveau: "spe",
    titre: "Chimie Générale, Solutions & Électrochimie",
    icon: "⚗️",
    description: "Architecture de la matière, cristallographie, thermochimie & équilibres, cinétique chimique, solutions aqueuses, électrochimie, chimie organique et matériaux : les 8 thèmes des épreuves de chimie des concours, chacun relié à ses annales.",
    chapitres: [
      {
        id: "chimie-archi-ch1",
        num: 1,
        niveau: "spe",
        titre: "Structure de la Matière & Atomistique",
        badge: "Chimie MP / PSI / PC / TSI",
        moduleName: "Chimie CPGE",
        description: "Configuration électronique, classification périodique, liaisons chimiques, structures de Lewis/VSEPR et orbitales moléculaires.",
        cours: [
          {
            id: "sess-chimie-spe-archi",
            titre: "Polycopié de Cours : Structure de la Matière",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [],
      },
      {
        id: "chimie-cristallo-ch2",
        num: 2,
        niveau: "spe",
        titre: "Cristallographie & Solides",
        badge: "Chimie MP / PSI / PC / TSI",
        moduleName: "Chimie CPGE",
        description: "Mailles conventionnelles (CFC, CC, hexagonale), coordinence, compacité, sites interstitiels, défauts cristallins et masse volumique des solides ioniques et métalliques.",
        cours: [
          {
            id: "sess-chimie-spe-cristallo",
            titre: "Polycopié de Cours : Cristallographie",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-spe-cristallo",
            titre: "TD · Cristallographie (révision Sup → Spé)",
            sous: "Niobium (CC) d'après e3a : maille, population, masse volumique et coordinence",
            enonce: "https://drive.google.com/file/d/1NHjUEyWHET-lfYRcf-cMDuXI9bqufz77/preview",
            correction: "https://drive.google.com/file/d/1pczBnLY4mh_2COElVFYGy_cVOJLVufV_/preview",
            corriges: [
              {
                id: "corr-chimie-spe-cristallo",
                titre: "Corrigé Détaillé : Cristallographie",
                url: "https://drive.google.com/file/d/1pczBnLY4mh_2COElVFYGy_cVOJLVufV_/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-thermo-ch3",
        num: 3,
        niveau: "spe",
        titre: "Thermochimie & Équilibres Chimiques",
        badge: "Chimie MP / PSI / PC / TSI",
        moduleName: "Chimie CPGE",
        description: "Enthalpies/entropies standard, constante d'équilibre, loi de Van't Hoff, déplacements d'équilibre, optimisation d'un procédé et diagrammes d'Ellingham.",
        cours: [
          {
            id: "sess-chimie-spe-thermo",
            titre: "Polycopié de Cours Spé : Thermodynamique Chimique",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1-zIyMSSR51VNzeYVeUTnRFCvRYaFWQP2/preview",
          },
        ],
        fiches: [],
        tds: [],
      },
      {
        id: "chimie-cinetique-ch4",
        num: 4,
        niveau: "spe",
        titre: "Cinétique Chimique & Suivis Expérimentaux",
        badge: "Chimie MP / PSI / PC / TSI",
        moduleName: "Chimie CPGE",
        description: "Ordres de réaction, temps de demi-réaction, loi d'Arrhenius, AEQS, mécanismes et suivis conductimétriques/spectrophotométriques ; bilans des procédés continus (RPAC, REP).",
        cours: [
          {
            id: "sess-chimie-spe-cinetique",
            titre: "Polycopié de Cours Spé : Cinétique & Procédés Continus",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1-zIyMSSR51VNzeYVeUTnRFCvRYaFWQP2/preview",
          },
        ],
        fiches: [],
        tds: [],
      },
      {
        id: "chimie-solutions-ch5",
        num: 5,
        niveau: "spe",
        titre: "Solutions Aqueuses : Acides-Bases, Complexation & Précipitation",
        badge: "Chimie MP / PSI / PC / TSI",
        moduleName: "Chimie CPGE",
        description: "Équilibres en solution aqueuse : réactions acido-basiques, complexation et précipitation, diagrammes de prédominance, courbes de titrage et dosages multiples.",
        cours: [
          {
            id: "sess-chimie-spe-solutions",
            titre: "Polycopié de Cours : Chimie des Solutions Aqueuses",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/19XJateWZqg2Gngrh0Ux6EEUaxdzqkDse/preview",
          },
        ],
        fiches: [],
        tds: [
          {
            id: "td-chimie-spe-sol-acidebase",
            titre: "TD · Réactions acido-basiques (révision Sup → Spé)",
            sous: "pH, diagrammes de prédominance/distribution et titrages acido-basiques",
            enonce: "https://drive.google.com/file/d/1nMWgPcImscbvfqrkZWP48LrWAhILnhRH/preview",
            correction: "https://drive.google.com/file/d/1OcCoiPanpjNVs1ADuo4LytTuTPy1A_xi/preview",
            corriges: [
              {
                id: "corr-chimie-spe-sol-acidebase",
                titre: "Corrigé Détaillé : Réactions acido-basiques",
                url: "https://drive.google.com/file/d/1OcCoiPanpjNVs1ADuo4LytTuTPy1A_xi/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-chimie-spe-sol-complexation",
            titre: "TD · Réactions de complexation (révision Sup → Spé)",
            sous: "Constantes βn, complexes du cuivre(II) et titrages complexométriques",
            enonce: "https://drive.google.com/file/d/1i2vlFN3Kx-FZkfRW6AUcVmch-xfxNw4r/preview",
            correction: "https://drive.google.com/file/d/1X9r1BFIgRmuj1KXql9SB1YW3FsjrOG69/preview",
            corriges: [
              {
                id: "corr-chimie-spe-sol-complexation",
                titre: "Corrigé Détaillé : Réactions de complexation",
                url: "https://drive.google.com/file/d/1X9r1BFIgRmuj1KXql9SB1YW3FsjrOG69/preview",
                type: "pdf",
              },
            ],
          },
          {
            id: "td-chimie-spe-sol-precipitation",
            titre: "TD · Réactions de précipitation (révision Sup → Spé)",
            sous: "Produit de solubilité, courbes et titrages de précipitation",
            enonce: "https://drive.google.com/file/d/14u32PuVETxZmkc5Tbw56kTtjfj9dz3_6/preview",
            correction: "https://drive.google.com/file/d/1nGB91lf358iqSdS3u0bimdFc2B-Ab2G5/preview",
            corriges: [
              {
                id: "corr-chimie-spe-sol-precipitation",
                titre: "Corrigé Détaillé : Réactions de précipitation",
                url: "https://drive.google.com/file/d/1nGB91lf358iqSdS3u0bimdFc2B-Ab2G5/preview",
                type: "pdf",
              },
            ],
          },
        ],
      },
      {
        id: "chimie-electrochimie-ch6",
        num: 6,
        niveau: "spe",
        titre: "Électrochimie, Piles & Diagrammes Potentiel-pH",
        badge: "Chimie MP / PSI / PC / TSI",
        moduleName: "Chimie CPGE",
        description: "Formule de Nernst, thermodynamique des réactions d'oxydoréduction, diagrammes E-pH (Al, Ni, Cu, Fe, Ag), courbes intensité-potentiel, corrosion, protection des métaux et stockage d'énergie.",
        cours: [
          {
            id: "sess-chimie-spe-electrochimie",
            titre: "Polycopié de Cours Spé : Électrochimie",
            sous: "Support rédigé officiel par Pr. Hassan EDDAMS",
            support: "https://drive.google.com/file/d/1-zIyMSSR51VNzeYVeUTnRFCvRYaFWQP2/preview",
          },
        ],
        fiches: [],
        tds: [],
      },
      {
        id: "chimie-orga-ch7",
        num: 7,
        niveau: "spe",
        titre: "Chimie Organique : Mécanismes, Synthèse & Spectroscopies",
        badge: "Chimie MP / PSI / PC / TSI",
        moduleName: "Chimie CPGE",
        description: "Stéréochimie, mécanismes réactionnels (substitutions, éliminations, additions), synthèse organique multi-étapes et identification par spectroscopies IR, RMN et UV-visible.",
        cours: [],
        fiches: [],
        tds: [],
      },
      {
        id: "chimie-materiaux-ch8",
        num: 8,
        niveau: "spe",
        titre: "Polymères, Matériaux & Chimie Industrielle",
        badge: "Chimie MP / PSI / PC / TSI",
        moduleName: "Chimie CPGE",
        description: "Polymérisation et macromolécules, matériaux et procédés industriels, réacteurs continus et bilans de matière et d'énergie à l'échelle industrielle.",
        cours: [],
        fiches: [],
        tds: [],
      },
    ],
  },
];

// =========================================================================
// RATTACHEMENT AUTOMATIQUE DES 144 EXERCICES SÉPARÉS (288 PDFs DRIVE)
// =========================================================================
function attachSeparatedExercises(modules: ModuleCoursBlock[]): ModuleCoursBlock[] {
  const byChap = new Map<string, CourseExercise[]>();
  for (const ex of EXERCICES_SEPARES_DATA) {
    const arr = byChap.get(ex.chapitreId) || [];
    const noteSuffix = ex.note ? ` · ${ex.note}` : "";
    arr.push({
      id: `ex-sep-${ex.id}`,
      titre: ex.titre,
      sous: `${ex.recueil} · Exercice ${ex.exerciceSource} (${ex.pagesEnonce}p énoncé · ${ex.pagesCorrige}p corrigé)${noteSuffix}`,
      enonce: ex.enonceUrl,
      correction: ex.corrigeUrl,
      corriges: [
        {
          id: `ex-sep-${ex.id}-corr`,
          titre: `Corrigé (${ex.recueil})`,
          url: ex.corrigeUrl,
          type: "pdf",
        },
      ],
    });
    byChap.set(ex.chapitreId, arr);
  }

  return modules.map((m) => ({
    ...m,
    chapitres: m.chapitres.map((ch) => {
      const extra = byChap.get(ch.id);
      if (!extra || extra.length === 0) return ch;
      const existingIds = new Set((ch.tds || []).map((t) => t.id));
      const newOnes = extra.filter((e) => !existingIds.has(e.id));
      return {
        ...ch,
        tds: [...(ch.tds || []), ...newOnes],
      };
    }),
  }));
}

export const PC_COURSES_DATA_SUP: ModuleCoursBlock[] = attachSeparatedExercises(
  PC_COURSES_DATA_SUP_BASE
);

export const PC_COURSES_DATA_SPE: ModuleCoursBlock[] = attachSeparatedExercises(
  PC_COURSES_DATA_SPE_BASE
);

// =========================================================================
// ENSEMBLE COMPLET DES COURS PC (RÉTROCOMPATIBILITÉ & STORE UNIFIÉ)
// =========================================================================
export const PC_COURSES_DATA: ModuleCoursBlock[] = [
  ...PC_COURSES_DATA_SUP,
  ...PC_COURSES_DATA_SPE,
];
