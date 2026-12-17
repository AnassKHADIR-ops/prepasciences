import type { TrackProgrammeMap } from "./types";
import { buildChimieProgrammes } from "./chimieShared";

const PDF_MPSI = "/programmes/programme-mpsi-1.pdf";
const LABEL_MPSI = "Programme Officiel Physique · MPSI (1ère année)";
const PDF_MP = "/programmes/programme-mp-2.pdf";
const LABEL_MP = "Programme Officiel Physique · MP (2ème année)";

/**
 * Programme officiel détaillé de la filière MP / MP* (MPSI Sup + MP Spé).
 * Extrait directement des programmes ministériels officiels :
 * - /public/programmes/programme-mpsi-1.pdf
 * - /public/programmes/programme-mp-2.pdf
 */
export const MP_PROGRAMMES: TrackProgrammeMap = {
  // ═══════════════════════════════════════════════════════════
  // 1ÈRE ANNÉE — MPSI (SUP)
  // ═══════════════════════════════════════════════════════════

  "elec-sup-ch1": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Électronique — Lois générales dans le cadre de l'ARQS",
    reference: "Thème 1 · Partie 1.1",
    volumeHoraire: "2h",
    objectifs: [
      "Poser les bases de l'étude des circuits dans l'Approximation des Régimes Quasi-Stationnaires (ARQS).",
      "Relier la validité de l'ARQS à la taille du circuit et à la fréquence du signal.",
      "Maîtriser les lois de Kirchhoff (nœuds et mailles), les conventions d'orientation et les bilans de puissance.",
    ],
    sections: [
      {
        ref: "1.1",
        titre: "Lois générales dans le cadre de l'ARQS",
        horaire: "2h",
        items: [
          {
            notion: "Approximation des régimes quasi-stationnaires (ARQS)",
            attendu: "Présentation qualitative reliant la condition d'application à la taille du circuit et à la fréquence (origine théorique vue en Spé).",
          },
          {
            notion: "Charge électrique, intensité du courant, bilan de charges et loi des nœuds",
            attendu: "Définir l'intensité comme débit de charges ; relier la loi des nœuds à la conservation de la charge (étendue aux régimes lentement variables).",
          },
          {
            notion: "Potentiel, référence de potentiel, tension, conventions d'orientation et loi des mailles",
            attendu: "Connaître les ordres de grandeur des intensités et tensions dans différents domaines d'application.",
          },
          {
            notion: "Puissance électrique reçue par un dipôle ; caractères générateur et récepteur",
            attendu: "Algébriser la puissance en conventions récepteur et générateur.",
          },
        ],
      },
    ],
    horsProgramme: [
      "La théorie générale des réseaux est hors programme.",
      "La forme locale de conservation de la charge est reportée en 2ème année (MP).",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 14,
  },

  "elec-sup-ch2": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Électronique — Éléments de circuits linéaires en régime continu ou quasi-stationnaire",
    reference: "Thème 1 · Partie 1.2",
    volumeHoraire: "8h",
    objectifs: [
      "Connaître les lois de comportement des dipôles modèles (R, C, L, sources idéales) et leurs domaines de validité.",
      "Simplifier l'étude d'un circuit à l'aide des ponts diviseurs, de l'équivalence Thévenin–Norton et de la loi des nœuds en potentiels.",
      "Analyser l'influence des résistances d'entrée et de sortie d'un générateur ou d'un appareil de mesure.",
    ],
    sections: [
      {
        ref: "1.2",
        titre: "Dipôles linéaires, modélisations et théorèmes généraux",
        horaire: "8h",
        items: [
          {
            notion: "Modélisation des dipôles R, C, L et relations tension-courant",
            attendu: "Ordres de grandeur de R, L, C ; relations q = C·uC et uL = r·i + L·di/dt (admises en Sup).",
          },
          {
            notion: "Sources libres (indépendantes) et sources liées (contrôlées) linéaires",
            attendu: "Définir et donner des exemples de sources indépendantes et commandées.",
          },
          {
            notion: "Associations série/parallèle de résistances et de capacités ; ponts diviseurs de tension et de courant",
            attendu: "Déterminer rapidement une tension ou un courant sans calcul lourd.",
          },
          {
            notion: "Résistance de sortie et résistance d'entrée ; point de fonctionnement",
            attendu: "Étudier l'influence de Re et Rs sur la mesure ou le signal délivré ; caractéristique i-u (y compris non linéaire) et limites en courant/tension.",
          },
          {
            notion: "Aspects énergétiques : énergie dans C et L, effet Joule dans R",
            attendu: "Montrer par des considérations énergétiques la continuité de la charge q(t) d'un condensateur et du courant i(t) d'une bobine.",
          },
          {
            notion: "Modélisations de Thévenin et de Norton ; loi des nœuds en termes de potentiels (Millman)",
            attendu: "Exploiter l'équivalence Thévenin–Norton pour simplifier les circuits.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le théorème de Kennelly (transformation triangle-étoile) est hors programme.",
      "La mémorisation de toute formulation mathématique du théorème de Millman est exclue (on retrouve toujours la relation par la loi des nœuds en potentiels).",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 15,
  },

  "elec-sup-ch3": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Électronique — Régime transitoire (1er et 2nd ordre)",
    reference: "Thème 1 · Partie 1.3",
    volumeHoraire: "6h",
    objectifs: [
      "Distinguer régime libre, régime transitoire et régime permanent dans les circuits RC, RL et RLC série.",
      "Écrire les équations différentielles sous forme canonique (τ, ω₀, facteur de qualité Q) et établir un bilan énergétique.",
      "Exploiter les analogies formelles et comportementales entre oscillateurs électriques et mécaniques.",
    ],
    sections: [
      {
        ref: "1.3",
        titre: "Circuits du premier et du second ordre en régime transitoire",
        horaire: "6h",
        items: [
          {
            notion: "Circuits RC, RL et RLC série soumis à un échelon de tension",
            attendu: "Écrire les équations différentielles sous forme canonique, estimer la durée du régime transitoire et déterminer le régime permanent (C ouvert, L fermé).",
          },
          {
            notion: "Pulsation propre ω₀ et facteur de qualité Q",
            attendu: "Identifier les régimes apériodique, critique et pseudo-périodique.",
          },
          {
            notion: "Stockage, dissipation d'énergie et bilan énergétique",
            attendu: "Réaliser un bilan énergétique complet sur une charge/décharge ou une relaxation.",
          },
          {
            notion: "Portrait de phase",
            attendu: "Reconnaître le type de régime transitoire à partir d'un portrait de phase (tracé possible par logiciel).",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : mettre en œuvre la méthode d'Euler pour simuler la réponse d'un système linéaire du premier ordre à une excitation de forme quelconque.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 16,
  },

  "elec-sup-ch4": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Électronique — Régime sinusoïdal forcé (RSF)",
    reference: "Thème 1 · Partie 1.4",
    volumeHoraire: "8h",
    objectifs: [
      "Utiliser la représentation complexe (et la notation symbolique jω) pour ramener une équation différentielle à une équation algébrique.",
      "Étudier la résonance du circuit RLC série (en intensité et en tension aux bornes de C) et le rôle du facteur de qualité.",
      "Effectuer un bilan de puissance moyenne en RSF et établir la condition d'adaptation d'impédance.",
    ],
    sections: [
      {
        ref: "1.4",
        titre: "Régime sinusoïdal établi, impédances complexes et puissance",
        horaire: "8h",
        items: [
          {
            notion: "Signaux sinusoïdaux : amplitude, phase, pulsation, valeur moyenne, valeur efficace, déphasage",
            attendu: "Justifier le rôle générique du RSF pour l'étude des régimes périodiques forcés.",
          },
          {
            notion: "Représentation complexe, impédance/admittance complexes, associations série/parallèle, Fresnel",
            attendu: "Appliquer loi des nœuds, loi des mailles et loi des nœuds en potentiels (Millman) en complexes.",
          },
          {
            notion: "Circuit LC et circuit RLC série : résonance en courant et en tension aux bornes de C",
            attendu: "Relier le facteur de qualité Q à l'acuité de la résonance et à la bande passante.",
          },
          {
            notion: "Puissance instantanée, puissance moyenne, facteur de puissance cos(φ) et transfert maximal de puissance",
            attendu: "Montrer que L et C ne dissipent pas de puissance moyenne en RSF ; notion de charge adaptée (résonance en puissance).",
          },
        ],
      },
    ],
    horsProgramme: [
      "La notion de puissance réactive et le théorème de Boucherot sont hors programme.",
      "Le développement quantitatif de l'analyse de Fourier est vu en 2ème année (MP).",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 16,
  },

  "elec-sup-ch5": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Électronique — Filtrage linéaire",
    reference: "Thème 1 · Partie 1.5",
    volumeHoraire: "6h",
    objectifs: [
      "Interpréter l'action d'un filtre linéaire (ordre 1 ou 2) sur un signal d'entrée à partir de sa fonction de transfert et de son diagramme de Bode.",
      "Prévoir les comportements asymptotiques BF/HF avant tout calcul et choisir un filtre adapté à un cahier des charges.",
    ],
    sections: [
      {
        ref: "1.5",
        titre: "Fonction de transfert, diagrammes de Bode et mise en cascade",
        horaire: "6h",
        items: [
          {
            notion: "Fonction de transfert, gain en décibels, déphasage, diagramme de Bode",
            attendu: "Forme canonique, fréquence(s) de coupure à −3 dB, bande passante, facteur de qualité, interprétation des pentes asymptotiques.",
          },
          {
            notion: "Filtres d'ordre 1 et 2 (passifs ou actifs) : comportements moyenneur, intégrateur, dérivateur",
            attendu: "Expliciter les domaines de fréquence permettant d'utiliser un filtre comme moyenneur, intégrateur ou dérivateur ; passage H(jω) ↔ équation différentielle.",
          },
          {
            notion: "Mise en cascade de filtres linéaires",
            attendu: "Expliquer l'intérêt de filtres de tension à forte impédance d'entrée et faible impédance de sortie.",
          },
        ],
      },
    ],
    horsProgramme: [
      "La synthèse des filtres est hors programme.",
    ],
    activitesNumeriques: [
      "Python : simuler l'action d'un filtre sur un signal périodique dont le spectre est fourni et mettre en évidence l'influence des paramètres du filtre.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 17,
  },

  "elec-sup-ch6": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Électronique — Amplificateur Linéaire Intégré (ALI / AOP)",
    reference: "Thème 1 · Partie 1.6",
    volumeHoraire: "6h",
    objectifs: [
      "Découvrir l'ALI idéal en régime linéaire et en régime saturé sans dérives calculatoires.",
      "Reconnaître et analyser les montages fondamentaux (amplificateurs, suiveur, intégrateur, dérivateur, comparateurs et multivibrateur astable).",
    ],
    sections: [
      {
        ref: "1.6",
        titre: "Modèle idéal de l'ALI en régime linéaire et saturé",
        horaire: "6h",
        items: [
          {
            notion: "Présentation, symbole, polarisation et caractéristique de transfert statique",
            attendu: "Hypothèses du modèle idéal (Re = ∞, Rs = 0, gain différentiel infini, saturation en tension et courant) ; ordres de grandeur du gain statique et du temps de réponse.",
          },
          {
            notion: "Régime linéaire : nécessité de la rétroaction sur l'entrée inverseuse",
            attendu: "Montages amplificateur non inverseur, amplificateur inverseur, suiveur (adaptation d'impédance), dérivateur et intégrateur.",
          },
          {
            notion: "Régime saturé : comparateur simple, comparateur à hystérésis et multivibrateur astable",
            attendu: "Montage, caractéristique de transfert et bistabilité du comparateur à hystérésis ; application au multivibrateur astable.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les limitations en tension, en courant, en fréquence (slew-rate) et les défauts réels sont vus exclusivement en TP (pas de modélisation calculatoire au cours).",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 17,
  },

  "optique-sup-ch1": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Optique — Approximation de l'optique géométrique",
    reference: "Thème 2 · Partie 2.1",
    volumeHoraire: "6h",
    objectifs: [
      "Caractériser les sources lumineuses par leur spectre et relier longueur d'onde dans le vide et indice du milieu.",
      "Énoncer et appliquer les lois de Snell-Descartes (réflexion totale, fibre optique à saut d'indice, prisme).",
    ],
    sections: [
      {
        ref: "2.1",
        titre: "Sources, rayons lumineux, lois de Snell-Descartes, fibre et prisme",
        horaire: "6h",
        items: [
          {
            notion: "Sources lumineuses (lampes spectrales, lumière blanche, laser, diode laser) et spectre",
            attendu: "Modèle de la source ponctuelle monochromatique ; relation longueur d'onde dans le vide / couleur et dans un milieu LHI d'indice n.",
          },
          {
            notion: "Approximation de l'optique géométrique, rayon lumineux, retour inverse, indépendance des rayons",
            attendu: "Introduction via une approche descriptive de la diffraction ; limites du modèle ; propagation rectiligne en milieu homogène et cas non homogène.",
          },
          {
            notion: "Lois de Snell-Descartes : réflexion, réfraction, réfraction limite et réflexion totale",
            attendu: "Application à la réflexion totale et vérification expérimentale en TP.",
          },
          {
            notion: "Fibre optique à saut d'indice : cône d'acceptance et dispersion intermodale",
            attendu: "Estimer l'ordre de grandeur de la distance de brouillage entre rayons d'angles nul et maximal.",
          },
          {
            notion: "Prisme optique : déviation, minimum de déviation et dispersion",
            attendu: "Exploiter l'unicité du minimum de déviation et le retour inverse pour montrer l'égalité des angles d'incidence et d'émergence.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le dioptre sphérique est hors programme.",
      "Aucune connaissance sur les mécanismes physiques d'émission des sources lumineuses n'est exigible.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 18,
  },

  "optique-sup-ch2": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Optique — Formation des images (Gauss) & Dispositifs optiques",
    reference: "Thème 2 · Parties 2.2 & 2.3",
    volumeHoraire: "10h",
    objectifs: [
      "Maîtriser les constructions géométriques et les relations de conjugaison (Descartes et Newton) dans les conditions de Gauss.",
      "Modéliser des dispositifs usuels (œil, appareil photographique, lunette astronomique).",
    ],
    sections: [
      {
        ref: "2.2",
        titre: "Formation des images dans les conditions de Gauss",
        horaire: "6h",
        items: [
          {
            notion: "Système optique centré, stigmatisme, aplanétisme, conditions de Gauss et notions sur les aberrations",
            attendu: "Miroir plan ; foyers principaux/secondaires, plans focaux, système afocal ; observation qualitative des aberrations géométriques et chromatiques.",
          },
          {
            notion: "Lentilles sphériques minces : constructions, relations de conjugaison et grandissements",
            attendu: "Objet réel ou virtuel, fini ou infini ; établir la condition D ≥ 4f' pour former l'image réelle d'un objet réel par une lentille convergente.",
          },
          {
            notion: "Miroirs sphériques dans les conditions de Gauss",
            attendu: "Relations de conjugaison et de grandissement (fournies) ; constructions géométriques.",
          },
        ],
      },
      {
        ref: "2.3",
        titre: "Modèles de quelques dispositifs optiques",
        horaire: "4h",
        items: [
          {
            notion: "Modèle de l'œil : punctum proximum/remotum, accommodation, limite de résolution",
            attendu: "Lentille de vergence variable + capteur plan fixe (aucune question sur le fonctionnement physiologique de l'œil).",
          },
          {
            notion: "Appareil photographique : profondeur de champ, focale, diaphragme, temps d'exposition, capteur",
            attendu: "Discuter l'influence de chaque paramètre sur la qualité et la profondeur de champ de l'image.",
          },
          {
            notion: "Lunette astronomique : constitution, système afocal, grossissement",
            attendu: "Modéliser par l'association d'un objectif et d'un oculaire.",
          },
        ],
      },
    ],
    horsProgramme: [
      "L'étude générale des systèmes centrés et des systèmes catadioptriques est hors programme.",
      "La formule de Gullstrand et la théorie détaillée des aberrations sont hors programme.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 19,
  },

  "meca-sup-ch1": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Mécanique — Description et paramétrage du mouvement d'un point",
    reference: "Thème 3 · Partie 3.1",
    volumeHoraire: "8h",
    objectifs: [
      "Choisir un référentiel, un système de coordonnées et une base de projection adaptés au mouvement étudié.",
      "Exprimer déplacement élémentaire, vitesse et accélération en coordonnées cartésiennes, polaires, cylindriques, sphériques et dans le repère de Frenet.",
    ],
    sections: [
      {
        ref: "3.1",
        titre: "Cinématique du point matériel",
        horaire: "8h",
        items: [
          {
            notion: "Espace et temps classiques, référentiel d'observation vs repère, caractère relatif du mouvement",
            attendu: "Citer une situation où la description classique de l'espace ou du temps est mise en défaut.",
          },
          {
            notion: "Systèmes de coordonnées cartésiennes, cylindriques (polaires) et sphériques",
            attendu: "Position, déplacement élémentaire, vitesse et accélération en cartésiennes et cylindriques ; position et vitesse en sphériques (déduites géométriquement du trièdre local).",
          },
          {
            notion: "Mouvements usuels : accélération constante, rectiligne sinusoïdal, circulaire uniforme et non uniforme",
            attendu: "Identifier les degrés de liberté et choisir le repérage pertinent.",
          },
          {
            notion: "Repère de Frenet (trajectoire plane) : abscisse curviligne, rayon de courbure",
            attendu: "Relier les composantes tangentielle et normale de l'accélération à la courbure et à dv/dt.",
          },
        ],
      },
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 20,
  },

  "meca-sup-ch2": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Mécanique — Dynamique du point matériel & Particules chargées",
    reference: "Thème 3 · Parties 3.2 & 3.4",
    volumeHoraire: "10h",
    objectifs: [
      "Conduire en autonomie un problème de dynamique galiléenne (bilan des forces, lois de Newton, adimensionnement).",
      "Étudier le mouvement de particules chargées dans des champs E et B uniformes et stationnaires (force de Lorentz).",
    ],
    sections: [
      {
        ref: "3.2",
        titre: "Dynamique du point dans un référentiel galiléen, lois de Newton",
        horaire: "6h",
        items: [
          {
            notion: "Masse, point matériel, quantité de mouvement, les trois lois de Newton et quatre interactions fondamentales",
            attendu: "Distinguer interactions de portée illimitée et subatomique ; établir un bilan de forces schématisé.",
          },
          {
            notion: "Forces usuelles : gravitation, poids, Coulomb, tension de fil/ressort, réaction, Lorentz, frottement fluide, Archimède",
            attendu: "Mouvement en champ de pesanteur uniforme avec ou sans frottement fluide (vitesse limite, adimensionnement) ; pendule élastique et pendule simple.",
          },
        ],
      },
      {
        ref: "3.4",
        titre: "Particules chargées dans E et B uniformes et stationnaires",
        horaire: "4h",
        items: [
          {
            notion: "Force de Lorentz et puissance de la force de Lorentz",
            attendu: "Justifier en ordre de grandeur que le poids est négligeable ; E modifie Ec, B courbe la trajectoire sans travailler.",
          },
          {
            notion: "Mouvement dans E uniforme et dans B uniforme (v₀ ⊥ B)",
            attendu: "Accélération par d.d.p. (bilan énergétique), conservation de Ec dans B ; ouverture qualitative vers la limite relativiste via Ec = (γ−1)mc² et p = γmv fournies.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : tracer la trajectoire d'un point matériel lors d'une chute en présence de frottements fluides.",
    ],
    noteFiliere: "En MPSI, les lois de frottement solide de Coulomb sont étudiées en 2ème année (MP, Mécanique du solide), contrairement à la filière PCSI où elles figurent dès la 1ère année.",
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 21,
  },

  "meca-sup-ch3": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Mécanique — Puissance, travail et énergie d'un point matériel",
    reference: "Thème 3 · Partie 3.3",
    volumeHoraire: "5h",
    objectifs: [
      "Réaliser des bilans énergétiques (théorèmes de l'énergie cinétique et de l'énergie mécanique).",
      "Exploiter un profil d'énergie potentielle Ep(x) pour étudier équilibres, stabilité, petits mouvements et barrières de potentiel.",
    ],
    sections: [
      {
        ref: "3.3",
        titre: "Approche énergétique de la dynamique du point",
        horaire: "5h",
        items: [
          {
            notion: "Puissance et travail d'une force, énergie cinétique, théorème de l'énergie cinétique",
            attendu: "Préciser le caractère moteur/résistant et la dépendance de la puissance au référentiel.",
          },
          {
            notion: "Forces conservatives, énergie potentielle (pesanteur, gravitationnelle, coulombienne, élastique) et gradient",
            attendu: "Déduire qualitativement le sens et l'intensité de la force à partir du graphe de Ep(x).",
          },
          {
            notion: "Énergie mécanique, intégrale première, équilibres, stabilité et barrière de potentiel",
            attendu: "Approximation locale par un puits harmonique au voisinage d'un équilibre stable (pulsation propre) ; énergie minimale pour franchir une barrière.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : résoudre numériquement une équation différentielle du 2nd ordre non linéaire et mettre en évidence l'effet des termes non linéaires.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 22,
  },

  "meca-sup-ch4": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Mécanique — Oscillateur linéaire à un degré de liberté",
    reference: "Thème 3 · Partie 3.5",
    volumeHoraire: "6h",
    objectifs: [
      "Étudier l'oscillateur harmonique amorti par frottement visqueux en régimes libre et sinusoïdal forcé.",
      "Lire et interpréter un portrait de phase et exploiter l'analogie complète avec le dipôle RLC série.",
    ],
    sections: [
      {
        ref: "3.5",
        titre: "Oscillateur harmonique libre, amorti et forcé",
        horaire: "6h",
        items: [
          {
            notion: "Régimes libres d'un oscillateur amorti par frottement visqueux",
            attendu: "Mise sous forme canonique, rôle de l'amortissement et du facteur de qualité Q.",
          },
          {
            notion: "Excitation sinusoïdale forcée : résonance en élongation et en vitesse",
            attendu: "Expliquer le filtrage mécanique (sismomètre, amortisseur, accéléromètre) et exploiter l'analogie avec le circuit RLC série.",
          },
          {
            notion: "Portrait de phase",
            attendu: "Identifier sans solution analytique la présence de frottements, les positions d'équilibre stables/instables et la périodicité (courbe fermée).",
          },
        ],
      },
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 23,
  },

  "meca-sup-ch5": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Mécanique — Théorème du moment cinétique",
    reference: "Thème 3 · Partie 3.6",
    volumeHoraire: "4h",
    objectifs: [
      "Utiliser le moment cinétique et le moment d'une force (avec bras de levier) par rapport à un point fixe ou un axe fixe.",
      "Identifier les situations de conservation du moment cinétique et comparer les méthodes sur le pendule simple.",
    ],
    sections: [
      {
        ref: "3.6",
        titre: "Moment cinétique d'un point matériel",
        horaire: "4h",
        items: [
          {
            notion: "Moment cinétique et moment d'une force par rapport à un point et à un axe orienté",
            attendu: "Utiliser le bras de levier pour le calcul scalaire par rapport à un axe.",
          },
          {
            notion: "Théorème du moment cinétique (point fixe et axe fixe) et conservation",
            attendu: "Application au pendule simple en comparant avec le PFD et l'approche énergétique.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : mettre en évidence le non-isochronisme des oscillations du pendule simple.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 23,
  },

  "meca-sup-ch6": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Mécanique — Mouvements dans un champ de forces centrales conservatives",
    reference: "Thème 3 · Partie 3.7",
    volumeHoraire: "6h",
    objectifs: [
      "Exploiter la conservation du moment cinétique (mouvement plan, loi des aires) et l'énergie potentielle effective.",
      "Maîtriser les lois de Kepler, les trajectoires circulaires/elliptiques, les satellites terrestres et les vitesses cosmiques.",
    ],
    sections: [
      {
        ref: "3.7",
        titre: "Forces centrales conservatives et mouvement newtonien",
        horaire: "6h",
        items: [
          {
            notion: "Force centrale, conservation du moment cinétique, mouvement plan et loi des aires",
            attendu: "Intégrale première de l'énergie et graphe de l'énergie potentielle effective (interactions gravitationnelle et coulombienne).",
          },
          {
            notion: "États liés / états de diffusion, lois de Kepler et diffusion de Rutherford",
            attendu: "Nature des coniques (ellipses, paraboles, hyperboles) ; identité masse inerte / masse gravitationnelle.",
          },
          {
            notion: "Trajectoires circulaires et elliptiques ; satellites et vitesses cosmiques",
            attendu: "Établir la 3ème loi de Kepler et Em = −GMm/(2a) sur le cercle puis généraliser à l'ellipse ; altitude géostationnaire (plan équatorial), vitesse en orbite basse et vitesse de libération.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les formules de Binet, le vecteur excentricité et les invariants dynamiques de Laplace / Runge-Lenz ne sont pas exigibles.",
    ],
    activitesNumeriques: [
      "Python : obtenir des trajectoires d'un point matériel soumis à un champ de force centrale conservatif.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 24,
  },

  "meca-sup-ch7": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Mécanique — Dynamique du point dans un référentiel non galiléen",
    reference: "Thème 3 · Partie 3.8",
    volumeHoraire: "6h",
    objectifs: [
      "Appliquer les lois de composition des vitesses et des accélérations (entraînement et Coriolis).",
      "Écrire le PFD en référentiel non galiléen (translation ou rotation uniforme autour d'un axe fixe) et évaluer les effets terrestres.",
    ],
    sections: [
      {
        ref: "3.8",
        titre: "Changement de référentiel et forces d'inertie",
        horaire: "6h",
        items: [
          {
            notion: "Cinématique relative : vecteur rotation instantané, composition des vitesses et accélérations",
            attendu: "Interprétation par le point coïncidant ; application à la translation et à la rotation uniforme autour d'un axe fixe.",
          },
          {
            notion: "Forces d'inertie d'entraînement et de Coriolis ; énergie potentielle d'entraînement",
            attendu: "Caractère centrifuge en rotation uniforme ; les pseudo-forces ne dérivent pas d'une interaction fondamentale.",
          },
          {
            notion: "Caractère galiléen approché (Copernic, Kepler, géocentrique, terrestre) ; poids et effet de marée",
            attendu: "Estimer en ordre de grandeur la force de Coriolis en dynamique terrestre ; déviation vers l'Est et pendule de Foucault abordables en TD.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les applications sont strictement limitées aux référentiels entraînés en translation ou en rotation uniforme autour d'un axe fixe par rapport à un référentiel galiléen.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 24,
  },

  "thermo-sup-ch1": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Thermodynamique — Descriptions microscopique et macroscopique à l'équilibre",
    reference: "Thème 5 · Partie 5.1",
    volumeHoraire: "6h",
    objectifs: [
      "Relier les grandeurs macroscopiques (P, T) à l'agitation microscopique via un modèle simple du gaz parfait.",
      "Maîtriser le vocabulaire thermodynamique, les équations d'état (gaz parfait, phase condensée, gaz réel) et les coefficients thermoélastiques.",
    ],
    sections: [
      {
        ref: "5.1",
        titre: "Système thermodynamique à l'équilibre et modèle du gaz parfait",
        horaire: "6h",
        items: [
          {
            notion: "Échelles microscopique, mésoscopique, macroscopique et libre parcours moyen",
            attendu: "Ordres de grandeur du libre parcours moyen ; état microscopique vs macroscopique.",
          },
          {
            notion: "Vitesse quadratique moyenne, pression cinétique et température cinétique",
            attendu: "Modèle unidirectionnel discret pour la pression cinétique ; gaz parfait monoatomique (Ec = 3/2 kBT) et diatomique (5/2 kBT).",
          },
          {
            notion: "Systèmes ouvert/fermé/isolé, variables intensives/extensives, équation d'état",
            attendu: "Gaz parfait, phase condensée indilatable et incompressible, gaz réel (isothermes de Clapeyron/Amagat, van der Waals donnée) et coefficients α, β, χT.",
          },
        ],
      },
    ],
    horsProgramme: [
      "La loi de distribution des vitesses (Maxwell-Boltzmann) et le théorème du viriel sont hors programme.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 26,
  },

  "thermo-sup-ch2": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Thermodynamique — Statique des fluides dans un référentiel galiléen",
    reference: "Thème 5 · Partie 5.2",
    volumeHoraire: "4h",
    objectifs: [
      "Établir et intégrer la loi fondamentale de la statique des fluides (fluide incompressible et atmosphère isotherme).",
      "Introduire l'opérateur gradient, la poussée d'Archimède et reconnaître le facteur de Boltzmann.",
    ],
    sections: [
      {
        ref: "5.2",
        titre: "Équilibre d'un fluide dans un champ de pesanteur uniforme",
        horaire: "4h",
        items: [
          {
            notion: "Forces surfaciques et volumiques, champ de pression, équivalent volumique −grad(P)",
            attendu: "Ordres de grandeur de pression dans l'océan et l'atmosphère.",
          },
          {
            notion: "Équation fondamentale de la statique des fluides : liquide incompressible & atmosphère isotherme",
            attendu: "Établir par bilan sur une tranche élémentaire ; justifier l'uniformité usuelle de la pression dans un gaz ; reconnaître le facteur de Boltzmann.",
          },
          {
            notion: "Poussée d'Archimède",
            attendu: "Théorème d'Archimède admis et appliqué à l'équilibre des corps immergés/flottants.",
          },
        ],
      },
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 27,
  },

  "thermo-sup-ch3": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Thermodynamique — Premier principe pour un système fermé",
    reference: "Thème 5 · Partie 5.3",
    volumeHoraire: "6h",
    objectifs: [
      "Effectuer des bilans d'énergie interne U et d'enthalpie H pour un gaz parfait ou une phase condensée.",
      "Évaluer travaux des forces de pression et transferts thermiques, et analyser les détentes de Joule–Gay-Lussac et Joule–Thomson.",
    ],
    sections: [
      {
        ref: "5.3",
        titre: "Conservation de l'énergie, U, H et détentes",
        horaire: "6h",
        items: [
          {
            notion: "Transformations (isochore, isobare, monobare, isotherme, monotherme, adiabatique, quasi-statique)",
            attendu: "Travail des forces de pression et aire dans le diagramme de Clapeyron ; distinction qualitative conduction/convection/rayonnement.",
          },
          {
            notion: "Premier principe ΔU + ΔEm = Qe + W, énergie interne U, enthalpie H, Cv et Cp",
            attendu: "Lois de Joule pour le gaz parfait ; modèle incompressible et indilatable (dU ≈ dH ≈ C(T)dT) pour les phases condensées.",
          },
          {
            notion: "Détentes de Joule–Gay-Lussac et de Joule–Thomson",
            attendu: "Mettre en évidence leur rôle dans l'étude des gaz réels et les bilans à V ou P constant.",
          },
        ],
      },
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 28,
  },

  "thermo-sup-ch4": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Thermodynamique — Deuxième principe pour un système fermé",
    reference: "Thème 5 · Partie 5.4",
    volumeHoraire: "6h",
    objectifs: [
      "Réaliser des bilans entropiques (ΔS = Se + Sc) et relier la création d'entropie aux causes physiques d'irréversibilité.",
      "Utiliser les expressions différentielles des fonctions d'état, l'entropie d'un gaz parfait (lois de Laplace) et d'une phase condensée.",
    ],
    sections: [
      {
        ref: "5.4",
        titre: "Entropie, irréversibilité et bilans entropiques",
        horaire: "6h",
        items: [
          {
            notion: "Fonction d'état entropie S, entropie échangée Se et entropie créée Sc ≥ 0",
            attendu: "Interprétation qualitative en termes de désordre statistique (formule de Boltzmann admise) ; principe d'évolution.",
          },
          {
            notion: "Identités thermodynamiques, pression et température thermodynamiques",
            attendu: "Entropie du gaz parfait, lois de Laplace, entropie d'une phase condensée (dS = C(T)dT/T), applications aux détentes de Joule–Gay-Lussac et Joule–Thomson.",
          },
          {
            notion: "Troisième principe de la thermodynamique",
            attendu: "Affirmé comme principe de référence.",
          },
        ],
      },
    ],
    horsProgramme: [
      "La construction axiomatique de l'entropie n'est pas exigible (son expression est donnée pour les fluides non parfaits).",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 28,
  },

  "thermo-sup-ch5": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Thermodynamique — Étude des machines thermiques",
    reference: "Thème 5 · Partie 5.6",
    volumeHoraire: "6h",
    objectifs: [
      "Appliquer les 1er et 2nd principes aux machines dithermes cycliques (moteur, réfrigérateur, pompe à chaleur) et au théorème de Carnot.",
      "Établir et appliquer les deux principes en écoulement permanent unidimensionnel (système ouvert) avec diagrammes (P, h).",
    ],
    sections: [
      {
        ref: "5.6",
        titre: "Machines dithermes cycliques et systèmes ouverts en écoulement permanent",
        horaire: "6h",
        items: [
          {
            notion: "Machines dithermes (moteur, frigo, PAC), rendement/efficacité et théorème de Carnot",
            attendu: "Impossibilité du moteur monotherme cyclique ; ordres de grandeur des rendements réels actuels.",
          },
          {
            notion: "Premier et second principes pour un système ouvert 1D permanent",
            attendu: "Établir Δh + Δec + Δ(gz) = wu + qe et Δs = se + sc ; étude de machines réelles sur diagrammes (P, h) ; principe de la cogénération.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Aucune connaissance spécifique de mémoire sur la technologie particulière d'une machine réelle n'est exigible.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 29,
  },

  "thermo-sup-ch6": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Thermodynamique — Changement de phase d'un corps pur",
    reference: "Thème 5 · Partie 5.5",
    volumeHoraire: "6h",
    objectifs: [
      "Lire et exploiter les diagrammes (P, T) et de Clapeyron (P, v) pour un corps pur diphasé.",
      "Établir la formule de Clapeyron, le théorème des moments et réaliser des bilans d'enthalpie/entropie lors d'une transition.",
    ],
    sections: [
      {
        ref: "5.5",
        titre: "Transitions de phase et équilibre liquide-vapeur",
        horaire: "6h",
        items: [
          {
            notion: "Diagramme (P, T), point triple, point critique, conditions d'équilibre et formule de Clapeyron",
            attendu: "En MPSI, la formule de Clapeyron est établie.",
          },
          {
            notion: "Enthalpies et entropies de changement de phase : Δh₁₂(T) = T·Δs₁₂(T)",
            attendu: "Calcul des variations de fonctions d'état lors d'une fusion, vaporisation ou sublimation.",
          },
          {
            notion: "Équilibre liquide-vapeur : diagramme (P, v), isothermes d'Andrews, titre en vapeur, théorème des moments",
            attendu: "Établir le théorème des moments et expliquer la problématique du stockage des fluides.",
          },
        ],
      },
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 29,
  },

  "em-sup-ch1": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Électromagnétisme — Champ/potentiel électrostatiques & Dipôle électrostatique",
    reference: "Thème 6 · Parties 6.1 & 6.2",
    volumeHoraire: "12h",
    objectifs: [
      "Mener des analyses rigoureuses de symétries et d'invariances pour déterminer E et V (théorème de Gauss, superposition).",
      "Maîtriser le condensateur plan, l'énergie électrostatique et le modèle du dipôle électrostatique rigide.",
    ],
    sections: [
      {
        ref: "6.1",
        titre: "Champ et potentiel électrostatiques",
        horaire: "8h",
        items: [
          {
            notion: "Loi de Coulomb, distributions continues (ρ, σ, λ), symétries/invariances et caractère polaire de E",
            attendu: "Relation locale E = −grad(V) ; topographie (lignes de champ, équipotentielles) ; disque chargé et plan illimité (discontinuité).",
          },
          {
            notion: "Théorème de Gauss (admis) et analogie avec la gravitation",
            attendu: "Applications : fil, plan, cylindre et sphère uniformément chargés ; équivalence sphérique ↔ charge/masse ponctuelle.",
          },
          {
            notion: "Énergie potentielle électrostatique, énergie d'un système discret et condensateur plan dans le vide",
            attendu: "Capacité, énergie d'un condensateur et densité volumique d'énergie électrique.",
          },
        ],
      },
      {
        ref: "6.2",
        titre: "Dipôle électrostatique",
        horaire: "4h",
        items: [
          {
            notion: "Doublet rigide, moment dipolaire et approximation dipolaire (champ et potentiel à grande distance)",
            attendu: "Expressions en coordonnées sphériques et intrinsèque ; lien avec les interactions ion-dipôle / dipôle-dipôle en chimie.",
          },
          {
            notion: "Actions d'un champ extérieur (uniforme puis non uniforme) et énergie potentielle",
            attendu: "Couple en champ uniforme ; tendance à s'aligner et à migrer vers les zones de champ fort (expression de la force fournie).",
          },
        ],
      },
    ],
    horsProgramme: [
      "La notion d'angle solide et les développements multipolaires sont hors programme.",
      "Les relations de passage, les conducteurs en équilibre électrostatique et les opérateurs div / rot sont exclus en 1ère année.",
    ],
    activitesNumeriques: [
      "Python : tracer quelques lignes de champ électrostatique pour une distribution donnée.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 30,
  },

  "em-sup-ch2": {
    status: "in_programme",
    filiereLabel: "MPSI · 1ère année",
    themeOfficiel: "Électromagnétisme — Champ magnétostatique & Dipôle magnétique",
    reference: "Thème 6 · Parties 6.3 & 6.4",
    volumeHoraire: "12h",
    objectifs: [
      "Relier le champ magnétostatique B à ses sources (courants) via symétries (caractère axial), loi de Biot-Savart et théorème d'Ampère.",
      "Définir le dipôle magnétique (spire circulaire), son champ lointain et les actions subies dans un champ extérieur.",
    ],
    sections: [
      {
        ref: "6.3",
        titre: "Champ magnétostatique",
        horaire: "8h",
        items: [
          {
            notion: "Distributions de courant (j, js, filiforme), symétries/antisymétries et caractère axial de B",
            attendu: "Loi de Biot et Savart (spire circulaire, solénoïde sur l'axe) ; cartes de lignes de champ.",
          },
          {
            notion: "Conservation du flux magnétique et théorème d'Ampère (admis)",
            attendu: "Applications : fil infini (section nulle et non nulle), nappe infinie, solénoïde infini, bobine torique et mise en évidence de la discontinuité.",
          },
        ],
      },
      {
        ref: "6.4",
        titre: "Dipôle magnétique",
        horaire: "4h",
        items: [
          {
            notion: "Modèle de la spire circulaire, moment magnétique M et champ lointain (admis)",
            attendu: "Analogie et différences de topographie entre dipôle électrique et dipôle magnétique.",
          },
          {
            notion: "Actions d'un champ magnétique extérieur uniforme et non uniforme ; énergie potentielle",
            attendu: "Exploiter les expressions fournies : alignement sur le champ et attraction vers les zones de champ fort.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les équations différentielles des lignes de champ et leur intégration sont exclues en 1ère année.",
      "Aucune technicité excessive de calcul sur Biot-Savart n'est recherchée.",
    ],
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 32,
  },

  // ═══════════════════════════════════════════════════════════
  // 2ÈME ANNÉE — MP / MP* (SPÉ)
  // ═══════════════════════════════════════════════════════════

  "elec-spe-ch1": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Électronique — Traitement du signal périodique & Filtrage harmonique",
    reference: "Thème 1 · Parties 1.1 & 1.2",
    volumeHoraire: "12h",
    objectifs: [
      "Relier représentation temporelle et spectre fréquentiel d'un signal périodique via le théorème de Fourier.",
      "Prévoir la sortie d'un filtre linéaire (ordre 1 ou 2) attaqué par un signal périodique par linéarité et superposition.",
    ],
    sections: [
      {
        ref: "1.1",
        titre: "Composition en fréquence d'un signal périodique",
        horaire: "6h",
        items: [
          {
            notion: "Théorème de Fourier (admis), spectre, fondamental et harmoniques",
            attendu: "Décomposition fournie pour les signaux sinusoïdal, carré et triangulaire ; valeur moyenne, valeur efficace et valeur efficace vraie.",
          },
        ],
      },
      {
        ref: "1.2",
        titre: "Effet d'un filtre sur un signal périodique",
        horaire: "6h",
        items: [
          {
            notion: "Action d'un filtre d'ordre 1 ou 2 (passe-bas, passe-haut, passe-bande) sur le spectre",
            attendu: "Exploiter la fonction de transfert et illustrer quantitativement les caractères moyenneur, intégrateur ou dérivateur.",
          },
          {
            notion: "Signature d'une non-linéarité",
            attendu: "Montrer sur un exemple qu'un système non linéaire génère de nouvelles fréquences (harmoniques) pour une entrée sinusoïdale.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Aucune connaissance particulière sur les diodes et diodes Zener ne peut être exigée.",
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 14,
  },

  "elec-spe-ch2": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Électronique — Électronique numérique & Modulation / Démodulation d'amplitude",
    reference: "Thème 1 · Parties 1.3 & 1.4",
    volumeHoraire: "8h",
    objectifs: [
      "Maîtriser la chaîne d'acquisition numérique (CAN, échantillonnage, théorème de Nyquist-Shannon, repliement, filtrage numérique, CNA).",
      "Comprendre la transmission par modulation d'amplitude (multiplieur analogique, spectre) et la démodulation (enveloppe et synchrone).",
    ],
    sections: [
      {
        ref: "1.3",
        titre: "Électronique numérique (vocation expérimentale)",
        horaire: "4h",
        items: [
          {
            notion: "Chaîne de traitement numérique : échantillonnage, quantification, codage (CAN / CNA)",
            attendu: "Choisir durée, nombre d'échantillons et fréquence d'échantillonnage selon la condition de Nyquist-Shannon.",
          },
          {
            notion: "Spectre du signal échantillonné, repliement de spectre et filtrage numérique passe-bas",
            attendu: "Étude comparative filtre analogique vs filtre numérique ; restitution par filtre passe-bas et CNA.",
          },
        ],
      },
      {
        ref: "1.4",
        titre: "Modulation et démodulation d'amplitude",
        horaire: "4h",
        items: [
          {
            notion: "Multiplieur analogique vs(t) = k·ve₁(t)·ve₂(t) et intérêt de la modulation",
            attendu: "Ordres de grandeur des fréquences radio AM, FM et téléphonie mobile ; taux de modulation et spectre du signal modulé.",
          },
          {
            notion: "Démodulation par détection d'enveloppe et démodulation synchrone",
            attendu: "Justifier la nécessité d'une opération non linéaire et l'influence du taux de modulation.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Les oscillateurs électroniques auto-entretenus (Wien, relaxation) et l'asservissement linéaire ne figurent pas au programme officiel MP 2 (ils sont spécifiques aux filières PSI et TSI).",
    ],
    activitesNumeriques: [
      "Python : simuler un filtrage numérique et visualiser son action sur un signal périodique.",
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 14,
  },

  "em-spe-ch1": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Électromagnétisme — Formulation locale en régime statique & Conservation de la charge",
    reference: "Thème 3 · Partie 3.1",
    volumeHoraire: "4h",
    objectifs: [
      "Relier les formulations intégrales de 1ère année aux lois locales à l'aide des opérateurs vectoriels (grad, div, rot, laplacien).",
      "Établir l'équation locale de conservation de la charge et résoudre des exemples simples d'équations de Poisson et Laplace.",
    ],
    sections: [
      {
        ref: "3.1",
        titre: "Lois locales de l'électromagnétisme statique",
        horaire: "4h",
        items: [
          {
            notion: "Conservation de la charge électrique (formes intégrale et locale)",
            attendu: "Établir en coordonnées cartésiennes 1D puis généraliser à 3D : div(j) + ∂ρ/∂t = 0.",
          },
          {
            notion: "Lois locales statiques : rot(E) = 0, div(E) = ρ/ε₀, div(B) = 0, rot(B) = μ₀j",
            attendu: "Équations de Poisson et de Laplace (non-unicité du potentiel, analogie gravitationnelle) et méthode numérique fournie pour l'équation de Laplace.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le formalisme quadridimensionnel, la transformation relativiste des champs et les vecteurs D et H sont exclus en MP.",
      "La justification microscopique de la loi d'Ohm locale (modèle de Drude) n'est pas exigible en MP.",
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 18,
  },

  "em-spe-ch2": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Électromagnétisme — Équations de Maxwell & Énergie électromagnétique",
    reference: "Thème 3 · Parties 3.4 & 3.5",
    volumeHoraire: "8h",
    objectifs: [
      "Postuler et interpréter les 4 équations de Maxwell (vide, ARQP/ARQS, régime statique) et utiliser les relations de passage.",
      "Réaliser des bilans locaux et globaux d'énergie électromagnétique (vecteur et identité de Poynting, loi d'Ohm locale).",
    ],
    sections: [
      {
        ref: "3.4",
        titre: "Équations de Maxwell et ARQP",
        horaire: "4h",
        items: [
          {
            notion: "Équations de Maxwell dans le vide (formes locale et intégrale) et relations de passage",
            attendu: "Les relations de passage peuvent être exploitées mais doivent être systématiquement rappelées dans les sujets.",
          },
          {
            notion: "Approximation des régimes quasi-permanents (ARQP / ARQS)",
            attendu: "Limites de validité ; justifier la loi des nœuds et l'uniformité du courant dans une branche par la conservativité de j.",
          },
        ],
      },
      {
        ref: "3.5",
        titre: "Énergie du champ électromagnétique",
        horaire: "4h",
        items: [
          {
            notion: "Force électromagnétique volumique, puissance cédée aux porteurs, loi d'Ohm locale et effet Joule",
            attendu: "Loi d'Ohm présentée comme loi phénoménologique (modèle microscopique non exigible).",
          },
          {
            notion: "Densité volumique d'énergie u_em, vecteur de Poynting Π et identité de Poynting",
            attendu: "Interpréter chaque terme du bilan local et intégral ; ordres de grandeur de flux énergétiques (Soleil, laser).",
          },
        ],
      },
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 20,
  },

  "em-induction-ch1": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Électromagnétisme — Forces de Laplace & Induction électromagnétique",
    reference: "Thème 3 · Parties 3.2 & 3.3",
    volumeHoraire: "12h",
    objectifs: [
      "Évaluer les actions mécaniques de Laplace (rails, spire rectangulaire, aimant, champ tournant).",
      "Appliquer les lois de Faraday et de Lenz aux circuits fixes couplés (auto-induction, mutuelle) et mobiles (conversion électromécanique, freinage, haut-parleur).",
    ],
    sections: [
      {
        ref: "3.2",
        titre: "Forces de Laplace",
        horaire: "4h",
        items: [
          {
            notion: "Densités linéique et volumique (j ∧ B affirmée) ; résultante, moment et puissance",
            attendu: "Rails de Laplace en translation, spire rectangulaire en rotation dans B uniforme, équilibre d'un aimant et effet moteur d'un champ magnétique tournant.",
          },
        ],
      },
      {
        ref: "3.3",
        titre: "Induction électromagnétique et conversion de puissance",
        horaire: "8h",
        items: [
          {
            notion: "Flux magnétique, loi de Faraday e = −dΦ/dt et loi de modération de Lenz",
            attendu: "Conventions d'algébrisation strictes ; causes de variation de flux ; expériences de cours.",
          },
          {
            notion: "Auto-induction (L), inductance mutuelle (M, théorème de Neumann affirmé) et circuits couplés en RSF",
            attendu: "Inductance mutuelle de deux solénoïdes longs en influence totale ; bilans énergétiques.",
          },
          {
            notion: "Conversion électromécanique : rails de Laplace, spire en rotation, courants de Foucault, freinage, haut-parleur",
            attendu: "Couplage des équations électrique et mécanique, bilan de puissance et origine physique des courants de Foucault.",
          },
        ],
      },
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 19,
  },

  "em-materiaux-ch2": {
    status: "hors_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Milieux ferromagnétiques & Hystérésis",
    reference: "Hors programme officiel en MP (spécifique PSI)",
    objectifs: [
      "En MP, le programme officiel exclut explicitement le vecteur excitation magnétique H et l'étude des milieux ferromagnétiques.",
      "Seul le modèle du transformateur idéal par mutuelle inductance (sans modélisation du noyau ferromagnétique ni cycle d'hystérésis) relève du programme MP.",
    ],
    sections: [
      {
        ref: "3.",
        titre: "Limites explicites du programme officiel MP",
        items: [
          {
            notion: "Vecteurs excitation électrique D et excitation magnétique H",
            attendu: "Explicitement exclus du programme officiel de physique de MP 2ème année (page 18 du BO).",
          },
          {
            notion: "Lien utile avec le programme MP",
            attendu: "Le couplage magnétique de deux bobines (inductance mutuelle M, influence totale) reste au programme dans la partie 3.3 Induction électromagnétique.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Vecteur aimantation M, vecteur excitation magnétique H et perméabilité relative μr.",
      "Cycles d'hystérésis, circuits magnétiques avec entrefer, électroaimant et pertes fer (au programme de PSI).",
    ],
    noteFiliere: "Ce chapitre est au cœur du programme PSI. En MP, vous pouvez le consulter pour la culture concours (sujets communs ou guidés), mais aucune connaissance sur H ou l'hystérésis n'est exigible.",
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 18,
  },

  "em-ondes-lignes-ch3": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Physique des ondes — Ondes électromagnétiques, Réflexion & Rayonnement dipolaire",
    reference: "Thème 4 · Parties 4.1, 4.2 & 4.3",
    volumeHoraire: "20h",
    objectifs: [
      "Étudier la propagation d'ondes électromagnétiques dans le vide, dans un plasma dilué (dispersion, coupure) et dans un métal ohmique (effet de peau).",
      "Analyser la réflexion normale sur un conducteur parfait (ondes stationnaires, cavités 1D) et le rayonnement dipolaire (diffusion Rayleigh).",
    ],
    sections: [
      {
        ref: "4.1",
        titre: "Propagation du champ électromagnétique (vide, plasma, conducteur)",
        horaire: "12h",
        items: [
          {
            notion: "Équation de d'Alembert, onde plane progressive harmonique (OPPH), structure et énergie dans le vide",
            attendu: "Domaines spectraux ; polarisation rectiligne et circulaire (polariseurs et lames à retard en TP).",
          },
          {
            notion: "Propagation dans un plasma dilué : conductivité complexe, dispersion, fréquence de coupure, ondes évanescentes",
            attendu: "Cas de l'ionosphère ; vitesse de phase et vitesse de groupe (propagation d'un paquet d'ondes).",
          },
          {
            notion: "Propagation dans un milieu ohmique en régime lentement variable : effet de peau",
            attendu: "Établir et interpréter l'épaisseur de peau δ.",
          },
        ],
      },
      {
        ref: "4.2",
        titre: "Réflexion sous incidence normale sur un conducteur parfait & Cavités 1D",
        horaire: "4h",
        items: [
          {
            notion: "Relations de passage (rappelées), onde réfléchie, onde stationnaire et modes propres de cavité 1D",
            attendu: "Méthode de séparation des variables ; lien entre conditions aux limites et quantification des modes.",
          },
        ],
      },
      {
        ref: "4.3",
        titre: "Rayonnement dipolaire et diffusion Rayleigh",
        horaire: "4h",
        items: [
          {
            notion: "Dipôle électrique oscillant en zone de rayonnement (r ≫ λ) : structure des champs, puissance, indicatrice",
            attendu: "Expressions admises (mémorisation non exigible), mais approximations d'échelles et étapes de raisonnement exigibles.",
          },
          {
            notion: "Diffusion par une molécule (charge élastiquement liée) et domaine de Rayleigh",
            attendu: "Expliquer la couleur bleue du ciel, le Soleil couchant et la polarisation de la lumière diffusée.",
          },
        ],
      },
    ],
    horsProgramme: [
      "L'étude de la propagation dans les milieux matériels diélectriques généraux est hors programme.",
      "La mémorisation des formules complètes de E et B rayonnés par le dipôle oscillant n'est pas exigible.",
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 21,
  },

  "ondes-spe-ch1": {
    status: "partial",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Physique des ondes — Outils ondulatoires généraux (appliqués aux ondes EM en MP)",
    reference: "Thème 4 · Parties 4.1 & 4.2",
    volumeHoraire: "16h (Thème Ondes EM)",
    objectifs: [
      "En MP 2ème année, le thème officiel « Physique des ondes » traite quantitativement la propagation via les ondes électromagnétiques (équation de d'Alembert, OPPH, dispersion, ondes stationnaires en cavité 1D).",
      "Les outils généraux (d'Alembert 1D, OPPH, séparation des variables, vitesse de phase/groupe) sont communs aux ondes mécaniques, sonores et électromagnétiques.",
    ],
    sections: [
      {
        ref: "4.1–4.2",
        titre: "Notions ondulatoires exigibles en MP",
        items: [
          {
            notion: "Équation de d'Alembert 1D, ondes planes progressives harmoniques (OPPH), double périodicité, vecteur d'onde",
            attendu: "Savoir reconnaître une onde progressive, manipuler la notation complexe et interpréter une relation de dispersion.",
          },
          {
            notion: "Vitesse de phase, vitesse de groupe et paquet d'ondes",
            attendu: "Associer la vitesse de groupe à la propagation de l'enveloppe d'un paquet d'ondes en milieu faiblement dispersif.",
          },
          {
            notion: "Ondes stationnaires et quantification des modes (méthode de séparation des variables)",
            attendu: "Appliquée aux cavités électromagnétiques 1D et reliée par analogie à la corde vibrante en physique quantique (puits infini).",
          },
        ],
      },
    ],
    horsProgramme: [
      "L'étude spécifique des ondes sonores dans les fluides (impédance acoustique, effet Doppler) et des câbles coaxiaux est au programme de PSI, pas de MP.",
    ],
    noteFiliere: "En MP, les ondes acoustiques ne sont pas un chapitre exigible de cours (elles peuvent apparaître en exercice guidé), tandis que les ondes EM (chapitre dédié) constituent le cœur du programme.",
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 21,
  },

  "optique-spe-ch1": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Optique — Modèle scalaire, Interférences (Young, Michelson) & Réseau plan",
    reference: "Thème 5 · Parties 5.1, 5.2 & 5.3",
    volumeHoraire: "22h",
    objectifs: [
      "Maîtriser le modèle scalaire, le chemin optique, le théorème de Malus-Dupin et la formule de Fresnel.",
      "Analyser les interférences par division du front d'onde (trous d'Young, cohérence spatiale et temporelle) et par division d'amplitude (interféromètre de Michelson).",
      "Exploiter la relation fondamentale du réseau plan (dispersion, minimum de déviation, critère de Rayleigh).",
    ],
    sections: [
      {
        ref: "5.1",
        titre: "Modèle scalaire des ondes lumineuses",
        horaire: "4h",
        items: [
          {
            notion: "Chemin optique, déphasage, surfaces d'onde, théorème de Malus-Dupin (admis), effet d'une lentille mince",
            attendu: "Égalité des chemins optiques entre deux points conjugués ; relation Δf·Δt ≈ 1 et temps de réponse des récepteurs.",
          },
        ],
      },
      {
        ref: "5.2",
        titre: "Interférences lumineuses : Trous d'Young & Interféromètre de Michelson",
        horaire: "12h",
        items: [
          {
            notion: "Superposition, cohérence mutuelle, trains d'ondes, formule de Fresnel, ordre d'interférence et contraste",
            attendu: "Trous d'Young (franges non localisées), perte de contraste par source étendue (critère Δp ≥ 1/2) ou spectre polychromatique (doublet, profil rectangulaire, lumière blanche).",
          },
          {
            notion: "Interféromètre de Michelson éclairé par une source étendue (spécificité MP vs PSI/TSI)",
            attendu: "Localisation admise et constatée ; lame d'air à faces parallèles (franges d'égale inclinaison), coin d'air (égale épaisseur), défilement et contact optique.",
          },
        ],
      },
      {
        ref: "5.3",
        titre: "Étude du réseau plan",
        horaire: "6h",
        items: [
          {
            notion: "Superposition de N ondes cohérentes, relation fondamentale des réseaux et largeur des pics 2π/N (Fresnel)",
            attendu: "Diffraction qualitative (θ ≈ λ/d), minimum de déviation, dispersion, pouvoir dispersif et pouvoir de résolution (critère de Rayleigh).",
          },
        ],
      },
    ],
    horsProgramme: [
      "L'étude générale de la cohérence (spatiale ou temporelle) et de la localisation est hors programme.",
      "Le calcul analytique de l'intensité lumineuse d'un réseau ou d'une source polychromatique n'est pas exigible.",
      "Aucune connaissance de mémoire sur les autres diviseurs de front d'onde (Fresnel, Billet, Meslin) n'est exigible.",
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 23,
  },

  "thermo-spe-ch1": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Thermodynamique — Conduction thermique & Rayonnement thermique",
    reference: "Thème 6 · Partie 6.1",
    volumeHoraire: "8h",
    objectifs: [
      "Établir l'équation de la diffusion thermique (avec ou sans terme source) en géométries 1D cartésienne, cylindrique ou sphérique.",
      "Maîtriser les résistances thermiques en régime stationnaire, la loi de Newton à une interface et les bases du rayonnement du corps noir.",
    ],
    sections: [
      {
        ref: "6.1",
        titre: "Conduction thermique et rayonnement du corps noir",
        horaire: "8h",
        items: [
          {
            notion: "Modes de transfert (conduction, convection, rayonnement), vecteur densité de flux jQ et loi de Fourier",
            attendu: "Analogie Ohm / Fourier ; ordres de grandeur de la conductivité thermique (air, eau, verre, acier).",
          },
          {
            notion: "Équation de la diffusion thermique (avec ou sans source effet Joule), analyse dimensionnelle et irréversibilité",
            attendu: "Établissement 1D en cartésien, cylindrique ou sphérique ; généralisation admise par div et laplacien.",
          },
          {
            notion: "Régime stationnaire, résistance thermique (série/parallèle) et conditions aux limites (loi de Newton φ = h(Tp−Tf))",
            attendu: "Seule la mémorisation de la résistance thermique d'un barreau cylindrique calorifugé latéralement est exigible.",
          },
          {
            notion: "Rayonnement thermique du corps noir : lois de Stefan-Boltzmann et de Wien (admises)",
            attendu: "Bilan radiatif d'un corps noir isotherme convexe et linéarisation du flux radiatif pour évaluer h_rad.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Toute modélisation microscopique de la loi de Fourier et toute étude théorique du rayonnement thermique (dont la loi de Planck) sont hors programme.",
      "Aucune connaissance spécifique sur les solutions analytiques générales de l'équation de diffusion n'est exigée.",
    ],
    activitesNumeriques: [
      "Python : résoudre l'équation de la diffusion thermique 1D par différences finies (schéma d'Euler explicite).",
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 25,
  },

  "thermo-stat-ch1": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Thermodynamique — Éléments de thermodynamique statistique",
    reference: "Thème 6 · Partie 6.2 (6.2.1 à 6.2.3)",
    volumeHoraire: "8h",
    objectifs: [
      "Introduire le facteur de Boltzmann à partir de l'atmosphère isotherme et l'appliquer aux systèmes à spectre discret d'énergies.",
      "Étudier le système à deux niveaux, les fluctuations relatives d'énergie et le théorème d'équipartition (gaz et solides).",
    ],
    sections: [
      {
        ref: "6.2.1",
        titre: "Facteur de Boltzmann",
        items: [
          {
            notion: "Modèle de l'atmosphère isotherme et poids de Boltzmann d'une particule à l'équilibre avec un thermostat",
            attendu: "Comparer kBT aux écarts d'énergie typiques et évaluer l'effet d'une variation de température.",
          },
        ],
      },
      {
        ref: "6.2.2",
        titre: "Systèmes à spectre discret d'énergies",
        items: [
          {
            notion: "Probabilité d'occupation, énergie moyenne, écart quadratique moyen et fluctuations pour N particules",
            attendu: "Expliquer la décroissance en 1/√N des fluctuations relatives (caractère quasi-certain des grandeurs macroscopiques).",
          },
          {
            notion: "Système à deux niveaux ±ε et gaz de N particules dans un puits infini 1D",
            attendu: "Calcul de l'énergie moyenne et de la capacité thermique (limites basse et haute T) ; lien fluctuations ↔ capacité thermique.",
          },
        ],
      },
      {
        ref: "6.2.3",
        titre: "Capacités thermiques classiques des gaz et des solides",
        items: [
          {
            notion: "Théorème d'équipartition de l'énergie (kBT/2 par degré quadratique indépendant)",
            attendu: "Capacité thermique molaire des gaz dilués (monoatomique, diatomique) et des solides (modèle d'Einstein classique, loi de Dulong et Petit).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le calcul de la pression cinétique et la théorie cinétique complète des gaz ne relèvent pas de cette partie.",
      "La diffusion de particules (loi de Fick) figure au programme PSI mais n'est pas au programme officiel MP 2.",
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 27,
  },

  "quantique-spe-ch1": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année (+ Intro MPSI)",
    themeOfficiel: "Physique quantique — Équation de Schrödinger, Particule libre, Potentiels 1D & Superposition",
    reference: "Thème 7 (MP 2 : 7.1 à 7.4) + Thème 4 (MPSI 1)",
    volumeHoraire: "20h (Spé) + 4h (Sup)",
    objectifs: [
      "Mobiliser la dualité onde-corpuscule (Planck-Einstein, de Broglie, Heisenberg) et l'interprétation probabiliste de Ψ(x, t).",
      "Résoudre l'équation de Schrödinger 1D pour la particule libre, la marche de potentiel et le puits infini ; interpréter l'effet tunnel et la superposition d'états.",
    ],
    sections: [
      {
        ref: "7.1–7.2",
        titre: "Équation de Schrödinger & Particule libre",
        horaire: "8h",
        items: [
          {
            notion: "Fonction d'onde Ψ(x,t), densité de probabilité |Ψ|², équation de Schrödinger 1D et états stationnaires",
            attendu: "Séparation des variables espace/temps, principe de superposition ; distinction onde quantique stationnaire vs onde stationnaire classique.",
          },
          {
            notion: "Particule libre, relation de de Broglie, inégalité d'Heisenberg spatiale et densité de courant de probabilité J",
            attendu: "Interpréter la non-normalisabilité de l'onde plane, la localisation par paquet d'ondes et exploiter l'expression fournie de J.",
          },
        ],
      },
      {
        ref: "7.3",
        titre: "États stationnaires dans des potentiels constants par morceaux",
        horaire: "10h",
        items: [
          {
            notion: "Marche de potentiel (E > V₀ et E < V₀) : réflexion, transmission et onde évanescente",
            attendu: "Exploiter la continuité de Ψ et dΨ/dx (admise) et calculer R et T via les courants de probabilité.",
          },
          {
            notion: "Barrière de potentiel et effet tunnel",
            attendu: "Influence qualitative de la hauteur et de la largeur ; applications à la radioactivité α et au microscope à effet tunnel (T fourni).",
          },
          {
            notion: "Puits de potentiel infini 1D et énergie de confinement",
            attendu: "Établir les solutions et niveaux quantifiés ; analogie corde vibrante ; estimation de l'état fondamental par Heisenberg.",
          },
        ],
      },
      {
        ref: "7.4",
        titre: "États non stationnaires d'une particule",
        horaire: "2h",
        items: [
          {
            notion: "Superposition linéaire de deux états stationnaires",
            attendu: "Calculer |Ψ(x,t)|² et interpréter l'évolution temporelle oscillante (fréquence de Bohr).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le calcul analytique complet du coefficient de transmission d'une barrière de potentiel n'est pas exigible.",
      "Le développement mathématique complet des paquets d'ondes et le spin sont hors programme.",
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 28,
  },

  "meca-solide-ch1": {
    status: "in_programme",
    filiereLabel: "MP · 2ème année",
    themeOfficiel: "Mécanique du solide — Cinématique, Cinétique, Dynamique & Lois de Coulomb",
    reference: "Thème 2 · Mécanique du solide",
    volumeHoraire: "14h",
    objectifs: [
      "Maîtriser la cinématique et la dynamique d'un solide en translation ou en rotation autour d'un axe fixe dans un référentiel galiléen.",
      "Appliquer les lois de Coulomb du frottement de glissement (translation uniquement) et les théorèmes énergétiques.",
    ],
    sections: [
      {
        ref: "2.",
        titre: "Cinématique, cinétique et dynamique du solide",
        horaire: "14h",
        items: [
          {
            notion: "Système fermé, barycentre G, référentiel barycentrique, définition d'un solide et champ des vitesses",
            attendu: "Cas particuliers : translation (rectiligne ou circulaire) et rotation autour d'un axe fixe ; vitesse de glissement, roulement, pivotement.",
          },
          {
            notion: "Quantité de mouvement p = m·v(G/R), moment cinétique, moment d'inertie J et énergie cinétique",
            attendu: "Définition et utilisation de J ; théorème de la résultante cinétique et conservation de p pour un système isolé.",
          },
          {
            notion: "Lois de Coulomb (frottement de glissement en translation) et liaison pivot parfaite",
            attendu: "Étudier équilibre, mise en mouvement et freinage (formuler et valider une hypothèse de glissement ou non-glissement).",
          },
          {
            notion: "Théorème scalaire du moment cinétique, pendule pesant et approche énergétique",
            attendu: "Portrait de phase du pendule pesant (bifurcation pendulaire/révolutif, non-isochronisme) ; nullité du travail des forces intérieures pour un solide indéformable.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Tout calcul d'intégrale de moment d'inertie est hors programme (J est fourni).",
      "Les frottements de roulement et de pivotement sont hors programme.",
      "L'étude générale d'un mouvement combinant translation et rotation autour d'un axe mobile (direction fixe mais axe non fixe) est exclue.",
      "Les systèmes ouverts en mécanique sont hors programme.",
    ],
    activitesNumeriques: [
      "Python : simuler une situation mécanique comportant au moins un changement de mode de glissement.",
      "Python : mettre en évidence numériquement le non-isochronisme des oscillations du pendule pesant.",
    ],
    pdfUrl: PDF_MP,
    pdfLabel: LABEL_MP,
    pdfPage: 16,
  },

  "astro-ch1": {
    status: "approfondissement",
    filiereLabel: "MP / MPSI · Approfondissement Concours",
    themeOfficiel: "Prolongement — Gravitation, Forces centrales & Théorème de Gauss gravitationnel",
    reference: "S'appuie sur MPSI 3.7 (Forces centrales) & 6.1 (Analogie Gauss)",
    objectifs: [
      "Réinvestir les lois de Kepler, le théorème de Gauss gravitationnel et la thermodynamique dans des problèmes de synthèse type concours (X-ENS, Mines-Ponts, CNC).",
      "Relier énergie gravitationnelle, bilans énergétiques et stabilité d'astres à symétrie sphérique.",
    ],
    sections: [
      {
        ref: "MPSI 3.7 & 6.1",
        titre: "Socle officiel mobilisé en astrophysique",
        items: [
          {
            notion: "Théorème de Gauss gravitationnel et champ d'une distribution à symétrie sphérique",
            attendu: "Équivalence à une masse ponctuelle à l'extérieur et calcul du champ à l'intérieur d'un astre homogène.",
          },
          {
            notion: "Mouvement newtonien, énergie mécanique, lois de Kepler et vitesses cosmiques",
            attendu: "Orbites circulaires/elliptiques, transferts d'orbite, vitesse de libération et ordres de grandeur astrophysiques.",
          },
        ],
      },
    ],
    noteFiliere: "Les modèles d'astrophysique avancée (étoiles à neutrons, pression de dégénérescence, théorème du viriel) ne sont pas exigibles de mémoire : ils sont toujours introduits et guidés par l'énoncé au concours.",
    pdfUrl: PDF_MPSI,
    pdfLabel: LABEL_MPSI,
    pdfPage: 24,
  },

  ...buildChimieProgrammes("MP"),
};
