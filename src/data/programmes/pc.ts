import type { TrackProgrammeMap } from "./types";
import { buildChimieProgrammes } from "./chimieShared";

const PDF_PCSI = "/programmes/programme-pcsi-1.pdf";
const LABEL_PCSI = "Programme Officiel Physique · PCSI (1ère année)";

/**
 * Programme officiel détaillé de la filière PC / PCSI.
 * - 1ère année (PCSI) : extrait directement de /public/programmes/programme-pcsi-1.pdf
 * - 2ème année (PC) : programme officiel CPGE PC (Mécanique des fluides avec Euler/Navier-Stokes,
 *   Physique quantique, Ondes EM, Induction, Physique statistique & Chimie PC incluant la Chimie Organique).
 */
export const PC_PROGRAMMES: TrackProgrammeMap = {
  // ═══════════════════════════════════════════════════════════
  // 1ÈRE ANNÉE — PCSI (SUP)
  // ═══════════════════════════════════════════════════════════

  "elec-sup-ch1": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Électronique — Lois générales dans le cadre de l'ARQS",
    reference: "Thème 1 · Partie 1.1",
    volumeHoraire: "3h",
    objectifs: [
      "Poser qualitativement l'Approximation des Régimes Quasi-Stationnaires (taille du circuit et fréquence).",
      "Maîtriser les lois de Kirchhoff (nœuds et mailles), les conventions d'orientation et la puissance reçue par un dipôle.",
    ],
    sections: [
      {
        ref: "1.1",
        titre: "Lois générales dans le cadre de l'ARQS",
        horaire: "3h",
        items: [
          {
            notion: "ARQS, charge électrique, intensité du courant (débit de charges), bilan de charges et loi des nœuds",
            attendu: "Compatibilité grandeurs continues / quantification de la charge ; extension aux régimes lentement variables.",
          },
          {
            notion: "Potentiel, tension, conventions d'orientation, loi des mailles, puissance et caractères générateur/récepteur",
            attendu: "Ordres de grandeur des tensions et intensités dans différents domaines d'application.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 15,
  },

  "elec-sup-ch2": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Électronique — Éléments de circuits linéaires en régime continu ou quasi-stationnaire",
    reference: "Thème 1 · Partie 1.2",
    volumeHoraire: "8h",
    objectifs: [
      "Modéliser les dipôles R, C, L et sources (libres/contrôlées) et simplifier les circuits par ponts diviseurs, Thévenin–Norton et loi des nœuds en potentiels.",
      "Maîtriser la continuité énergétique (q dans C, i dans L), le point de fonctionnement et les résistances d'entrée/sortie.",
    ],
    sections: [
      {
        ref: "1.2",
        titre: "Dipôles modèles, résistances d'entrée/sortie et théorèmes généraux",
        horaire: "8h",
        items: [
          {
            notion: "Dipôles R, C, L (relations q = CuC et uL = ri + Ldi/dt affirmées), sources indépendantes et liées",
            attendu: "Associations de résistances série/parallèle, ponts diviseurs, caractéristique i-u (éventuellement non linéaire) et point de fonctionnement.",
          },
          {
            notion: "Résistances d'entrée/sortie, énergie dans C et L (continuité de q et i), Thévenin–Norton et Millman",
            attendu: "Influence de Re et Rs sur la mesure ; simplification de circuits par équivalence Thévenin–Norton.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le théorème de Kennelly est hors programme.",
      "La mémorisation de toute formulation mathématique du théorème de Millman est exclue.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 15,
  },

  "elec-sup-ch3": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Électronique — Régime transitoire (RC, RL, RLC)",
    reference: "Thème 1 · Partie 1.3",
    volumeHoraire: "6h",
    objectifs: [
      "Écrire sous forme canonique les équations des circuits RC, RL et RLC série soumis à un échelon.",
      "Réaliser des bilans énergétiques, reconnaître un régime sur un portrait de phase et exploiter l'analogie mécanique.",
    ],
    sections: [
      {
        ref: "1.3",
        titre: "Circuits du 1er et 2nd ordre en régime transitoire",
        horaire: "6h",
        items: [
          {
            notion: "Circuits RC, RL et RLC série : régime libre, transitoire, permanent, pulsation propre ω₀ et facteur de qualité Q",
            attendu: "Durée caractéristique du régime transitoire ; analogies formelles avec les oscillateurs mécaniques.",
          },
          {
            notion: "Stockage/dissipation d'énergie, bilan énergétique et portrait de phase",
            attendu: "Reconnaître le type de régime transitoire à partir du portrait de phase.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : mettre en œuvre la méthode d'Euler pour simuler la réponse d'un système linéaire du premier ordre à une excitation quelconque.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 16,
  },

  "elec-sup-ch4": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Électronique — Régime sinusoïdal forcé (RSF)",
    reference: "Thème 1 · Partie 1.4",
    volumeHoraire: "8h",
    objectifs: [
      "Utiliser la représentation complexe et la notation symbolique (p, jω, d/dt) pour résoudre les circuits en RSF.",
      "Étudier la résonance du circuit RLC série, le bilan de puissance moyenne et l'adaptation d'impédance.",
    ],
    sections: [
      {
        ref: "1.4",
        titre: "Impédances complexes, résonance et puissance en RSF",
        horaire: "8h",
        items: [
          {
            notion: "Signaux sinusoïdaux, représentation complexe, notation symbolique (p ou jω), impédance/admittance, Fresnel",
            attendu: "Circuit LC et RLC série : résonance en intensité et en tension aux bornes de C, facteur de qualité, acuité.",
          },
          {
            notion: "Puissance instantanée/moyenne, valeur efficace, facteur de puissance cos(φ) et transfert maximal de puissance",
            attendu: "Notion de charge adaptée et résonance en puissance.",
          },
        ],
      },
    ],
    horsProgramme: [
      "La notion de puissance réactive et le théorème de Boucherot sont hors programme.",
      "La mémorisation de la formule du théorème de Millman est exclue.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 16,
  },

  "elec-sup-ch5": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année (Spécificité PCSI : Fourier inclus)",
    themeOfficiel: "Électronique — Filtrage linéaire & Analyse de Fourier (Parseval)",
    reference: "Thème 1 · Partie 1.5",
    volumeHoraire: "8h",
    objectifs: [
      "Exploiter la décomposition en série de Fourier (fournie) et l'identité de Parseval dès la 1ère année PCSI.",
      "Analyser les filtres d'ordre 1 et 2 (diagrammes de Bode, gabarit, moyenneur/intégrateur/dérivateur, mise en cascade).",
    ],
    sections: [
      {
        ref: "1.5",
        titre: "Signaux périodiques (Fourier, Parseval) & Filtrage linéaire",
        horaire: "8h",
        items: [
          {
            notion: "Théorème de Fourier, spectre, valeur moyenne/efficace, fondamental/harmoniques et identité de Parseval",
            attendu: "Spécificité PCSI : le filtrage d'un signal périodique non sinusoïdal et Parseval figurent dès la 1ère année (décomposition fournie).",
          },
          {
            notion: "Fonction de transfert, Bode (gain dB, phase, asymptotes), coupure à −3 dB, bande passante, gabarit et mise en cascade",
            attendu: "Filtres passifs et actifs (ALI idéal en TP-cours) ; comportements moyenneur, intégrateur et dérivateur.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le calcul des coefficients du développement en série de Fourier n'est pas exigible en PCSI (la décomposition est fournie).",
      "La synthèse des filtres est hors programme.",
    ],
    activitesNumeriques: [
      "Python : simuler l'action d'un filtre sur un signal périodique dont le spectre est fourni.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 17,
  },

  "elec-sup-ch6": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Électronique — Amplificateur Linéaire Intégré (ALI / AOP)",
    reference: "Thème 1 · Partie 1.6",
    volumeHoraire: "6h",
    objectifs: [
      "Découvrir le modèle de l'ALI idéal en régime linéaire (rétroaction négative) et saturé (comparateurs, multivibrateur astable).",
    ],
    sections: [
      {
        ref: "1.6",
        titre: "Modèle idéal de l'ALI en régime linéaire et saturé",
        horaire: "6h",
        items: [
          {
            notion: "Symbole, polarisation, caractéristique statique et hypothèses du modèle idéal",
            attendu: "Montages linéaires : amplificateurs non inverseur et inverseur, suiveur, dérivateur, intégrateur.",
          },
          {
            notion: "Régime saturé : comparateur simple, comparateur à hystérésis (bistabilité) et multivibrateur astable",
            attendu: "Limitations réelles (slew-rate, saturation en courant, défauts) vues exclusivement en TP.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 18,
  },

  "optique-sup-ch1": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Optique — Approximation de l'optique géométrique & Lois de Snell-Descartes",
    reference: "Thème 2 · Parties 2.1 & 2.3 (fibre, prisme)",
    volumeHoraire: "4h (+ fibre/prisme en 2.3)",
    objectifs: [
      "Caractériser les sources lumineuses par leur spectre, introduire le rayon lumineux et appliquer les lois de Snell-Descartes (réflexion totale, fibre optique, prisme).",
    ],
    sections: [
      {
        ref: "2.1",
        titre: "Sources, milieux LHI et lois de Snell-Descartes",
        horaire: "4h",
        items: [
          {
            notion: "Sources lumineuses, spectre, indice optique, approximation de l'optique géométrique, retour inverse, Snell-Descartes et réflexion totale",
            attendu: "Fibre optique à saut d'indice (cône d'acceptance, dispersion intermodale) et prisme optique (minimum de déviation, dispersion) complétés en partie 2.3.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le dioptre sphérique est hors programme.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 19,
  },

  "optique-sup-ch2": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Optique — Formation des images (Gauss, Dioptre plan, Lentilles, Miroirs) & Dispositifs",
    reference: "Thème 2 · Parties 2.2 & 2.3",
    volumeHoraire: "12h",
    objectifs: [
      "Maîtriser les relations de conjugaison et constructions pour miroir plan, dioptre plan (spécificité PCSI), lentilles minces et miroirs sphériques.",
      "Modéliser l'œil, l'appareil photographique, la fibre optique, le prisme et les systèmes à plusieurs lentilles.",
    ],
    sections: [
      {
        ref: "2.2",
        titre: "Formation des images dans les conditions de Gauss",
        horaire: "6h",
        items: [
          {
            notion: "Stigmatisme/aplanétisme, miroir plan (rigoureux), dioptre plan (approché — spécificité PCSI), conditions de Gauss et aberrations qualitatives",
            attendu: "Lentilles sphériques minces (condition D ≥ 4f', Descartes/Newton) et miroirs sphériques (formules fournies).",
          },
        ],
      },
      {
        ref: "2.3",
        titre: "Modèles de dispositifs optiques",
        horaire: "6h",
        items: [
          {
            notion: "Œil, appareil photographique, fibre optique à saut d'indice, prisme et systèmes à plusieurs lentilles",
            attendu: "Modéliser un dispositif d'utilisation courante par une association de lentilles ; aucune question sur la physiologie de l'œil.",
          },
        ],
      },
    ],
    horsProgramme: [
      "L'étude générale des systèmes centrés, les systèmes catadioptriques et la formule de Gullstrand sont hors programme.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 19,
  },

  "meca-sup-ch1": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Mécanique — Description et paramétrage du mouvement d'un point",
    reference: "Thème 3 · Partie 3.1",
    volumeHoraire: "8h",
    objectifs: [
      "Choisir la base de projection adaptée (cartésiennes, cylindriques/polaires, sphériques, repère de Frenet) et exprimer vitesse et accélération.",
    ],
    sections: [
      {
        ref: "3.1",
        titre: "Cinématique du point",
        horaire: "8h",
        items: [
          {
            notion: "Référentiel vs repère, coordonnées cartésiennes, cylindriques, sphériques (position/vitesse) et repère de Frenet",
            attendu: "Déplacement élémentaire et trièdre local ; mouvements à accélération constante, sinusoïdal et circulaire.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 21,
  },

  "meca-sup-ch2": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année (Lois de Coulomb incluses)",
    themeOfficiel: "Mécanique — Dynamique du point, Lois de Coulomb & Particules chargées",
    reference: "Thème 3 · Parties 3.2 & 3.4",
    volumeHoraire: "10h",
    objectifs: [
      "Appliquer les lois de Newton, le modèle linéaire d'élasticité et les lois de frottement de glissement de Coulomb (dès la 1ère année en PCSI !).",
      "Étudier le mouvement de particules chargées dans E et B uniformes et stationnaires (Lorentz et ouverture relativiste).",
    ],
    sections: [
      {
        ref: "3.2",
        titre: "Lois de Newton, élasticité, frottements fluides et lois de Coulomb",
        horaire: "6h",
        items: [
          {
            notion: "Lois de Newton, modèle linéaire de l'élasticité, lois de Coulomb (équilibre, mise en mouvement, freinage)",
            attendu: "Spécificité PCSI : les lois de Coulomb (fournies) sont exploitées dès la 1ère année ; chute avec frottement fluide, pendule élastique et pendule simple.",
          },
        ],
      },
      {
        ref: "3.4",
        titre: "Particules chargées dans E et B uniformes et stationnaires",
        horaire: "4h",
        items: [
          {
            notion: "Force et puissance de Lorentz ; mouvement dans E uniforme et dans B uniforme (v₀ ⊥ B)",
            attendu: "Limite de la mécanique newtonienne via Ec = (γ−1)mc² et p = γmv fournies.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 22,
  },

  "meca-sup-ch3": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Mécanique — Puissance, travail et énergie d'un point matériel",
    reference: "Thème 3 · Partie 3.3",
    volumeHoraire: "6h",
    objectifs: [
      "Appliquer les théorèmes de l'énergie/puissance cinétique et de l'énergie mécanique, et exploiter les graphes d'énergie potentielle Ep(x).",
    ],
    sections: [
      {
        ref: "3.3",
        titre: "Approche énergétique",
        horaire: "6h",
        items: [
          {
            notion: "Puissance/travail, TEC/TPC, forces conservatives, gradient, énergie mécanique, équilibres, stabilité et barrière de potentiel",
            attendu: "Approximation harmonique au voisinage d'un équilibre stable.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : résoudre numériquement une équation différentielle du 2nd ordre non linéaire et montrer l'effet des termes non linéaires.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 22,
  },

  "meca-sup-ch4": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Mécanique — Oscillateur linéaire à un degré de liberté",
    reference: "Thème 3 · Partie 3.5",
    volumeHoraire: "6h",
    objectifs: [
      "Étudier l'oscillateur harmonique amorti libre et en RSF (résonances en élongation et vitesse), le portrait de phase et l'analogie RLC.",
    ],
    sections: [
      {
        ref: "3.5",
        titre: "Oscillateur harmonique libre et forcé",
        horaire: "6h",
        items: [
          {
            notion: "Forme canonique, facteur de qualité, résonance en élongation et vitesse, filtrage mécanique et portrait de phase",
            attendu: "Analogie avec le dipôle RLC série ; interprétation d'un portrait de phase.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 24,
  },

  "meca-sup-ch5": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Mécanique — Théorème du moment cinétique",
    reference: "Thème 3 · Partie 3.6",
    volumeHoraire: "4h",
    objectifs: [
      "Calculer moment cinétique et moment d'une force (point fixe, axe orienté, bras de levier) et exploiter la conservation du moment cinétique.",
    ],
    sections: [
      {
        ref: "3.6",
        titre: "Moment cinétique d'un point matériel",
        horaire: "4h",
        items: [
          {
            notion: "Moment cinétique et moment d'une force (point fixe / axe orienté), théorème du moment cinétique et pendule simple",
            attendu: "Comparer les différentes méthodes de mise en équation sur le pendule simple.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 24,
  },

  "meca-sup-ch6": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Mécanique — Forces centrales conservatives & Mouvement newtonien",
    reference: "Thème 3 · Partie 3.7",
    volumeHoraire: "7h",
    objectifs: [
      "Maîtriser conservation du moment cinétique, loi des aires, énergie potentielle effective, lois de Kepler, diffusion de Rutherford et satellites.",
    ],
    sections: [
      {
        ref: "3.7",
        titre: "Champ de forces centrales conservatives",
        horaire: "7h",
        items: [
          {
            notion: "Loi des aires, énergie potentielle effective (gravitation et Coulomb), états liés/diffusion, lois de Kepler et diffusion de Rutherford",
            attendu: "Orbites circulaires et elliptiques (Em = −GMm/2a), satellites terrestres (géostationnaire) et vitesses cosmiques.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Formules de Binet, vecteur excentricité, invariants de Laplace/Runge-Lenz et étude géométrique complète des ellipses sont exclus.",
    ],
    activitesNumeriques: [
      "Python : tracer numériquement des trajectoires dans un champ de force centrale conservatif.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 24,
  },

  "meca-sup-ch7": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Mécanique — Dynamique dans un référentiel non galiléen",
    reference: "Thème 3 · Partie 3.8",
    volumeHoraire: "6h",
    objectifs: [
      "Appliquer composition des vitesses/accélérations et lois de la dynamique en référentiel en translation ou rotation uniforme autour d'un axe fixe.",
    ],
    sections: [
      {
        ref: "3.8",
        titre: "Changement de référentiel et forces d'inertie",
        horaire: "6h",
        items: [
          {
            notion: "Composition des vitesses et accélérations (entraînement, Coriolis), forces d'inertie et énergie potentielle d'entraînement",
            attendu: "Applications limitées aux référentiels en translation ou en rotation uniforme autour d'un axe fixe.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 25,
  },

  "thermo-sup-ch1": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Thermodynamique — Descriptions microscopique et macroscopique à l'équilibre",
    reference: "Thème 5 · Partie 5.1",
    volumeHoraire: "6h",
    objectifs: [
      "Relier pression/température cinétiques et variables d'état macroscopiques ; définir et relier les coefficients thermoélastiques α, β, χT.",
    ],
    sections: [
      {
        ref: "5.1",
        titre: "Système thermodynamique à l'équilibre",
        horaire: "6h",
        items: [
          {
            notion: "Échelles (micro/méso/macro), libre parcours moyen, pression et température cinétiques, gaz parfait, phase condensée, gaz réel",
            attendu: "Établir la relation entre les coefficients thermoélastiques α, β et χT.",
          },
        ],
      },
    ],
    horsProgramme: [
      "La loi de distribution des vitesses et le théorème du viriel sont hors programme.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 28,
  },

  "thermo-sup-ch2": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Thermodynamique — Statique des fluides",
    reference: "Thème 5 · Partie 5.2",
    volumeHoraire: "4h",
    objectifs: [
      "Établir la loi fondamentale de la statique des fluides (liquide incompressible, atmosphère isotherme), reconnaître le facteur de Boltzmann et appliquer Archimède.",
    ],
    sections: [
      {
        ref: "5.2",
        titre: "Statique des fluides en référentiel galiléen",
        horaire: "4h",
        items: [
          {
            notion: "Champ de pression, −grad(P), liquide incompressible, atmosphère isotherme, facteur de Boltzmann et poussée d'Archimède",
            attendu: "Ordres de grandeur océan/atmosphère ; uniformité usuelle de la pression dans un gaz.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : étudier les variations de température et de pression dans l'atmosphère.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 29,
  },

  "thermo-sup-ch3": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Thermodynamique — Premier principe pour un système fermé",
    reference: "Thème 5 · Partie 5.3",
    volumeHoraire: "6h",
    objectifs: [
      "Réaliser des bilans d'énergie interne U et d'enthalpie H pour un gaz parfait ou une phase condensée et analyser les détentes de Joule.",
    ],
    sections: [
      {
        ref: "5.3",
        titre: "Premier principe, U, H, Cv, Cp et détentes",
        horaire: "6h",
        items: [
          {
            notion: "Transformations, travail des forces de pression, transferts thermiques, U, H, lois de Joule et détentes de Joule–Gay-Lussac / Joule–Thomson",
            attendu: "Approximation des phases condensées peu compressibles et peu dilatables.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 30,
  },

  "thermo-sup-ch4": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Thermodynamique — Deuxième principe pour un système fermé",
    reference: "Thème 5 · Partie 5.4",
    volumeHoraire: "6h",
    objectifs: [
      "Établir des bilans entropiques (ΔS = Se + Sc), relier création d'entropie et irréversibilité et appliquer les lois de Laplace.",
    ],
    sections: [
      {
        ref: "5.4",
        titre: "Entropie, irréversibilité et troisième principe",
        horaire: "6h",
        items: [
          {
            notion: "Entropie S, bilan entropique, identités thermodynamiques, entropie du gaz parfait (Laplace) et des phases condensées",
            attendu: "Applications aux détentes de Joule ; troisième principe affirmé comme référence.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 31,
  },

  "thermo-sup-ch5": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Thermodynamique — Étude des machines thermiques",
    reference: "Thème 5 · Partie 5.6",
    volumeHoraire: "6h",
    objectifs: [
      "Étudier les machines dithermes cycliques (Carnot) et les systèmes ouverts en écoulement permanent 1D sur diagrammes (P, h).",
    ],
    sections: [
      {
        ref: "5.6",
        titre: "Machines dithermes cycliques et systèmes ouverts permanents",
        horaire: "6h",
        items: [
          {
            notion: "Moteur, frigo, PAC, théorème de Carnot, principes en écoulement permanent Δh + Δec + Δ(gz) = wu + qe et cogénération",
            attendu: "Étude d'exemples de machines réelles à l'aide de diagrammes (P, h).",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 31,
  },

  "thermo-sup-ch6": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Thermodynamique — Changement de phase d'un corps pur",
    reference: "Thème 5 · Partie 5.5",
    volumeHoraire: "6h",
    objectifs: [
      "Exploiter les diagrammes (P, T) et (P, v), établir le théorème des moments et réaliser des bilans énergétiques avec changement de phase.",
    ],
    sections: [
      {
        ref: "5.5",
        titre: "Changement de phase et équilibre liquide-vapeur",
        horaire: "6h",
        items: [
          {
            notion: "Diagramme (P, T), point triple/critique, Δh₁₂(T) = T·Δs₁₂(T), diagramme (P, v), isothermes d'Andrews, titre en vapeur, théorème des moments et formule de Clapeyron (affirmée)",
            attendu: "En PCSI 1, la formule de Clapeyron est affirmée et les conditions générales d'équilibre (potentiel chimique) sont vues en 2ème année.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 31,
  },

  "em-sup-ch1": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Électromagnétisme — Champ/potentiel électrostatiques & Dipôle électrostatique",
    reference: "Thème 6 · Parties 6.1 & 6.2",
    volumeHoraire: "12h",
    objectifs: [
      "Maîtriser symétries/invariances, E = −grad(V), théorème de Gauss (et analogie gravitationnelle) et le dipôle électrostatique rigide.",
    ],
    sections: [
      {
        ref: "6.1–6.2",
        titre: "Électrostatique & Dipôle électrostatique",
        horaire: "12h",
        items: [
          {
            notion: "Coulomb, distributions (ρ, σ, λ), symétries, théorème de Gauss (fil, plan, cylindre, sphère) et analogie gravitationnelle",
            attendu: "Segment fini, disque, plan illimité (discontinuité) ; énergie potentielle d'une charge.",
          },
          {
            notion: "Dipôle électrostatique : approximation dipolaire (champ et potentiel), actions d'un champ extérieur uniforme et non uniforme",
            attendu: "Lien avec les interactions ion-dipôle / dipôle-dipôle en chimie.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Tout développement multipolaire, les relations de passage en Sup et les opérateurs div/rot en Sup sont exclus.",
    ],
    activitesNumeriques: [
      "Python : tracer quelques lignes de champ électrostatique pour une distribution donnée.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 32,
  },

  "em-sup-ch2": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année",
    themeOfficiel: "Électromagnétisme — Champ magnétostatique & Dipôle magnétique",
    reference: "Thème 6 · Parties 6.3 & 6.4",
    volumeHoraire: "12h",
    objectifs: [
      "Déterminer B via symétries (caractère axial), loi de Biot-Savart et théorème d'Ampère ; étudier le dipôle magnétique rigide.",
    ],
    sections: [
      {
        ref: "6.3–6.4",
        titre: "Magnétostatique & Dipôle magnétique",
        horaire: "12h",
        items: [
          {
            notion: "Distributions de courant, loi de Biot-Savart (segment, fil, spire, solénoïde), conservation du flux et théorème d'Ampère",
            attendu: "Applications d'Ampère : fil infini (section nulle et non nulle), nappe infinie, solénoïde infini, bobine torique.",
          },
          {
            notion: "Dipôle magnétique (spire circulaire), champ lointain (admis), couple en champ uniforme et force en champ non uniforme",
            attendu: "Comparaison finale des topographies et symétries de E et B.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le potentiel vecteur et l'intégration des équations différentielles des lignes de champ sont hors programme en 1ère année.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 34,
  },

  // ═══════════════════════════════════════════════════════════
  // 2ÈME ANNÉE — PC / PC* (SPÉ)
  // ═══════════════════════════════════════════════════════════

  "quantique-spe-ch1": {
    status: "in_programme",
    filiereLabel: "PC · 2ème année (+ Intro PCSI 4.)",
    themeOfficiel: "Physique quantique — Équation de Schrödinger, Potentiels 1D, Effet tunnel & Superposition",
    reference: "PCSI Thème 4 (4h) + Programme officiel PC Spé (Physique quantique)",
    objectifs: [
      "Maîtriser la dualité onde-corpuscule, l'inégalité d'Heisenberg, l'atome d'hydrogène (Bohr, Rydberg) et le puits infini introduits en PCSI.",
      "En PC Spé : résoudre l'équation de Schrödinger 1D (particule libre, marche, barrière / effet tunnel, puits infini, états non stationnaires).",
    ],
    sections: [
      {
        ref: "PCSI 4.",
        titre: "Introduction quantique (acquis PCSI 1ère année)",
        horaire: "4h",
        items: [
          {
            notion: "Photon (Planck-Einstein), onde de de Broglie, interprétation probabiliste de Ψ, inégalité d'Heisenberg",
            attendu: "Modèle de Bohr, spectre de l'hydrogène (Rydberg, En = −13,6/n² eV), puits infini 1D et énergie minimale de l'oscillateur harmonique par Heisenberg.",
          },
        ],
      },
      {
        ref: "PC Spé",
        titre: "Mécanique ondulatoire de Schrödinger (2ème année PC)",
        items: [
          {
            notion: "Équation de Schrödinger 1D, états stationnaires, courant de probabilité, marche et barrière de potentiel (effet tunnel)",
            attendu: "Superposition de deux états stationnaires et évolution temporelle de la densité de probabilité.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 27,
  },

  "fluides-spe-ch1": {
    status: "in_programme",
    filiereLabel: "PC · 2ème année (Cœur PC)",
    themeOfficiel: "Mécanique des fluides — Cinématique, Euler, Navier-Stokes & Bilans",
    reference: "Programme officiel PC Spé · Mécanique des fluides",
    objectifs: [
      "Décrire les écoulements (Lagrange/Euler, dérivée particulaire, conservation de la masse, écoulement incompressible et irrotationnel).",
      "Appliquer les équations d'Euler et de Navier-Stokes (fluide newtonien incompressible), le nombre de Reynolds, les écoulements de Couette/Poiseuille, Bernoulli et les bilans macroscopiques.",
    ],
    sections: [
      {
        ref: "PC Spé",
        titre: "Dynamique des fluides parfaits et visqueux (spécificité PC)",
        items: [
          {
            notion: "Cinématique eulérienne, dérivée particulaire, bilan de masse, viscosité dynamique et équation de Navier-Stokes",
            attendu: "Adimensionnement, nombre de Reynolds, écoulements laminaires unidirectionnels (Couette plan, Hagen-Poiseuille) et résistance hydraulique.",
          },
          {
            notion: "Écoulement parfait (équation d'Euler), théorème de Bernoulli, couche limite, traînée/portance et bilans macroscopiques",
            attendu: "Venturi, tube de Pitot et bilans de quantité de mouvement / énergie sur un système ouvert en régime permanent.",
          },
        ],
      },
    ],
    noteFiliere: "Contrairement à la filière PSI (où Euler/Navier-Stokes sont exclus du cours), la filière PC étudie explicitement les équations d'Euler et de Navier-Stokes en mécanique des fluides.",
  },

  "em-induction-ch1": {
    status: "in_programme",
    filiereLabel: "PC · 2ème année",
    themeOfficiel: "Électromagnétisme — Forces de Laplace, Induction & Conversion électromécanique",
    reference: "Programme officiel PC Spé · Électromagnétisme & Induction",
    objectifs: [
      "Maîtriser les lois de Faraday et de Lenz, l'auto-induction, la mutuelle induction et les bilans énergétiques.",
      "Analyser les dispositifs de conversion électromécanique (rails de Laplace, spire tournante, courants de Foucault, haut-parleur, transformateur idéal).",
    ],
    sections: [
      {
        ref: "PC Spé",
        titre: "Laplace, induction et couplage électromécanique",
        items: [
          {
            notion: "Forces de Laplace, loi de Faraday e = −dΦ/dt, loi de Lenz, auto-induction L et mutuelle M",
            attendu: "Couplage de circuits en RSF, bilan énergétique magnétique, rails de Laplace, freinage par courants de Foucault et haut-parleur électrodynamique.",
          },
        ],
      },
    ],
  },

  "em-ondes-lignes-ch3": {
    status: "in_programme",
    filiereLabel: "PC · 2ème année",
    themeOfficiel: "Ondes électromagnétiques — Vide, Plasmas, Conducteurs, Réflexion & Rayonnement dipolaire",
    reference: "Programme officiel PC Spé · Équations de Maxwell & Ondes EM",
    objectifs: [
      "Maîtriser la propagation des ondes EM dans le vide (OPPH, polarisation, Poynting), les plasmas (dispersion, coupure, ondes évanescentes) et les conducteurs (effet de peau).",
      "Étudier la réflexion sur conducteur parfait (cavités 1D) et le rayonnement dipolaire (diffusion Rayleigh).",
    ],
    sections: [
      {
        ref: "PC Spé",
        titre: "Propagation des ondes électromagnétiques et milieux dispersifs",
        items: [
          {
            notion: "OPPH dans le vide, polarisation, réflexion normale sur métal parfait (ondes stationnaires, cavités 1D)",
            attendu: "Vitesse de phase et vitesse de groupe, plasma dilué (ionosphère), effet de peau dans un métal ohmique et rayonnement dipolaire (diffusion Rayleigh).",
          },
        ],
      },
    ],
  },

  "meca-solide-ch1": {
    status: "in_programme",
    filiereLabel: "PCSI · 1ère année (réinvesti en PC)",
    themeOfficiel: "Mécanique — Système fermé de points & Mécanique du solide",
    reference: "PCSI · Parties 3.9 & 3.10",
    volumeHoraire: "11h (en 1ère année PCSI)",
    objectifs: [
      "Maîtriser les théorèmes généraux des systèmes fermés et du solide en translation ou en rotation autour d'un axe fixe dès la PCSI.",
      "Exploiter le pendule pesant, le pendule de torsion, la liaison pivot et les systèmes déformables (tabouret d'inertie).",
    ],
    sections: [
      {
        ref: "3.9–3.10",
        titre: "Système fermé et solide en rotation autour d'un axe fixe",
        horaire: "11h",
        items: [
          {
            notion: "Centre de masse, référentiel barycentrique, théorèmes du centre de masse et du moment cinétique",
            attendu: "Solide en translation et en rotation autour d'un axe fixe ; moment d'inertie J (fourni), liaison pivot, couple.",
          },
          {
            notion: "Pendule pesant / de torsion (portrait de phase, bifurcation), énergie cinétique de rotation et système déformable",
            attendu: "Nullité du travail des forces intérieures pour un solide indéformable ; bilan énergétique du tabouret d'inertie.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Tout calcul d'intégrale de moment d'inertie est hors programme.",
      "Le mouvement composé général (translation + rotation autour d'un axe mobile) est exclu.",
    ],
    activitesNumeriques: [
      "Python : mettre en évidence numériquement le non-isochronisme des oscillations du pendule pesant.",
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 25,
  },

  "thermo-stat-ch1": {
    status: "in_programme",
    filiereLabel: "PC · 2ème année",
    themeOfficiel: "Thermodynamique & Transport — Diffusion thermique, Loi de Fick & Physique statistique",
    reference: "Programme officiel PC Spé · Phénomènes de transport & Statistique",
    objectifs: [
      "Maîtriser le facteur de Boltzmann, les systèmes à deux niveaux, le théorème d'équipartition (gaz, solides) et la diffusion de particules (loi de Fick).",
    ],
    sections: [
      {
        ref: "PC Spé",
        titre: "Distribution de Boltzmann, capacités thermiques et diffusion",
        items: [
          {
            notion: "Facteur de Boltzmann, probabilité d'occupation d'états discrets, système à deux niveaux et fluctuations en 1/√N",
            attendu: "Théorème d'équipartition de l'énergie, loi de Dulong et Petit et loi phénoménologique de Fick (diffusion de particules).",
          },
        ],
      },
    ],
  },

  "astro-ch1": {
    status: "approfondissement",
    filiereLabel: "PC / PCSI · Approfondissement Concours",
    themeOfficiel: "Prolongement — Gravitation, Forces centrales & Théorème de Gauss",
    reference: "S'appuie sur PCSI 3.7 (Forces centrales) & 6.1 (Analogie Gauss)",
    objectifs: [
      "Réinvestir lois de Kepler, énergie potentielle effective et théorème de Gauss gravitationnel sur des problèmes d'astrophysique de concours.",
    ],
    sections: [
      {
        ref: "PCSI 3.7 & 6.1",
        titre: "Socle officiel mobilisé",
        items: [
          {
            notion: "Forces centrales conservatives, lois de Kepler, vitesses cosmiques et Gauss gravitationnel",
            attendu: "Tout modèle astrophysique spécifique est introduit et guidé par l'énoncé.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 24,
  },

  ...buildChimieProgrammes("PC"),
};
