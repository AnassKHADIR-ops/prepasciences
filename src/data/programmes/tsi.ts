import type { TrackProgrammeMap } from "./types";
import { buildChimieProgrammes } from "./chimieShared";

const PDF_TSI1 = "/programmes/programme-tsi-1.pdf";
const LABEL_TSI1 = "Programme Officiel Physique · TSI (1ère année)";
const PDF_TSI2 = "/programmes/programme-tsi-2.pdf";
const LABEL_TSI2 = "Programme Officiel Physique · TSI (2ème année)";

/**
 * Programme officiel détaillé de la filière TSI (1ère et 2ème années).
 * Extrait directement des programmes ministériels officiels :
 * - /public/programmes/programme-tsi-1.pdf
 * - /public/programmes/programme-tsi-2.pdf
 */
export const TSI_PROGRAMMES: TrackProgrammeMap = {
  // ═══════════════════════════════════════════════════════════
  // 1ÈRE ANNÉE — TSI SUP
  // ═══════════════════════════════════════════════════════════

  "elec-sup-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Électronique — Lois générales dans le cadre de l'ARQS",
    reference: "Thème 1 · Partie 1.1",
    volumeHoraire: "2h",
    objectifs: [
      "Définir qualitativement l'ARQS (taille du circuit et fréquence) et appliquer les lois de Kirchhoff.",
      "Maîtriser potentiel, tension, intensité, bilan de puissance et conventions générateur/récepteur.",
    ],
    sections: [
      {
        ref: "1.1",
        titre: "Lois générales dans l'ARQS",
        horaire: "2h",
        items: [
          {
            notion: "Approximation des régimes quasi-stationnaires (ARQS), charge, intensité et loi des nœuds",
            attendu: "Intensité comme débit de charges ; conservation de la charge étendue aux régimes lentement variables.",
          },
          {
            notion: "Potentiel, référence de potentiel, tension, loi des mailles, puissance électrique et caractères générateur/récepteur",
            attendu: "Connaître les ordres de grandeur des intensités et tensions.",
          },
        ],
      },
    ],
    horsProgramme: [
      "La théorie générale des réseaux est hors programme.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 14,
  },

  "elec-sup-ch2": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Électronique — Éléments de circuits linéaires en régime continu ou quasi-permanent",
    reference: "Thème 1 · Partie 1.2",
    volumeHoraire: "8h",
    objectifs: [
      "Modéliser les dipôles R, C, L et sources (libres/contrôlées) et simplifier les circuits par Thévenin–Norton, ponts diviseurs et loi des nœuds en potentiels.",
      "Analyser l'impact des résistances d'entrée et de sortie sur un générateur ou un appareil de mesure.",
    ],
    sections: [
      {
        ref: "1.2",
        titre: "Dipôles modèles, énergies et théorèmes généraux",
        horaire: "8h",
        items: [
          {
            notion: "Modélisation R, C, L, sources indépendantes/liées, associations série/parallèle, ponts diviseurs",
            attendu: "Relations q = C·uC et uL = r·i + L·di/dt affirmées ; caractéristique d'un dipôle (éventuellement non linéaire) et point de fonctionnement.",
          },
          {
            notion: "Résistances d'entrée/sortie, énergie dans C et L, continuité de q et i, équivalence Thévenin–Norton, Millman",
            attendu: "Démontrer la continuité de q(t) et i(t) par des considérations énergétiques.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le théorème de Kennelly est hors programme.",
      "La mémorisation de toute formulation mathématique du théorème de Millman est exclue.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 14,
  },

  "elec-sup-ch3": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Électronique — Régime transitoire (RC, RL, RLC)",
    reference: "Thème 1 · Partie 1.3",
    volumeHoraire: "6h",
    objectifs: [
      "Mettre en équation sous forme canonique les circuits RC, RL et RLC série soumis à un échelon de tension.",
      "Distinguer régime transitoire et régime permanent, réaliser un bilan énergétique et lire un portrait de phase.",
    ],
    sections: [
      {
        ref: "1.3",
        titre: "Circuits du 1er et du 2nd ordre en régime transitoire",
        horaire: "6h",
        items: [
          {
            notion: "Circuits RC, RL et RLC série soumis à un échelon : régime libre, transitoire, permanent, ω₀ et Q",
            attendu: "Ordre de grandeur de la durée du régime transitoire ; analogies avec les oscillateurs mécaniques.",
          },
          {
            notion: "Stockage/dissipation d'énergie, bilan énergétique et lecture de portrait de phase",
            attendu: "Reconnaître le type de régime transitoire à partir du portrait de phase.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : mettre en œuvre la méthode d'Euler pour simuler la réponse d'un système linéaire du premier ordre à une excitation quelconque.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 15,
  },

  "elec-sup-ch4": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Électronique — Régime sinusoïdal forcé (RSF)",
    reference: "Thème 1 · Partie 1.4",
    volumeHoraire: "8h",
    objectifs: [
      "Maîtriser les grandeurs complexes, impédances, diagrammes de Fresnel et la résonance du circuit RLC série.",
      "Établir le bilan de puissance moyenne en RSF et la condition de transfert maximal de puissance (charge adaptée).",
    ],
    sections: [
      {
        ref: "1.4",
        titre: "RSF, impédances complexes, résonance et puissance",
        horaire: "8h",
        items: [
          {
            notion: "Signaux sinusoïdaux, représentation complexe (jω), impédance/admittance et construction de Fresnel",
            attendu: "Lois de Kirchhoff et Millman en complexes ; étude des circuits LC et RLC série (résonance en courant et en tension aux bornes de C).",
          },
          {
            notion: "Puissance instantanée/moyenne, facteur de puissance cos(φ), bilan énergétique et charge adaptée",
            attendu: "Résonance en puissance ; L et C ne dissipent aucune puissance moyenne en RSF.",
          },
        ],
      },
    ],
    horsProgramme: [
      "La notion de puissance réactive et le théorème de Boucherot sont hors programme.",
      "L'analyse quantitative de Fourier est vue en 2ème année TSI.",
    ],
    activitesNumeriques: [
      "Python : mettre en évidence le rôle du facteur de qualité pour l'étude de la résonance en élongation ou en tension.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 15,
  },

  "elec-sup-ch5": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Électronique — Filtrage linéaire",
    reference: "Thème 1 · Partie 1.5",
    volumeHoraire: "6h",
    objectifs: [
      "Analyser une fonction de transfert d'ordre 1 ou 2 (forme canonique, diagramme de Bode, comportements asymptotiques BF/HF).",
      "Choisir un filtre selon un cahier des charges (moyenneur, intégrateur, dérivateur) et comprendre la mise en cascade.",
    ],
    sections: [
      {
        ref: "1.5",
        titre: "Fonction de transfert, diagramme de Bode et filtres d'ordre 1 et 2",
        horaire: "6h",
        items: [
          {
            notion: "Fonction de transfert, gain en dB, phase, Bode, fréquences de coupure à −3 dB, bande passante, Q",
            attendu: "Prévoir les asymptotes avant tout calcul ; passage fonction de transfert ↔ équation différentielle.",
          },
          {
            notion: "Filtres passifs/actifs, caractères moyenneur/intégrateur/dérivateur, filtrage mécanique et mise en cascade",
            attendu: "Intérêt d'une forte impédance d'entrée et faible impédance de sortie ; analogie filtrage mécanique (sismomètre, amortisseur).",
          },
        ],
      },
    ],
    horsProgramme: [
      "La synthèse des filtres est hors programme.",
    ],
    activitesNumeriques: [
      "Python : simuler l'action d'un filtre sur un signal périodique dont le spectre est fourni.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 16,
  },

  "elec-sup-ch6": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Électronique — Amplificateur Linéaire Intégré (ALI / AOP)",
    reference: "Thème 1 · Partie 1.6",
    volumeHoraire: "6h",
    objectifs: [
      "Découvrir l'ALI idéal en régime linéaire (rétroaction négative) et en régime saturé (comparateurs).",
      "Analyser sans dérive calculatoire les montages fondamentaux (inverseur, non-inverseur, suiveur, intégrateur, dérivateur, comparateur à hystérésis).",
    ],
    sections: [
      {
        ref: "1.6",
        titre: "Modèle idéal de l'ALI en régime linéaire et saturé",
        horaire: "6h",
        items: [
          {
            notion: "Symbole, polarisation, caractéristique statique et hypothèses du modèle idéal",
            attendu: "Ordres de grandeur du gain différentiel statique et du temps de réponse.",
          },
          {
            notion: "Régime linéaire : amplificateurs inverseur/non-inverseur, suiveur, dérivateur, intégrateur",
            attendu: "Nécessité d'une rétroaction sur l'entrée inverseuse.",
          },
          {
            notion: "Régime saturé : comparateur simple et comparateur à hystérésis (bistabilité)",
            attendu: "Montage et caractéristique de transfert (l'oscillateur de relaxation est approfondi en TSI 2).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les limitations en tension, en courant, en fréquence (slew-rate) et les défauts réels sont vus exclusivement en TP.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 16,
  },

  "optique-sup-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Optique — Approximation de l'optique géométrique",
    reference: "Thème 2 · Partie 2.1",
    volumeHoraire: "6h",
    objectifs: [
      "Introduire l'optique géométrique à partir d'une approche descriptive de la diffraction (θ ≈ λ/d) et des sources lumineuses.",
      "Appliquer les lois de Snell-Descartes au prisme et à la fibre optique à saut d'indice.",
    ],
    sections: [
      {
        ref: "2.1",
        titre: "Lumière, diffraction qualitative, Snell-Descartes, prisme et fibre",
        horaire: "6h",
        items: [
          {
            notion: "Aspects particulaire (énergie d'un photon) et ondulatoire ; sources lumineuses et spectre ; indice d'un milieu LHI",
            attendu: "Relier couleur et longueur d'onde dans le vide ; diffraction à l'infini descriptive (θ ≈ λ/d).",
          },
          {
            notion: "Rayon lumineux, lois de Snell-Descartes (réflexion totale), prisme (minimum de déviation) et fibre à saut d'indice",
            attendu: "Cône d'acceptance et dispersion intermodale de la fibre optique (distance de brouillage).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le dioptre sphérique est hors programme.",
      "Aucune connaissance sur les mécanismes d'émission des sources n'est exigible.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 17,
  },

  "optique-sup-ch2": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Optique — Formation des images (Gauss) & Dispositifs optiques",
    reference: "Thème 2 · Parties 2.2 & 2.3",
    volumeHoraire: "10h",
    objectifs: [
      "Maîtriser la construction des images et les relations de conjugaison pour lentilles sphériques minces, miroir plan et miroirs sphériques.",
      "Modéliser l'œil, l'appareil photographique et la lunette astronomique.",
    ],
    sections: [
      {
        ref: "2.2",
        titre: "Formation des images dans les conditions de Gauss",
        horaire: "6h",
        items: [
          {
            notion: "Stigmatisme, aplanétisme, miroir plan, conditions de Gauss",
            attendu: "Relier les conditions de Gauss aux caractéristiques d'un détecteur.",
          },
          {
            notion: "Lentilles sphériques minces et miroirs sphériques : conjugaison et grandissements",
            attendu: "Condition D ≥ 4f' pour une lentille convergente ; formules des miroirs sphériques fournies.",
          },
        ],
      },
      {
        ref: "2.3",
        titre: "Modèles de quelques dispositifs optiques",
        horaire: "4h",
        items: [
          {
            notion: "Œil (accommodation, résolution), appareil photographique (profondeur de champ, diaphragme, capteur) et lunette astronomique",
            attendu: "Lunette afocale (objectif + oculaire, grossissement) ; aucune question sur la physiologie de l'œil.",
          },
        ],
      },
    ],
    horsProgramme: [
      "L'étude générale des systèmes centrés, les systèmes catadioptriques et la formule de Gullstrand sont hors programme.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 18,
  },

  "meca-sup-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Mécanique — Description et paramétrage du mouvement d'un point",
    reference: "Thème 3 · Partie 3.1",
    volumeHoraire: "8h",
    objectifs: [
      "Maîtriser les coordonnées cartésiennes, cylindriques (polaires), sphériques et le repère de Frenet.",
      "Exploiter des mouvements usuels (accélération constante, sinusoïdal, circulaire, hélicoïdal en exercice).",
    ],
    sections: [
      {
        ref: "3.1",
        titre: "Cinématique du point matériel",
        horaire: "8h",
        items: [
          {
            notion: "Espace/temps classiques, référentiel vs repère, systèmes de coordonnées cartésiennes, cylindriques et sphériques",
            attendu: "Déplacement élémentaire, vitesse et accélération en cartésiennes et cylindriques ; position et vitesse en sphériques.",
          },
          {
            notion: "Repère de Frenet (trajectoire plane) : abscisse curviligne et rayon de courbure",
            attendu: "Mouvement hélicoïdal traitable en exercice.",
          },
        ],
      },
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 19,
  },

  "meca-sup-ch2": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Mécanique — Dynamique du point matériel & Lois de Newton",
    reference: "Thème 3 · Partie 3.2",
    volumeHoraire: "6h",
    objectifs: [
      "Appliquer les lois de Newton en référentiel galiléen (pesanteur avec/sans frottement fluide, pendule élastique et simple).",
      "Étudier le mouvement d'une particule chargée dans des champs E et B uniformes et stationnaires.",
    ],
    sections: [
      {
        ref: "3.2",
        titre: "Lois de Newton, frottements fluides et particules chargées",
        horaire: "6h",
        items: [
          {
            notion: "Quatre interactions fondamentales, point matériel, quantité de mouvement, lois de Newton et bilan des forces",
            attendu: "Chute libre et avec frottement fluide (vitesse limite, adimensionnement), pendule élastique et pendule simple.",
          },
          {
            notion: "Mouvement d'une particule chargée dans E et B uniformes et stationnaires",
            attendu: "Justifier en ordre de grandeur que le poids est négligeable devant la force électromagnétique.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les systèmes ouverts à masse variable (fusée…) sont hors programme en 1ère année.",
      "Les lois de frottement solide de Coulomb sont étudiées en TSI 2ème année (Mécanique du solide).",
    ],
    activitesNumeriques: [
      "Python : tracer la trajectoire d'une chute avec frottements fluides.",
      "Python : résoudre numériquement l'équation différentielle non linéaire du pendule simple (non-isochronisme).",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 20,
  },

  "meca-sup-ch3": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Mécanique — Puissance, travail et énergie d'un point matériel",
    reference: "Thème 3 · Partie 3.3",
    volumeHoraire: "5h",
    objectifs: [
      "Appliquer les théorèmes de l'énergie/puissance cinétique et de l'énergie mécanique.",
      "Exploiter un diagramme d'énergie potentielle pour déterminer équilibres, stabilité et petits mouvements.",
    ],
    sections: [
      {
        ref: "3.3",
        titre: "Approche énergétique de la dynamique",
        horaire: "5h",
        items: [
          {
            notion: "Puissance/travail d'une force, TEC/TPC, force conservative, énergies potentielles et intégrale première",
            attendu: "Énergies potentielles de pesanteur, gravitationnelle, coulombienne et élastique ; équilibres et stabilité sur graphe Ep(x).",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : tracer le diagramme énergétique Em = Ec + Ep pour un système conservatif.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 21,
  },

  "meca-sup-ch4": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Mécanique — Oscillateur linéaire à un degré de liberté",
    reference: "Thème 3 · Partie 3.4",
    volumeHoraire: "6h",
    objectifs: [
      "Étudier l'oscillateur amorti libre et en régime sinusoïdal forcé (résonances en élongation et en vitesse).",
      "Réaliser le bilan énergétique, lire un portrait de phase et exploiter l'analogie avec le RLC série.",
    ],
    sections: [
      {
        ref: "3.4",
        titre: "Oscillateur harmonique libre, amorti et forcé",
        horaire: "6h",
        items: [
          {
            notion: "Forme canonique, amortissement, facteur de qualité, résonance en élongation/vitesse et bilan énergétique",
            attendu: "Analogies formelles et comportementales avec le dipôle RLC série ; lecture et interprétation d'un portrait de phase donné.",
          },
        ],
      },
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 21,
  },

  "meca-sup-ch5": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Mécanique — Théorème du moment cinétique",
    reference: "Thème 3 · Partie 3.5",
    volumeHoraire: "4h",
    objectifs: [
      "Définir et calculer moment cinétique et moment d'une force (point fixe, axe orienté, bras de levier).",
      "Appliquer le théorème du moment cinétique et sa conservation (application au pendule simple).",
    ],
    sections: [
      {
        ref: "3.5",
        titre: "Théorème du moment cinétique du point",
        horaire: "4h",
        items: [
          {
            notion: "Moment cinétique et moment d'une force (point fixe et axe orienté avec bras de levier)",
            attendu: "Théorème du moment cinétique, conservation et comparaison des méthodes sur le pendule simple.",
          },
        ],
      },
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 22,
  },

  "meca-sup-ch6": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Mécanique — Mouvements dans un champ de forces centrales conservatives",
    reference: "Thème 3 · Partie 3.6",
    volumeHoraire: "6h",
    objectifs: [
      "Exploiter conservation du moment cinétique, loi des aires et énergie potentielle effective en interaction gravitationnelle.",
      "Maîtriser les lois de Kepler, les orbites circulaires/elliptiques, le satellite géostationnaire et les vitesses cosmiques.",
    ],
    sections: [
      {
        ref: "3.6",
        titre: "Forces centrales conservatives et mouvement newtonien",
        horaire: "6h",
        items: [
          {
            notion: "Force centrale, mouvement plan, loi des aires, énergie potentielle effective (gravitation) et états liés/libres",
            attendu: "Lois de Kepler, trajectoires circulaires et elliptiques (Em et demi-grand axe), satellite géostationnaire et vitesses cosmiques (orbite basse, libération).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les formules de Binet, le vecteur excentricité et les invariants de Laplace / Runge-Lenz ne sont pas exigibles.",
    ],
    noteFiliere: "En TSI 1, l'interaction coulombienne et la diffusion de Rutherford sont traitées uniquement en exercice.",
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 22,
  },

  "meca-sup-ch7": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Mécanique — Dynamique du point dans un référentiel non galiléen",
    reference: "Thème 3 · Partie 3.7",
    volumeHoraire: "6h",
    objectifs: [
      "Appliquer les lois de composition des vitesses/accélérations et écrire la dynamique en référentiel en translation ou rotation uniforme.",
      "Définir le poids d'un point matériel et évaluer le caractère galiléen approché des référentiels usuels.",
    ],
    sections: [
      {
        ref: "3.7",
        titre: "Changement de référentiel et forces d'inertie",
        horaire: "6h",
        items: [
          {
            notion: "Composition des vitesses et accélérations (entraînement, Coriolis) pour translation et rotation uniforme",
            attendu: "Forces d'inertie, énergie potentielle d'entraînement, référentiels usuels (Copernic, Kepler, géocentrique, terrestre) et définition du poids.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Spécificité TSI : les conséquences de la rotation de la Terre sur le mouvement relatif d'un point matériel (déviation vers l'Est, pendule de Foucault) ainsi que l'effet de marée sont HORS PROGRAMME en TSI.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 22,
  },

  "thermo-sup-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Thermodynamique — Descriptions microscopique et macroscopique à l'équilibre",
    reference: "Thème 4 · Partie 4.1",
    volumeHoraire: "6h",
    objectifs: [
      "Relier grandeurs microscopiques et macroscopiques (pression et température cinétiques du gaz parfait).",
      "Maîtriser variables d'état, gaz parfait, phase condensée, gaz réel et coefficients thermoélastiques α, β, χT.",
    ],
    sections: [
      {
        ref: "4.1",
        titre: "Système thermodynamique à l'équilibre",
        horaire: "6h",
        items: [
          {
            notion: "Échelles (micro, méso, macro), vitesse quadratique moyenne, pression cinétique (admise) et température cinétique",
            attendu: "Gaz parfait monoatomique (3/2 kBT) et diatomique (5/2 kBT) ; équations d'état (GP, phase condensée, gaz réel) et coefficients α, β, χT.",
          },
        ],
      },
    ],
    horsProgramme: [
      "La loi de distribution des vitesses et le théorème du viriel sont hors programme.",
      "En TSI 1, l'expression de la pression cinétique est admise.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 24,
  },

  "thermo-sup-ch2": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Thermodynamique — Éléments de statique des fluides",
    reference: "Thème 4 · Partie 4.2",
    volumeHoraire: "4h",
    objectifs: [
      "Établir l'équation fondamentale de la statique des fluides (fluide incompressible et atmosphère isotherme) et appliquer le théorème d'Archimède.",
    ],
    sections: [
      {
        ref: "4.2",
        titre: "Statique des fluides en référentiel galiléen",
        horaire: "4h",
        items: [
          {
            notion: "Forces de pression, équation fondamentale de la statique des fluides (liquide incompressible, atmosphère isotherme) et poussée d'Archimède (admise)",
            attendu: "Justifier par ordre de grandeur l'uniformité usuelle de la pression dans un gaz.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : étudier les variations de température et de pression dans l'atmosphère.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 24,
  },

  "thermo-sup-ch3": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Thermodynamique — Premier principe pour un système fermé",
    reference: "Thème 4 · Partie 4.3",
    volumeHoraire: "6h",
    objectifs: [
      "Effectuer des bilans d'énergie interne U et d'enthalpie H pour un gaz parfait ou une phase condensée peu compressible.",
      "Étudier le travail des forces de pression (Clapeyron) et les détentes de Joule–Gay-Lussac et Joule–Thomson.",
    ],
    sections: [
      {
        ref: "4.3",
        titre: "Premier principe, U, H et détentes",
        horaire: "6h",
        items: [
          {
            notion: "Transformations (isochore, monobare, isotherme, adiabatique, réversible/quasi-statique), travail et transferts thermiques",
            attendu: "Premier principe ΔU + ΔEm = Qe + W, fonctions U et H, capacités Cv et Cp, lois de Joule et détentes de Joule–Gay-Lussac / Joule–Thomson.",
          },
        ],
      },
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 25,
  },

  "thermo-sup-ch4": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Thermodynamique — Deuxième principe pour un système fermé",
    reference: "Thème 4 · Partie 4.4",
    volumeHoraire: "6h",
    objectifs: [
      "Établir des bilans d'entropie ΔS = Se + Sc et relier la création d'entropie aux causes d'irréversibilité.",
      "Appliquer l'entropie du gaz parfait (lois de Laplace), des phases condensées et le troisième principe.",
    ],
    sections: [
      {
        ref: "4.4",
        titre: "Entropie, irréversibilité et lois de Laplace",
        horaire: "6h",
        items: [
          {
            notion: "Entropie S, bilan entropique ΔS = Se + Sc, identités thermodynamiques, entropie du GP (lois de Laplace) et phase condensée",
            attendu: "Applications aux détentes de Joule–Gay-Lussac et Joule–Thomson ; troisième principe affirmé comme référence.",
          },
        ],
      },
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 26,
  },

  "thermo-sup-ch5": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année (+ Spé TSI 5.2)",
    themeOfficiel: "Thermodynamique — Machines thermiques (TSI 1) & Thermodynamique industrielle (TSI 2)",
    reference: "TSI 1 Partie 4.5 (4h) + TSI 2 Partie 5.2 (6h)",
    volumeHoraire: "4h (Sup) + 6h (Spé)",
    objectifs: [
      "En TSI 1 : maîtriser les machines dithermes cycliques (moteur, frigo, PAC), diagrammes (P, v) et (T, s), rendement/efficacité et théorème de Carnot.",
      "En TSI 2 : prolonger vers les fluides en écoulement permanent (Bernoulli, pertes de charge, compresseur, turbine, échangeur, détendeur, diagramme de Mollier).",
    ],
    sections: [
      {
        ref: "TSI 1 · 4.5",
        titre: "Machines dithermes cycliques (1ère année)",
        horaire: "4h",
        items: [
          {
            notion: "Moteur thermique, machine frigorifique, pompe à chaleur, théorème de Carnot, diagrammes de Clapeyron et isentropique",
            attendu: "Impossibilité du moteur monotherme cyclique ; ordres de grandeur des rendements réels.",
          },
        ],
      },
      {
        ref: "TSI 2 · 5.2",
        titre: "Fluides en écoulement permanent et cycles industriels (2ème année)",
        horaire: "6h",
        items: [
          {
            notion: "Relation de Bernoulli, pertes de charge, principes industriels Δh + Δec + Δ(gz) = wi + qe et diagrammes (T,s) & (P,h)",
            attendu: "Compresseur/turbine calorifugés, échangeur thermique, détendeur isenthalpique et cycles industriels avec ou sans changement d'état.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Toute formulation locale de la mécanique des fluides (équations d'Euler et de Navier-Stokes) et la notion de travail de transvasement sont hors programme en TSI.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 26,
  },

  "thermo-sup-ch6": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année (Spécificité TSI)",
    themeOfficiel: "Thermodynamique — Diagramme de phase des fluides réels purs",
    reference: "TSI 2 · Thème 5 · Partie 5.1",
    volumeHoraire: "6h (en 2ème année TSI)",
    objectifs: [
      "En TSI, le changement de phase d'un corps pur est étudié au programme de 2ème année (TSI 2, partie 5.1) avec l'enthalpie libre G et le potentiel chimique.",
      "Exploiter les diagrammes (P, T), de Clapeyron (P, v), entropique (T, s) et enthalpique (P, h) des frigoristes.",
    ],
    sections: [
      {
        ref: "TSI 2 · 5.1",
        titre: "Changement de phase, enthalpie libre G et diagrammes réels",
        horaire: "6h",
        items: [
          {
            notion: "Enthalpie libre G, identités thermodynamiques à composition variable, potentiel chimique et condition d'équilibre",
            attendu: "Diagramme (P, T), point triple, point critique, enthalpies/entropies de transition Δh₁₂(T) = T·Δs₁₂(T).",
          },
          {
            notion: "Équilibre liquide-vapeur : diagrammes (P, v), (T, s), (P, h), courbe de saturation, titre en vapeur et règle des moments",
            attendu: "Lire et exploiter un diagramme thermodynamique réel pour déterminer une grandeur physique.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Spécificité TSI : la formule de Clapeyron est explicitement HORS PROGRAMME en TSI !",
      "Toute étude générale de la notion de potentiel thermodynamique est hors programme.",
    ],
    noteFiliere: "Attention TSI : contrairement à MPSI/PCSI où ce chapitre est en Sup avec la formule de Clapeyron, en TSI il est au programme de 2ème année (sans formule de Clapeyron mais avec enthalpie libre G et diagrammes T-s / P-h).",
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 21,
  },

  "em-sup-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Électromagnétisme — Champ/potentiel électrostatiques & Dipôle électrostatique",
    reference: "Thème 5 · Parties 5.1 & 5.2",
    volumeHoraire: "12h",
    objectifs: [
      "Maîtriser symétries/invariances, théorème de Gauss (et analogie gravitationnelle), potentiel électrostatique et condensateur plan.",
      "Définir le dipôle électrostatique et étudier son comportement dans un champ extérieur uniforme.",
    ],
    sections: [
      {
        ref: "5.1",
        titre: "Champ et potentiel électrostatiques",
        horaire: "8h",
        items: [
          {
            notion: "Loi de Coulomb, distributions (ρ, σ, λ), symétries, E = −grad(V), topographie et théorème de Gauss (admis)",
            attendu: "Segment fini, disque, fil/plan illimités, cylindre surfacique, sphère volumique ; condensateur plan et énergie.",
          },
        ],
      },
      {
        ref: "5.2",
        titre: "Dipôle électrostatique (limité en TSI 1)",
        horaire: "4h",
        items: [
          {
            notion: "Modèle du doublet rigide, moment dipolaire, action d'un champ extérieur uniforme (couple) et énergie potentielle",
            attendu: "Ordres de grandeur du moment dipolaire microscopique.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Spécificité TSI 1 : tout calcul de potentiel électrostatique et de champ électrostatique créés par un dipôle électrostatique est HORS PROGRAMME !",
      "L'angle solide, les relations de passage en Sup et le calcul des forces sur les conducteurs à partir de l'énergie électrostatique sont hors programme.",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 27,
  },

  "em-sup-ch2": {
    status: "in_programme",
    filiereLabel: "TSI · 1ère année",
    themeOfficiel: "Électromagnétisme — Champ magnétostatique & Dipôle magnétique",
    reference: "Thème 5 · Parties 5.3 & 5.4",
    volumeHoraire: "12h",
    objectifs: [
      "Déterminer le champ magnétostatique B par analyse des symétries (caractère axial), loi de Biot-Savart et théorème d'Ampère.",
      "Modéliser un dipôle magnétique / aimant et étudier ses positions d'équilibre dans un champ extérieur.",
    ],
    sections: [
      {
        ref: "5.3",
        titre: "Champ magnétostatique",
        horaire: "8h",
        items: [
          {
            notion: "Distributions de courant, loi de Biot-Savart (segment, fil, spire, solénoïde sur l'axe), conservation du flux et théorème d'Ampère",
            attendu: "Applications d'Ampère : fil rectiligne infini, nappe infinie, solénoïde infini et mise en évidence de la discontinuité.",
          },
        ],
      },
      {
        ref: "5.4",
        titre: "Dipôle magnétique (limité en TSI 1)",
        horaire: "4h",
        items: [
          {
            notion: "Modèle de la spire circulaire, moment magnétique, actions d'un champ extérieur uniforme (et force admise si non uniforme)",
            attendu: "Positions d'équilibre et stabilité ; analogie avec un aimant permanent.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Spécificité TSI 1 : tout calcul de champ magnétostatique créé par un dipôle magnétique est HORS PROGRAMME !",
      "Le potentiel vecteur est hors programme en 1ère année (vu en TSI 2).",
    ],
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 28,
  },

  // ═══════════════════════════════════════════════════════════
  // 2ÈME ANNÉE — TSI SPÉ
  // ═══════════════════════════════════════════════════════════

  "elec-spe-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Électronique — Traitement d'un signal périodique par un système linéaire",
    reference: "Thème 1 · Partie 1.1",
    volumeHoraire: "4h",
    objectifs: [
      "Exploiter un développement en série de Fourier fourni pour prévoir la réponse d'un filtre linéaire d'ordre 1 ou 2.",
      "Illustrer quantitativement les caractères intégrateur et dérivateur dans un domaine limité de fréquences.",
    ],
    sections: [
      {
        ref: "1.1",
        titre: "Analyse spectrale et filtrage d'un signal périodique",
        horaire: "4h",
        items: [
          {
            notion: "Théorème de Fourier, spectre, valeur moyenne/efficace, fondamental et harmoniques",
            attendu: "Relier représentations temporelle et fréquentielle ; rôle des harmoniques dans la forme du signal.",
          },
          {
            notion: "Effet d'un filtre d'ordre 1 ou 2 (passe-bas, passe-haut, passe-bande) et caractères intégrateur/dérivateur",
            attendu: "Exploitation de la fonction de transfert et comparaison en TP avec l'analyse harmonique numérique.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Aucune connaissance particulière sur les diodes et diodes Zener ne peut être exigée.",
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 13,
  },

  "elec-spe-ch2": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Électronique — Oscillateurs permanents, Électronique numérique & Modulation AM",
    reference: "Thème 1 · Parties 1.2, 1.3 & 1.4",
    volumeHoraire: "12h",
    objectifs: [
      "Étudier les oscillateurs quasi-sinusoïdaux et de relaxation (signaux carrés et triangulaires, fréquence et rapport cyclique).",
      "Maîtriser la chaîne numérique (CAN, Nyquist-Shannon, repliement, filtrage numérique, CNA) et la modulation/démodulation AM.",
    ],
    sections: [
      {
        ref: "1.2",
        titre: "Oscillateurs électroniques permanents",
        horaire: "4h",
        items: [
          {
            notion: "Oscillateur quasi-sinusoïdal (filtre d'ordre 2 + amplificateur) et oscillateur de relaxation (intégrateur + comparateur à hystérésis)",
            attendu: "Conditions d'auto-oscillation et de démarrage, rôle des non-linéarités ; signaux carrés/triangulaires, fréquence et rapport cyclique.",
          },
        ],
      },
      {
        ref: "1.3–1.4",
        titre: "Électronique numérique & Modulation / Démodulation d'amplitude",
        horaire: "8h",
        items: [
          {
            notion: "Échantillonnage, quantification, codage, Nyquist-Shannon, repliement de spectre, filtrage numérique (CAN/CNA)",
            attendu: "Approche exclusivement expérimentale et comparative filtre analogique vs numérique.",
          },
          {
            notion: "Multiplieur analogique, modulation AM (taux de modulation, spectre) et démodulation (détection d'enveloppe & synchrone)",
            attendu: "Ordres de grandeur des fréquences AM/FM/mobile ; non-linéarité du multiplieur et influence du taux de modulation.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : simuler l'évolution temporelle d'un signal généré par un oscillateur.",
      "Python : réaliser le filtrage numérique d'un signal issu d'une acquisition et montrer la limitation liée à l'échantillonnage.",
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 14,
  },

  "em-spe-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Électromagnétisme — Formulation locale en régime statique",
    reference: "Thème 3 · Partie 3.1",
    volumeHoraire: "4h",
    objectifs: [
      "Relier lois locales et intégrales en régime statique (Gauss, Ampère, potentiel vecteur A, équations de Poisson et Laplace).",
    ],
    sections: [
      {
        ref: "3.1",
        titre: "Lois locales statiques et potentiel vecteur",
        horaire: "4h",
        items: [
          {
            notion: "Lois locales statiques, potentiel vecteur A, équations de Poisson et de Laplace",
            attendu: "Non-unicité des potentiels ; méthode numérique fournie pour résoudre l'équation de Laplace.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les vecteurs excitation électrique D et excitation magnétique H sont exclus en TSI.",
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 18,
  },

  "em-spe-ch2": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Électromagnétisme — Équations de Maxwell, Potentiels retardés & Énergie EM",
    reference: "Thème 3 · Parties 3.4 & 3.5",
    volumeHoraire: "8h",
    objectifs: [
      "Maîtriser les équations de Maxwell, la jauge de Lorentz, les potentiels retardés (admis), l'ARQP et les relations de passage.",
      "Établir des bilans d'énergie électromagnétique (loi d'Ohm locale phénoménologique, vecteur et identité de Poynting).",
    ],
    sections: [
      {
        ref: "3.4–3.5",
        titre: "Maxwell, jauge de Lorentz et identité de Poynting",
        horaire: "8h",
        items: [
          {
            notion: "Conservation de la charge, équations de Maxwell, potentiels (A, V), jauge de Lorentz, potentiels retardés (admis) et ARQP",
            attendu: "Relations de passage admises pour les modélisations surfaciques.",
          },
          {
            notion: "Loi d'Ohm locale, densité de puissance Joule, densité d'énergie EM, vecteur et identité de Poynting",
            attendu: "Modèle microscopique de la loi d'Ohm non exigible.",
          },
        ],
      },
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 19,
  },

  "em-induction-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Électromagnétisme — Laplace, Effet Hall, Induction & Convertisseurs électromécaniques",
    reference: "Thème 3 · Parties 3.2 & 3.3",
    volumeHoraire: "12h",
    objectifs: [
      "Maîtriser forces de Laplace, effet Hall, flux coupé / théorème de Maxwell, loi de Faraday et loi de Lenz.",
      "Analyser la conversion électromécanique (rails, freinage/Foucault, haut-parleur, MCC, machine synchrone/asynchrone, transformateur parfait).",
    ],
    sections: [
      {
        ref: "3.2",
        titre: "Action d'un champ magnétique sur un courant",
        horaire: "4h",
        items: [
          {
            notion: "Force de Lorentz, effet Hall, force/moment de Laplace, flux coupé et théorème de Maxwell",
            attendu: "Rails de Laplace, spire rectangulaire en rotation, aimant dans B uniforme et champ magnétique tournant.",
          },
        ],
      },
      {
        ref: "3.3",
        titre: "Induction électromagnétique et conversion électromécanique",
        horaire: "8h",
        items: [
          {
            notion: "Lois de Faraday et Lenz, production/transport d'énergie, rails de Laplace, freinage par courants de Foucault, haut-parleur, MCC à entrefer plan",
            attendu: "Auto-induction, mutuelle induction en RSF, transformateur de tension parfait et énergie magnétique de deux circuits couplés.",
          },
          {
            notion: "Convertisseurs électromécaniques : MCC, machine synchrone et machine asynchrone",
            attendu: "Description qualitative des principes, pilotage, avantages/inconvénients et bilan énergétique.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le calcul des actions mécaniques à partir du flux ou de l'énergie magnétique est hors programme.",
      "L'expression de l'énergie magnétique en fonction de j et A est hors programme.",
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 18,
  },

  "em-materiaux-ch2": {
    status: "hors_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Milieux ferromagnétiques & Hystérésis",
    reference: "Hors programme officiel en Physique TSI (vecteur H exclu)",
    objectifs: [
      "En Physique TSI 2ème année, les vecteurs excitation électrique D et excitation magnétique H sont explicitement exclus.",
      "Seul le transformateur de tension parfait (couplage par inductance mutuelle) figure dans la partie 3.3 du programme de Physique TSI 2.",
    ],
    sections: [
      {
        ref: "3.",
        titre: "Périmètre officiel TSI",
        items: [
          {
            notion: "Vecteurs D et H, cycles d'hystérésis magnétiques",
            attendu: "Exclus du programme officiel de Physique TSI (page 17 du BO TSI 2) ; réservés à la filière PSI (ou au génie électrique).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Vecteur excitation magnétique H, aimantation M et calculs de circuits magnétiques en Physique TSI.",
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 17,
  },

  "em-ondes-lignes-ch3": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Physique des ondes — Ondes EM dans le vide & Réflexion sur conducteur parfait",
    reference: "Thème 4 · Parties 4.1 & 4.2",
    volumeHoraire: "12h",
    objectifs: [
      "Étudier la propagation d'une onde plane électromagnétique dans le vide (structure, énergie, polarisation, dispersion).",
      "Maîtriser la réflexion sous incidence normale sur un conducteur parfait et les modes stationnaires en cavité 1D.",
    ],
    sections: [
      {
        ref: "4.1–4.2",
        titre: "Propagation dans le vide et réflexion sur conducteur parfait",
        horaire: "12h",
        items: [
          {
            notion: "Équation de d'Alembert, OPPH dans le vide, domaines spectraux, polarisation rectiligne/circulaire, vitesse de phase et de groupe",
            attendu: "Extension possible à l'effet de peau ou au plasma en exercice guidé.",
          },
          {
            notion: "Réflexion normale sur un conducteur parfait, courants surfaciques et cavités 1D (séparation des variables)",
            attendu: "Condition de quantification des modes stationnaires.",
          },
        ],
      },
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 20,
  },

  "ondes-spe-ch1": {
    status: "hors_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Propagation des ondes mécaniques et sonores",
    reference: "Exclu en TSI 2 (Thème 4 consacré aux ondes électromagnétiques)",
    objectifs: [
      "En TSI 2ème année, le programme officiel stipule explicitement : « Toute étude de propagation d'ondes mécaniques (corde vibrante ou onde sonore) est exclue. »",
      "Les notions d'onde plane progressive harmonique (OPPH), vitesse de phase/groupe et ondes stationnaires en cavité 1D sont en revanche exigibles dans le cadre des ondes électromagnétiques (Thème 4, parties 4.1 et 4.2).",
    ],
    sections: [
      {
        ref: "4.1–4.2",
        titre: "Ce qui est exigible en TSI 2 dans le thème Ondes",
        horaire: "12h (Ondes EM)",
        items: [
          {
            notion: "Ondes électromagnétiques dans le vide : équation de d'Alembert, OPPH, polarisation, dispersion (vφ, vg)",
            attendu: "Exigible en TSI 2 (pages 20–21 du programme officiel).",
          },
          {
            notion: "Réflexion normale sur conducteur parfait et modes d'onde stationnaire en cavité 1D",
            attendu: "Méthode de séparation des variables et quantification des modes.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Toute étude de propagation d'ondes mécaniques (corde vibrante ou onde sonore) est explicitement exclue du programme TSI 2.",
    ],
    noteFiliere: "En TSI, utilisez ce chapitre uniquement pour revoir le formalisme général (d'Alembert, OPPH, ondes stationnaires) et concentrez vos exercices sur les ondes électromagnétiques.",
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 20,
  },

  "optique-spe-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Optique — Modèle scalaire, Interférences non localisées (Young) & Réseau plan par transmission",
    reference: "Thème 6 · Parties 6.1, 6.2 & 6.3",
    volumeHoraire: "12h",
    objectifs: [
      "Maîtriser le modèle scalaire (chemin optique, Malus-Dupin) et les interférences non localisées (trous d'Young, formule de Fresnel).",
      "Étudier le réseau plan par transmission (relation fondamentale, diffraction qualitative, pouvoir dispersif et critère de Rayleigh).",
    ],
    sections: [
      {
        ref: "6.1–6.2",
        titre: "Modèle scalaire & Interférences non localisées (Trous d'Young)",
        horaire: "8h",
        items: [
          {
            notion: "Modèle scalaire, chemin optique, Malus-Dupin (admis), trains d'ondes, formule de Fresnel et contraste",
            attendu: "Trous d'Young ponctuels (franges non localisées) et perte de contraste par élargissement angulaire de la source (Δp ≥ 1/2).",
          },
        ],
      },
      {
        ref: "6.3",
        titre: "Étude du réseau plan par transmission",
        horaire: "4h",
        items: [
          {
            notion: "Superposition de N ondes cohérentes, relation fondamentale des réseaux et largeur des pics 2π/N",
            attendu: "Diffraction qualitative (θ ≈ λ/d), minimum de déviation, dispersion, pouvoir dispersif et critère de Rayleigh.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Spécificité TSI : l'interféromètre de Michelson (interférences localisées) n'est PAS au programme de TSI !",
      "Aucune connaissance sur un diviseur du front d'onde autre que les trous d'Young n'est exigible ; l'étude générale de la cohérence et le calcul analytique de l'intensité du réseau sont hors programme.",
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 24,
  },

  "thermo-spe-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Thermodynamique — Transfert d'énergie par conduction thermique",
    reference: "Thème 5 · Partie 5.3",
    volumeHoraire: "4h",
    objectifs: [
      "Établir l'équation de la diffusion thermique 1D en coordonnées cartésiennes (loi de Fourier, bilan énergétique).",
      "Maîtriser la résistance thermique en régime permanent (analogie électrique) et la loi de Newton aux interfaces.",
    ],
    sections: [
      {
        ref: "5.3",
        titre: "Conduction thermique dans les solides",
        horaire: "4h",
        items: [
          {
            notion: "Modes de transfert, flux thermique, loi de Fourier et équation de la diffusion thermique (avec ou sans source)",
            attendu: "Établissement limité aux problèmes 1D en coordonnées cartésiennes (généralisation admise) ; analyse dimensionnelle (τ et L).",
          },
          {
            notion: "Régime permanent, résistance thermique (barreau rectiligne 1D exigible), analogie électrique et loi de Newton φ = h(Tp − Tf)",
            attendu: "Continuité du flux thermique et de la température pour un contact thermique parfait.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Toute modélisation microscopique de la loi de Fourier est hors programme.",
      "Toute notion de thermodynamique statistique et l'étude du rayonnement du corps noir sont hors programme en TSI.",
    ],
    activitesNumeriques: [
      "Python : résoudre l'équation de la diffusion thermique 1D par différences finies (méthode d'Euler explicite).",
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 24,
  },

  "meca-solide-ch1": {
    status: "in_programme",
    filiereLabel: "TSI · 2ème année",
    themeOfficiel: "Mécanique du solide — Cinématique, Contact (Coulomb), Dynamique & Système déformable",
    reference: "Thème 2 · Mécanique du solide",
    volumeHoraire: "14h",
    objectifs: [
      "Étudier le mouvement d'un solide en translation (avec lois de Coulomb) ou en rotation autour d'un axe fixe (théorème d'Huygens, TMC scalaire, TEC).",
      "Prendre en compte le travail des forces intérieures dans le cas d'un système déformable (tabouret d'inertie).",
    ],
    sections: [
      {
        ref: "2.",
        titre: "Cinématique, efforts de contact et dynamique du solide",
        horaire: "14h",
        items: [
          {
            notion: "Solide vs système déformable, centre de masse, translation et rotation autour d'un axe fixe",
            attendu: "Lois de Coulomb relatives au frottement de glissement (translation uniquement : équilibre, mise en mouvement, freinage) ; liaison pivot.",
          },
          {
            notion: "Résultante cinétique, moment d'inertie, théorème d'Huygens (énoncé utilisé sans démonstration), TMC scalaire et TEC",
            attendu: "Pendule pesant (portrait de phase, bifurcation, non-isochronisme), notions sur moteurs/freins rotatifs et bilan énergétique d'un système déformable (tabouret d'inertie).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les théorèmes de Guldin, l'opérateur d'inertie, la démonstration du théorème d'Huygens et tout calcul d'intégrale de moment d'inertie sont hors programme.",
      "Les frottements de roulement/pivotement, l'équilibrage statique/dynamique et les mouvements à plus d'un degré de liberté de rotation sont hors programme.",
    ],
    pdfUrl: PDF_TSI2,
    pdfLabel: LABEL_TSI2,
    pdfPage: 15,
  },

  "astro-ch1": {
    status: "approfondissement",
    filiereLabel: "TSI · Approfondissement Concours",
    themeOfficiel: "Prolongement — Gravitation, Forces centrales & Théorème de Gauss gravitationnel",
    reference: "S'appuie sur TSI 1 · 3.6 (Forces centrales) & 5.1 (Gauss gravitationnel)",
    objectifs: [
      "Réinvestir les lois de Kepler, le théorème de Gauss gravitationnel et les vitesses cosmiques dans des sujets de synthèse.",
    ],
    sections: [
      {
        ref: "TSI 1 · 3.6 & 5.1",
        titre: "Socle officiel TSI mobilisé",
        items: [
          {
            notion: "Forces centrales conservatives, lois de Kepler, satellite géostationnaire, vitesses cosmiques et Gauss gravitationnel",
            attendu: "Équivalence gravitationnelle d'un astre sphérique à une masse ponctuelle.",
          },
        ],
      },
    ],
    noteFiliere: "Approfondissement concours : les modèles d'astrophysique avancée sont toujours introduits et guidés par l'énoncé.",
    pdfUrl: PDF_TSI1,
    pdfLabel: LABEL_TSI1,
    pdfPage: 22,
  },

  ...buildChimieProgrammes("TSI"),
};
