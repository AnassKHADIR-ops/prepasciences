import type { TrackId } from "@/lib/tracks";
import type { TrackProgrammeMap } from "./types";

/**
 * Éléments du programme officiel de Chimie CPGE adaptés par filière (MP, PSI, TSI, PC).
 * Les PDF présents dans /public/programmes/ couvrent le programme de Physique ;
 * ces fiches fournissent le référentiel officiel CPGE de Chimie spécifique à chaque filière
 * (avec les distinctions majeures : Chimie organique au programme PC et hors programme MP/PSI/TSI,
 * courbes i-E & thermochimie approfondie, etc.).
 */
export function buildChimieProgrammes(track: TrackId): TrackProgrammeMap {
  const supLabel =
    track === "MP"
      ? "MPSI · 1ère année (Chimie)"
      : track === "PC"
      ? "PCSI · 1ère année (Chimie)"
      : track === "TSI"
      ? "TSI · 1ère année (Chimie)"
      : "1ère année CPGE (Chimie)";

  const speLabel =
    track === "MP"
      ? "MP · 2ème année (Chimie)"
      : track === "PSI"
      ? "PSI · 2ème année (Chimie)"
      : track === "TSI"
      ? "TSI · 2ème année (Chimie)"
      : track === "PC"
      ? "PC · 2ème année (Chimie)"
      : "PT · 2ème année (Chimie)";

  const isPC = track === "PC";

  const supMap: TrackProgrammeMap = {
    "chimie-sup-ch1": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Transformation de la matière & Équilibres chimiques",
      reference: "Chimie Sup · Description d'un système physico-chimique",
      objectifs: [
        "Décrire la composition d'un système physico-chimique (phases condensées, solutions aqueuses, mélange idéal de gaz parfaits).",
        "Modéliser une transformation par une équation de réaction et prévoir son sens d'évolution via le quotient de réaction Qr et la constante d'équilibre K°(T).",
        "Déterminer la composition de l'état final d'un système siège d'une réaction totale ou équilibrée.",
      ],
      sections: [
        {
          titre: "Description et évolution d'un système",
          items: [
            {
              notion: "Grandeurs de composition : quantité de matière, concentration, fraction molaire, pression partielle",
              attendu: "Passer d'une description en quantités de matière aux concentrations ou pressions partielles (loi de Dalton).",
            },
            {
              notion: "Avancement molaire ξ et tableau d'avancement",
              attendu: "Identifier le réactif limitant et exprimer la composition à tout instant en fonction de ξ.",
            },
            {
              notion: "Activité chimique aᵢ des constituants",
              attendu: "Exprimer l'activité d'un soluté dilué (c/c°), d'un solvant (1), d'un solide/liquide pur (1) et d'un gaz parfait (pᵢ/p°).",
            },
            {
              notion: "Quotient réactionnel Qr, constante d'équilibre K°(T) et loi d'action des masses",
              attendu: "Prévoir le sens d'évolution spontanée (comparaison Qr / K°) et calculer l'état d'équilibre chimique.",
            },
          ],
        },
      ],
      horsProgramme: [
        "Coefficients d'activité hors solutions idéales diluées (loi de Debye-Hückel hors programme).",
      ],
      noteFiliere: isPC
        ? "En PCSI, ce socle est directement réinvesti dans l'étude approfondie des équilibres en solution et de la chimie organique."
        : `En ${track === "MP" ? "MPSI" : "TSI"}, les bilans de matière et le critère d'évolution constituent le socle de toute la chimie des solutions de Sup et Spé.`,
    },

    "chimie-sup-ch2": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Transformations chimiques en solution aqueuse — Acides et bases",
      reference: "Chimie Sup · Réactions acido-basiques",
      objectifs: [
        "Identifier les couples acide/base selon Brønsted et tracer les diagrammes de prédominance et de distribution.",
        "Prévoir l'état final d'un système acido-basique par la méthode de la réaction prépondérante (RP).",
        "Exploiter une courbe de titrage pH-métrique ou conductimétrique et choisir un indicateur coloré adapté.",
      ],
      sections: [
        {
          titre: "Équilibres acido-basiques en solution aqueuse",
          items: [
            {
              notion: "Définition de Brønsted, autoprotolyse de l'eau (Ke), constante d'acidité Ka et pKa",
              attendu: "Classer les acides et bases selon leur force et relier pH, pKa et rapport [A⁻]/[AH].",
            },
            {
              notion: "Diagrammes de prédominance et de distribution",
              attendu: "Construire et lire un diagramme de prédominance pour un monoacide ou un polyacide.",
            },
            {
              notion: "Méthode de la réaction prépondérante et calcul de pH",
              attendu: "Calculer le pH d'une solution aqueuse simple et vérifier systématiquement les hypothèses d'approximation.",
            },
            {
              notion: "Solutions tampons et titrages acido-basiques",
              attendu: "Déterminer le point équivalent (méthode des tangentes / dérivée), le saut de pH et choisir un indicateur coloré.",
            },
          ],
        },
      ],
      horsProgramme: [
        "Résolution systématique d'équations de degré supérieur à 2 sans outil numérique.",
      ],
    },

    "chimie-sup-ch3": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Transformations chimiques en solution aqueuse — Complexation",
      reference: "Chimie Sup · Équilibres de complexation",
      objectifs: [
        "Décrire un complexe métallique (cation central, ligands, indice de coordination) et écrire les équilibres successifs ou globaux.",
        "Tracer un diagramme de prédominance en fonction de pL = −log[L] et prévoir les compétitions entre ligands.",
      ],
      sections: [
        {
          titre: "Complexes en solution aqueuse",
          items: [
            {
              notion: "Constantes de formation successives Kf,i, globale βn et constante de dissociation Kd",
              attendu: "Relier βn au produit des constantes successives et exploiter pKd.",
            },
            {
              notion: "Diagrammes de prédominance en fonction de pL",
              attendu: "Déterminer l'espèce majoritaire d'un ion métallique en fonction de la concentration en ligand libre.",
            },
            {
              notion: "Compétition complexation / acido-basicité et titrages complexométriques",
              attendu: "Analyser l'influence du pH sur une réaction de complexation (ex. ligands basiques, EDTA).",
            },
          ],
        },
      ],
      noteFiliere: isPC
        ? "En PCSI/PC, la chimie de coordination est aussi reliée aux structures des complexes de métaux de transition."
        : "Les complexes sont principalement étudiés en lien avec la solubilité, les diagrammes E-pH et les dosages.",
    },

    "chimie-sup-ch4": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Transformations chimiques en solution aqueuse — Précipitation",
      reference: "Chimie Sup · Dissolution et précipitation",
      objectifs: [
        "Écrire l'équilibre de dissolution d'un solide ionique et exprimer le produit de solubilité Ks.",
        "Prévoir l'apparition ou la disparition d'un précipité et calculer la solubilité s dans l'eau pure ou en présence d'un effet d'ion commun ou de pH.",
      ],
      sections: [
        {
          titre: "Équilibres de dissolution et précipitation",
          items: [
            {
              notion: "Produit de solubilité Ks (pKs) et condition de précipitation",
              attendu: "Comparer le produit ionique à Ks pour conclure à l'existence ou non du solide.",
            },
            {
              notion: "Solubilité s et diagramme d'existence d'un précipité",
              attendu: "Déterminer s, mettre en évidence l'effet d'ion commun et l'influence du pH (hydroxydes, sels d'acides faibles) ou de la complexation.",
            },
            {
              notion: "Précipitation sélective et titrages par précipitation",
              attendu: "Déterminer l'ordre de précipitation de deux ions et exploiter un titrage (ex. dosage des chlorures par Ag⁺).",
            },
          ],
        },
      ],
    },

    "chimie-sup-ch5": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Transformations chimiques en solution aqueuse — Oxydoréduction",
      reference: "Chimie Sup · Réactions d'oxydoréduction & Formule de Nernst",
      objectifs: [
        "Déterminer les nombres d'oxydation et équilibrer toute demi-équation ou équation redox en milieu acide ou basique.",
        "Appliquer la formule de Nernst pour prévoir le sens d'une réaction d'oxydoréduction et calculer sa constante d'équilibre K°.",
      ],
      sections: [
        {
          titre: "Couples redox, piles et formule de Nernst",
          items: [
            {
              notion: "Nombre d'oxydation (n.o.), oxydant, réducteur et équilibrage redox",
              attendu: "Équilibrer rigoureusement une réaction d'oxydoréduction et identifier dismutation / médiamutation.",
            },
            {
              notion: "Pile électrochimique, électrodes de référence (ESH, ECS) et potentiel standard E°",
              attendu: "Décrire le schéma d'une pile, sa polarité, la force électromotrice et le rôle du pont salin.",
            },
            {
              notion: "Formule de Nernst et constante d'équilibre redox",
              attendu: "Exprimer le potentiel E d'un couple, calculer K° à partir de ΔE° et étudier un titrage redox (potentiométrie / colorimétrie).",
            },
          ],
        },
      ],
    },

    "chimie-sup-ch6": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Diagrammes potentiel-pH (E-pH)",
      reference: "Chimie Sup · Lecture, construction et exploitation d'un diagramme E-pH",
      objectifs: [
        "Identifier les domaines de prédominance et d'existence des espèces d'un élément dans le plan (E, pH).",
        "Établir les équations des frontières (verticales, horizontales, obliques) et superposer le diagramme de l'eau pour prévoir les réactions.",
      ],
      sections: [
        {
          titre: "Construction et lecture des diagrammes E-pH",
          items: [
            {
              notion: "Conventions de tracé et concentration de tracé c_tr",
              attendu: "Attribuer chaque domaine à une espèce par classement des nombres d'oxydation et des pKa / pKs.",
            },
            {
              notion: "Équations et pentes des frontières",
              attendu: "Retrouver la pente d'une frontière redox (multiple de −0,06 V/unité de pH) et assurer la continuité aux points triples.",
            },
            {
              notion: "Superposition avec les droites de stabilité de l'eau",
              attendu: "Prévoir la stabilité thermodynamique d'une espèce dans l'eau, les dismutations, ainsi que les domaines d'immunité, de corrosion et de passivation d'un métal.",
            },
          ],
        },
      ],
      horsProgramme: [
        "Mémorisation par cœur des diagrammes E-pH particuliers (les données thermodynamiques sont fournies).",
      ],
    },

    "chimie-sup-ch7": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Cinétique chimique — Lois de vitesse macroscopiques",
      reference: "Chimie Sup · Cinétique formelle & Facteurs cinétiques",
      objectifs: [
        "Définir la vitesse volumique de réaction et déterminer expérimentalement un ordre de réaction.",
        "Relier la constante de vitesse à la température par la loi d'Arrhenius et exploiter un suivi expérimental.",
      ],
      sections: [
        {
          titre: "Cinétique formelle en réacteur fermé homogène",
          items: [
            {
              notion: "Vitesse de réaction, vitesses de formation et de disparition",
              attendu: "Exprimer la vitesse volumique v = (1/V) dξ/dt dans un réacteur fermé de volume constant.",
            },
            {
              notion: "Ordres simples (0, 1, 2), ordre partiel/global et temps de demi-réaction t₁/₂",
              attendu: "Établir les lois cinétiques intégrées et la relation entre t₁/₂ et la concentration initiale.",
            },
            {
              notion: "Méthodes de détermination d'un ordre (méthode différentielle, intégrale, dégénérescence de l'ordre)",
              attendu: "Exploiter des mesures spectrophotométriques (Beer-Lambert), conductimétriques ou pressiométriques.",
            },
            {
              notion: "Influence de la température : loi d'Arrhenius et énergie d'activation Ea",
              attendu: "Déterminer Ea à partir d'un tracé ln(k) = f(1/T) et discuter qualitativement le rôle d'un catalyseur.",
            },
          ],
        },
      ],
    },

    "chimie-sup-ch8": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Cinétique chimique — Mécanismes réactionnels",
      reference: "Chimie Sup · Actes élémentaires, AEQS & Catalyse",
      objectifs: [
        "Relier une loi de vitesse expérimentale à un mécanisme réactionnel constitué d'actes élémentaires.",
        "Mettre en œuvre l'approximation des états quasi-stationnaires (AEQS) et l'approximation de l'étape cinétiquement déterminante (ECD).",
      ],
      sections: [
        {
          titre: "Approche microscopique de la cinétique",
          items: [
            {
              notion: "Acte élémentaire, molécularité et loi de van 't Hoff",
              attendu: "Distinguer équation bilan globale et acte élémentaire ; écrire la loi de vitesse d'un acte élémentaire.",
            },
            {
              notion: "Intermédiaire réactionnel, état de transition et profil énergétique",
              attendu: "Lire un profil d'énergie potentielle (intermédiaire = minimum local, état de transition = maximum).",
            },
            {
              notion: "Approximation de l'état quasi-stationnaire (AEQS) et pré-équilibre rapide",
              attendu: "Établir la loi de vitesse d'un mécanisme proposé (réactions consécutives, réversibles ou en chaîne) et la confronter à la loi expérimentale.",
            },
          ],
        },
      ],
      horsProgramme: [
        "Théorie complète des collisions et théorie du complexe activé (calcul quantitatif d'Eyring hors programme).",
      ],
    },

    "chimie-sup-ch9": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Architecture de la matière — Atome & Classification périodique",
      reference: "Chimie Sup · Structure électronique des atomes",
      objectifs: [
        "Décrire la structure électronique d'un atome ou d'un ion monoatomique à l'état fondamental à l'aide des nombres quantiques.",
        "Relier la position d'un élément dans le tableau périodique à ses propriétés physico-chimiques (électronégativité, rayon atomique, énergie d'ionisation).",
      ],
      sections: [
        {
          titre: "Atome polyélectronique et périodicité",
          items: [
            {
              notion: "Nombres quantiques (n, l, ml, ms) et orbitales atomiques s, p, d",
              attendu: "Connaître les valeurs autorisées des nombres quantiques et la géométrie qualitative des orbitales s et p.",
            },
            {
              notion: "Règles de remplissage : Klechkowski, exclusion de Pauli, règle de Hund",
              attendu: "Écrire la configuration électronique des éléments (Z ≤ 36 et exceptions usuelles Cr, Cu), distinguer électrons de cœur et de valence.",
            },
            {
              notion: "Classification périodique et propriétés atomiques",
              attendu: "Expliquer l'évolution du rayon atomique, de l'énergie d'ionisation et de l'électronégativité (Pauling) dans une ligne et une colonne.",
            },
          ],
        },
      ],
    },

    "chimie-sup-ch10": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Architecture de la matière — Molécules & Liaisons chimiques",
      reference: "Chimie Sup · Lewis, VSEPR & Interactions intermoléculaires",
      objectifs: [
        "Établir les schémas de Lewis (et formes mésomères) d'espèces moléculaires ou ioniques et prévoir leur géométrie par la méthode VSEPR.",
        "Relier la polarité et la polarisabilité des molécules aux interactions intermoléculaires et aux propriétés macroscopiques (température de changement d'état, solubilité).",
      ],
      sections: [
        {
          titre: "Structure électronique et géométrie moléculaire",
          items: [
            {
              notion: "Schéma de Lewis, règle de l'octet, charges formelles et mésomérie",
              attendu: "Représenter les doublets liants/non liants, repérer la délocalisation électronique et les formes limites les plus contributives.",
            },
            {
              notion: "Méthode VSEPR (Gillespie) : figures de répulsion AXmEn",
              attendu: "Prévoir la géométrie 3D et l'évolution qualitative des angles de liaison.",
            },
            {
              notion: "Polarité des liaisons, moment dipolaire et interactions intermoléculaires",
              attendu: "Identifier les interactions de van der Waals (Keesom, Debye, London) et la liaison hydrogène ; interpréter miscibilité et solubilité.",
            },
          ],
        },
      ],
      noteFiliere: isPC
        ? "En PCSI/PC, l'approche par les orbitales moléculaires (CLOA) est développée de manière approfondie en vue de la réactivité organique et inorganique."
        : "La description des orbitales moléculaires est introduite qualitativement (ou traitée sur documents guidés).",
    },

    "chimie-sup-ch11": {
      status: "in_programme",
      filiereLabel: supLabel,
      themeOfficiel: "Architecture de la matière — Solides cristallins",
      reference: "Chimie Sup · Cristallographie géométrique",
      objectifs: [
        "Décrire les modèles de cristaux parfaits (métalliques, ioniques, covalents, moléculaires) à partir de la maille conventionnelle.",
        "Calculer la population (multiplicité Z), la coordinence, la compacité, la masse volumique et la taille des sites interstitiels.",
      ],
      sections: [
        {
          titre: "Modèle du cristal parfait",
          items: [
            {
              notion: "Réseau, motif, maille élémentaire/conventionnelle et multiplicité Z",
              attendu: "Décompter le nombre d'entités appartenant en propre à une maille (sommets 1/8, arêtes 1/4, faces 1/2, intérieur 1).",
            },
            {
              notion: "Empilements compacts et structure cubique à faces centrées (CFC) / cubique centrée (CC)",
              attendu: "Établir la relation de tangence, la coordinence, la compacité (0,74 pour CFC ; 0,68 pour CC) et la masse volumique ρ.",
            },
            {
              notion: "Sites interstitiels tétraédriques et octaédriques dans la maille CFC",
              attendu: "Localiser les sites [T] et [O], calculer leur nombre par maille et déterminer la condition géométrique d'habitabilité.",
            },
            {
              notion: "Cristaux ioniques (types CsCl, NaCl, ZnS blende), covalents (diamant, graphite) et moléculaires",
              attendu: "Relier la nature de la cohésion aux propriétés macroscopiques (température de fusion, conductivité, dureté).",
            },
          ],
        },
      ],
    },
  };

  const speMap: TrackProgrammeMap = {
    "chimie-archi-ch1": {
      status: "in_programme",
      filiereLabel: speLabel,
      themeOfficiel: "Architecture de la matière — Révisions & Approfondissements",
      reference: "Chimie Spé · Atomistique, Liaisons & Orbitales",
      objectifs: [
        "Consolider la structure électronique des atomes et ions et la géométrie moléculaire (Lewis, VSEPR) exigibles aux concours.",
        isPC
          ? "Maîtriser la méthode des orbitales moléculaires (CLOA, diagrammes corrélés/non corrélés, orbitales frontières) pour interpréter la réactivité."
          : "Mobiliser les modèles de liaison chimique et d'interactions intermoléculaires dans les problèmes de chimie générale et de matériaux.",
      ],
      sections: [
        {
          titre: "Structure atomique et liaison chimique",
          items: [
            {
              notion: "Configuration électronique, tableau périodique, électronégativité et degrés d'oxydation usuels",
              attendu: "Justifier les valences et états d'oxydation stables des éléments courants (blocs s, p et première ligne du bloc d).",
            },
            {
              notion: "Modèle de Lewis, mésomérie, géométrie VSEPR et polarité",
              attendu: "Prévoir la géométrie, le caractère polaire et les interactions intermoléculaires d'espèces polyatomiques.",
            },
            ...(isPC
              ? [
                  {
                    notion: "Théorie des orbitales moléculaires (CLOA) et orbitales frontières (HO / BV)",
                    attendu: "Construire un diagramme d'OM pour les molécules diatomiques (A₂, AB), calculer l'indice de liaison et prévoir le magnétisme.",
                  },
                ]
              : []),
          ],
        },
      ],
    },

    "chimie-cristallo-ch2": {
      status: "in_programme",
      filiereLabel: speLabel,
      themeOfficiel: "Solides cristallins & Cristallochimie",
      reference: "Chimie Spé · Structures cristallines & Propriétés des solides",
      objectifs: [
        "Maîtriser les empilements métalliques (CFC, HC, CC) et les structures ioniques de référence (NaCl, CsCl, ZnS, CaF₂).",
        "Relier structure cristalline, insertion/substitution (alliages) et propriétés physiques mesurables.",
      ],
      sections: [
        {
          titre: "Cristallochimie des métaux et des composés ioniques",
          items: [
            {
              notion: "Mailles CFC, CC et hexagonale compacte (HC) : coordinence, compacité, masse volumique",
              attendu: "Relier le paramètre de maille a aux rayons atomiques/ioniques et calculer la masse volumique théorique.",
            },
            {
              notion: "Sites octaédriques et tétraédriques, alliages d'insertion et de substitution",
              attendu: "Déterminer le rayon maximal d'un atome inséré dans un site [O] ou [T] et discuter les règles de solubilité solide.",
            },
            {
              notion: "Cristaux ioniques, covalents (diamant/graphite) et moléculaires",
              attendu: "Vérifier l'électroneutralité d'une maille ionique et établir les conditions de stabilité géométrique (rapport r⁺/r⁻).",
            },
          ],
        },
      ],
    },

    "chimie-thermo-ch3": {
      status: "in_programme",
      filiereLabel: speLabel,
      themeOfficiel: "Thermodynamique chimique (Thermochimie)",
      reference: "Chimie Spé · Grandeurs de réaction, Équilibres & Ellingham",
      objectifs: [
        "Appliquer le 1er et le 2nd principes de la thermodynamique aux réactions chimiques (ΔrH°, ΔrS°, ΔrG°).",
        "Prévoir l'évolution et l'optimisation d'un équilibre chimique (loi de van 't Hoff, variance, déplacement d'équilibre).",
        "Construire et exploiter un diagramme d'Ellingham en pyrométallurgie.",
      ],
      sections: [
        {
          titre: "Grandeurs standard de réaction et équilibre",
          items: [
            {
              notion: "Potentiel chimique μᵢ, enthalpie libre G et affinité chimique A = −ΔrG",
              attendu: "Relier le signe de ΔrG au sens d'évolution spontanée et établir ΔrG°(T) = −RT ln K°(T).",
            },
            {
              notion: "Enthalpie standard de réaction ΔrH° (loi de Hess, loi de Kirchhoff) et entropie standard ΔrS°",
              attendu: "Calculer ΔrH° et ΔrS° à partir des tables de formation ; appliquer l'approximation d'Ellingham.",
            },
            {
              notion: "Déplacement d'équilibre : loi de van 't Hoff et influence de T, P, ajout de constituants",
              attendu: "Prévoir qualitativement et quantitativement l'effet d'une perturbation sur l'avancement à l'équilibre et optimiser un procédé.",
            },
            {
              notion: "Diagrammes d'Ellingham ΔrG°(T) = f(T)",
              attendu: "Déterminer les domaines de stabilité des oxydes/métaux, la température d'inversion et prévoir une réduction métallurgique (carbone, CO, aluminothermie).",
            },
          ],
        },
      ],
      noteFiliere:
        track === "PSI" || track === "TSI"
          ? "Thème majeur aux concours PSI / TSI (procédés industriels, pyrométallurgie, rendement et optimisation thermodynamique)."
          : undefined,
    },

    "chimie-cinetique-ch4": {
      status: "in_programme",
      filiereLabel: speLabel,
      themeOfficiel: "Cinétique chimique & Suivis expérimentaux",
      reference: "Chimie Spé · Révision cinétique, Catalyse & Réacteurs",
      objectifs: [
        "Mobiliser les lois de vitesse, l'AEQS et la loi d'Arrhenius dans l'étude de mécanismes complexes.",
        "Exploiter des suivis expérimentaux (conductimétrie, spectrophotométrie, manométrie) et effectuer des bilans en réacteur ouvert (selon les données du sujet).",
      ],
      sections: [
        {
          titre: "Cinétique homogène et mécanismes",
          items: [
            {
              notion: "Ordres simples, dégénérescence de l'ordre, temps de demi-réaction et loi d'Arrhenius",
              attendu: "Déterminer les constantes cinétiques et l'énergie d'activation à partir de courbes expérimentales.",
            },
            {
              notion: "Mécanismes réactionnels, AEQS, pré-équilibre rapide et catalyse homogène/hétérogène/enzymatique",
              attendu: "Relier un mécanisme proposé à la loi de vitesse globale et analyser la sélectivité cinétique vs thermodynamique.",
            },
          ],
        },
      ],
    },

    "chimie-solutions-ch5": {
      status: "in_programme",
      filiereLabel: speLabel,
      themeOfficiel: "Équilibres en solution aqueuse (Synthèse concours)",
      reference: "Chimie Spé · Acido-basicité, Complexation, Précipitation & Dosages",
      objectifs: [
        "Résoudre des problèmes couplant plusieurs types d'équilibres en solution aqueuse (acido-basicité, complexation, précipitation).",
        "Interpréter des courbes de titrages directs, indirects ou successifs (pH-métrie, conductimétrie).",
      ],
      sections: [
        {
          titre: "Couplages d'équilibres et chimie analytique",
          items: [
            {
              notion: "Méthode de la réaction prépondérante en présence d'équilibres couplés",
              attendu: "Évaluer l'influence du pH ou d'un ligand sur la solubilité d'un sel peu soluble ou sur le potentiel d'un couple redox.",
            },
            {
              notion: "Titrages multiples et suivi instrumental (pH-métrie, conductimétrie, spectrophotométrie)",
              attendu: "Relier les ruptures de pente ou sauts de grandeur aux volumes équivalents et calculer les titres inconnus.",
            },
          ],
        },
      ],
    },

    "chimie-electrochimie-ch6": {
      status: "in_programme",
      filiereLabel: speLabel,
      themeOfficiel: "Électrochimie — Thermodynamique & Cinétique (Courbes i-E)",
      reference: "Chimie Spé · Piles, Électrolyse, Courbes i-E & Corrosion humide",
      objectifs: [
        "Relier thermodynamique redox (Nernst, diagrammes E-pH) et cinétique électrochimique via les courbes intensité-potentiel i = f(E).",
        "Prévoir le fonctionnement d'une pile, d'un accumulateur ou d'un électrolyseur (surtensions, rendement faradique).",
        "Analyser les phénomènes de corrosion humide des métaux et les méthodes de protection.",
      ],
      sections: [
        {
          titre: "Cinétique électrochimique et corrosion",
          items: [
            {
              notion: "Courbes intensité-potentiel (i-E) : systèmes rapides et lents, surtensions anodique/cathodique, palier de diffusion",
              attendu: "Lire une courbe i-E, repérer les murs du solvant (H₂O) et identifier les réactions effectivement observables.",
            },
            {
              notion: "Potentiel mixte, corrosion uniforme et corrosion galvanique (pile locale)",
              attendu: "Déterminer le courant et le potentiel de corrosion à partir des courbes anodique et cathodique.",
            },
            {
              notion: "Protection contre la corrosion : revêtements, anode sacrificielle, protection cathodique par courant imposé, passivation",
              attendu: "Justifier le choix d'une protection à l'aide des diagrammes E-pH et des courbes i-E.",
            },
            {
              notion: "Stockage électrochimique : piles, accumulateurs (plomb, Li-ion) et électrolyseurs",
              attendu: "Déterminer la tension de fonctionnement, la capacité électrique (en Ah) et l'énergie massique.",
            },
          ],
        },
      ],
    },

    "chimie-orga-ch7": isPC
      ? {
          status: "in_programme",
          filiereLabel: "PC · 2ème année (Chimie Organique)",
          themeOfficiel: "Chimie organique : Stéréochimie, Mécanismes, Synthèse & Spectroscopies",
          reference: "Chimie PC · Cœur de la filière PC/PCSI",
          objectifs: [
            "Maîtriser la stéréochimie (conformations, configurations R/S, Z/E, énantiomérie, diastéréoisomérie) et la sélectivité des réactions.",
            "Écrire les mécanismes réactionnels fondamentaux et concevoir une stratégie de synthèse multi-étapes (protection, activation, rétrosynthèse).",
            "Identifier la structure d'un composé organique par spectroscopies IR et RMN ¹H.",
          ],
          sections: [
            {
              titre: "Réactivité, synthèse et spectroscopies",
              items: [
                {
                  notion: "Substitutions nucléophiles (SN1, SN2), éliminations (E1, E2) et additions sur alcènes",
                  attendu: "Discuter la régiosélectivité (Markovnikov) et la stéréosélectivité / stéréospécificité.",
                },
                {
                  notion: "Chimie des composés carbonylés (aldéhydes, cétones, acides carboxyliques et dérivés) et organomagnésiens",
                  attendu: "Maîtriser additions nucléophiles, aldolisation/crotonisation, estérification, saponification et réductions sélectives.",
                },
                {
                  notion: "Spectroscopies Infrarouge (IR) et RMN ¹H (déplacement chimique, intégration, multiplicité)",
                  attendu: "Exploiter conjointement les spectres IR et RMN (avec tables fournies) pour élucider une formule développée.",
                },
              ],
            },
          ],
        }
      : {
          status: "hors_programme",
          filiereLabel: speLabel,
          themeOfficiel: "Chimie organique",
          reference: "Hors programme officiel en " + track,
          objectifs: [
            `La chimie organique n'est pas au programme officiel des concours de la filière ${track}.`,
            "Ce chapitre reste disponible sur la plateforme à titre de culture scientifique ou pour les étudiants qui préparent des passerelles vers PC.",
          ],
          sections: [
            {
              titre: "Statut dans votre filière",
              items: [
                {
                  notion: "Mécanismes organiques, synthèse multi-étapes et spectroscopie RMN",
                  attendu: `Non exigibles aux épreuves de Chimie en filière ${track} (spécifiques à la filière PCSI / PC).`,
                },
              ],
            },
          ],
          horsProgramme: [
            "Mécanismes réactionnels de chimie organique (SN1/SN2, E1/E2, organomagnésiens, aldolisation).",
            "Stratégies de synthèse organique et analyse structurale par spectroscopie RMN / IR.",
          ],
          noteFiliere: `Pour optimiser vos révisions en ${track}, concentrez-vous prioritairement sur la Thermochimie, l'Électrochimie (courbes i-E, corrosion), les Solutions aqueuses, la Cristallographie et la Cinétique.`,
        },

    "chimie-materiaux-ch8": {
      status: isPC ? "in_programme" : "partial",
      filiereLabel: speLabel,
      themeOfficiel: "Matériaux, Polymères & Procédés physico-chimiques",
      reference: isPC
        ? "Chimie PC · Polymères, Matériaux & Procédés"
        : `Chimie ${track} · Ouverture matériaux & bilans de procédés`,
      objectifs: [
        "Relier la structure microscopique des matériaux (métaux, alliages, céramiques, polymères) à leurs propriétés macroscopiques.",
        "Appliquer les bilans de matière et d'énergie (thermochimie & cinétique) à des procédés industriels concrets.",
      ],
      sections: [
        {
          titre: "Matériaux et procédés industriels",
          items: [
            {
              notion: "Structure des solides métalliques, ioniques, covalents et macromoléculaires (polymères)",
              attendu: "Interpréter la cohésion, la tenue thermique et les propriétés mécaniques ou conductrices.",
            },
            {
              notion: "Bilans thermodynamiques et cinétiques sur un procédé industriel",
              attendu: "Optimiser le rendement (choix de T, P, catalyseur, élimination d'un produit) dans le cadre d'un problème guidé.",
            },
          ],
        },
      ],
      noteFiliere: !isPC
        ? `En filière ${track}, les polymères organiques détaillés ne sont pas exigibles de mémoire ; les sujets portent sur les matériaux métalliques/ioniques et les bilans thermodynamiques guidés.`
        : undefined,
    },
  };

  if (track === "PSI") {
    return speMap;
  }
  return { ...supMap, ...speMap };
}
