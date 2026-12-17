import type { TrackProgrammeMap } from "./types";
import { buildChimieProgrammes } from "./chimieShared";

const PDF_PSI = "/programmes/programme-psi-2.pdf";
const LABEL_PSI = "Programme Officiel Physique · PSI (2ème année)";
const PDF_PCSI = "/programmes/programme-pcsi-1.pdf";
const LABEL_PCSI = "Programme Officiel Physique · PCSI (1ère année)";

/**
 * Programme officiel détaillé de la filière PSI (2ème année).
 * Extrait directement de /public/programmes/programme-psi-2.pdf
 * (avec renvois vers PCSI 1ère année pour les acquis de Sup).
 */
export const PSI_PROGRAMMES: TrackProgrammeMap = {
  "elec-spe-ch1": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année",
    themeOfficiel: "Électronique — Stabilité, Réponse d'un système linéaire & ALI réel/idéal",
    reference: "Thème 2 · Partie 2.1",
    volumeHoraire: "8h",
    objectifs: [
      "Utiliser la notation symbolique H(p) (en lien avec les SII, sans transformée de Laplace) et analyser la stabilité d'un système linéaire d'ordre 1 ou 2.",
      "Maîtriser les modèles de l'ALI (idéal et réel avec bande passante du 1er ordre / slew-rate), la rétroaction, la mise en cascade et le comparateur à hystérésis.",
    ],
    sections: [
      {
        ref: "2.1",
        titre: "Stabilité, réponse harmonique et rétroaction",
        horaire: "8h",
        items: [
          {
            notion: "Réponse harmonique, fonction de transfert H(p), diagramme de Bode et tracés asymptotiques",
            attendu: "Passer de la représentation temporelle à fréquentielle ; réinvestissement de l'analyse harmonique vue en PCSI.",
          },
          {
            notion: "Stabilité d'un système linéaire d'ordre 1 ou 2",
            attendu: "Conclure sur la stabilité d'après les signes des coefficients de l'équation différentielle homogène ou du dénominateur de H(p).",
          },
          {
            notion: "Modèle de l'ALI avec bande passante du 1er ordre (produit gain-bande) et ALI idéal",
            attendu: "Montrer les limitations en fréquence sur l'amplificateur inverseur ; impédances d'entrée/sortie pour la mise en cascade ; slew-rate évoqué en TP.",
          },
          {
            notion: "Rétroaction (borne − vs borne +), comparateur simple et comparateur à hystérésis",
            attendu: "Cycle d'hystérésis (fonction mémoire) ; génération d'harmoniques par une non-linéarité sur entrée sinusoïdale.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Tout calcul théorique de transformée de Fourier ou de Laplace est exclu du programme.",
      "Toute étude générale de la rétroaction est hors programme.",
      "Les courants de polarisation et la tension de décalage de l'ALI ne sont pas étudiés.",
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 21,
  },

  "elec-spe-ch2": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année",
    themeOfficiel: "Électronique — Oscillateurs, Électronique numérique & Modulation AM",
    reference: "Thème 2 · Parties 2.2, 2.3 & 2.4",
    volumeHoraire: "9h",
    objectifs: [
      "Étudier les oscillateurs quasi-sinusoïdaux (bouclage filtre passe-bande + amplificateur) et les oscillateurs de relaxation.",
      "Mettre en œuvre la chaîne numérique (CAN, Nyquist-Shannon, repliement, filtrage numérique, CNA) et la modulation/démodulation AM.",
    ],
    sections: [
      {
        ref: "2.2",
        titre: "Oscillateurs quasi-sinusoïdaux et de relaxation",
        horaire: "4h",
        items: [
          {
            notion: "Oscillateur quasi-sinusoïdal (filtre passe-bande d'ordre 2 + amplificateur bouclé)",
            attendu: "Condition théorique de gain et fréquence d'auto-oscillation ; inégalité de démarrage ; rôle des non-linéarités dans la stabilisation d'amplitude ; taux de distorsion harmonique.",
          },
          {
            notion: "Oscillateur de relaxation (intégrateur + comparateur à hystérésis)",
            attendu: "Décrire les séquences, exprimer les conditions de basculement et déterminer la période d'oscillation.",
          },
        ],
      },
      {
        ref: "2.3",
        titre: "Électronique numérique (vocation expérimentale)",
        horaire: "3h",
        items: [
          {
            notion: "Échantillonnage, quantification, codage, théorème de Nyquist-Shannon et repliement de spectre",
            attendu: "Choisir durée, nombre d'échantillons et fréquence d'échantillonnage ; comparer filtrage analogique et filtrage numérique (CAN → algorithme → CNA).",
          },
        ],
      },
      {
        ref: "2.4",
        titre: "Modulation et démodulation d'amplitude",
        horaire: "2h",
        items: [
          {
            notion: "Multiplieur analogique vs(t) = k·ve₁·ve₂, modulation AM (taux de modulation, spectre)",
            attendu: "Démodulation par détection d'enveloppe et démodulation synchrone ; influence du taux de modulation et nécessité d'une opération non linéaire.",
          },
        ],
      },
    ],
    activitesNumeriques: [
      "Python : calculer la transformée de Fourier discrète (TFD) d'un signal numérique.",
      "Python : réaliser un filtrage numérique d'un signal issu d'une acquisition et mettre en évidence la limitation liée à l'échantillonnage.",
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 22,
  },

  "fluides-spe-ch1": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année",
    themeOfficiel: "Mécanique des fluides — Viscosité, Cinématique, Dynamique & Bilans",
    reference: "Thème 1 · Parties 1.1 à 1.4",
    volumeHoraire: "26h",
    objectifs: [
      "Décrire un écoulement (descriptions de Lagrange et d'Euler, dérivée particulaire, conservation de la masse, incompressible, irrotationnel).",
      "Caractériser les régimes d'écoulement via le nombre de Reynolds (Hagen-Poiseuille, Stokes, traînée/portance, couche limite).",
      "Appliquer le théorème de Bernoulli et réaliser des bilans macroscopiques dynamiques et thermodynamiques en régime permanent 1D.",
    ],
    sections: [
      {
        ref: "1.1–1.2",
        titre: "Étude phénoménologique (viscosité) & Cinématique des fluides",
        horaire: "10h",
        items: [
          {
            notion: "Modèle du fluide continu (3 échelles), particule de fluide, viscosité dynamique et condition d'adhérence",
            attendu: "Force surfacique en cisaillement simple Vx(y) et force volumique de viscosité admise en écoulement incompressible newtonien.",
          },
          {
            notion: "Descriptions Lagrange/Euler, dérivée particulaire (v·grad)v, bilans de masse, div(v) = 0 et potentiel des vitesses",
            attendu: "Conservation du débit volumique, vitesse débitante, condition d'imperméabilité ; lecture de cartes de champs de vitesses.",
          },
        ],
      },
      {
        ref: "1.3",
        titre: "Dynamique des fluides (PFD sur une particule fluide)",
        horaire: "8h",
        items: [
          {
            notion: "Nombre de Reynolds (rapport τ_diffusion / τ_convection), loi de Hagen-Poiseuille et résistance hydraulique",
            attendu: "Établir Hagen-Poiseuille en conduite cylindrique laminaire incompressible ; adimensionnement et notion de similitude.",
          },
          {
            notion: "Traînée d'une sphère (loi de Stokes, Cx(Re)), écoulement parfait, couche limite, traînée/portance d'une aile (Cx, Cz)",
            attendu: "Approche descriptive et exploitation de graphes expérimentaux (laminaire vs turbulent, influence de l'incidence).",
          },
        ],
      },
      {
        ref: "1.4",
        titre: "Bilans dynamiques et thermodynamiques (systèmes ouverts 1D)",
        horaire: "8h",
        items: [
          {
            notion: "Théorème de Bernoulli (écoulement parfait, incompressible, homogène) : Venturi, débitmètre, tube de Pitot",
            attendu: "Bilans de quantité de mouvement, moment cinétique, énergie cinétique/mécanique, énergie interne et entropie sur un système industriel (turbine, réacteur, éolienne).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Attention PSI : les équations d'Euler et de Navier-Stokes ne sont PAS au programme officiel de PSI (on applique le PFD à la particule fluide).",
      "Toute formulation générale des théorèmes d'Euler et de Reynolds est hors programme.",
      "La forme généralisée de Bernoulli pour fluides compressibles, la fonction de courant, le potentiel complexe, la 2ème viscosité et les écoulements turbulents théoriques sont hors programme.",
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 16,
  },

  "em-spe-ch1": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année",
    themeOfficiel: "Électromagnétisme — Transport de charge (Drude) & Condensateur",
    reference: "Thème 3 · Parties 3.1 & 3.2",
    volumeHoraire: "5h",
    objectifs: [
      "Établir l'équation locale de conservation de la charge et la conductivité électrique dans le modèle microscopique de Drude.",
      "Étudier le condensateur plan idéal, le rôle qualitatif des isolants et la densité volumique d'énergie électrique.",
    ],
    sections: [
      {
        ref: "3.1",
        titre: "Transport de charge et modèle de Drude",
        horaire: "2h",
        items: [
          {
            notion: "Densités ρ et j, équation locale de conservation de la charge, loi d'Ohm locale et modèle de Drude",
            attendu: "Établir σ en régime stationnaire par le modèle de Drude (et en mener une critique via le libre parcours moyen) ; résistance d'un cylindre.",
          },
        ],
      },
      {
        ref: "3.2",
        titre: "Condensateur plan et énergie électrique",
        horaire: "3h",
        items: [
          {
            notion: "Influence électrostatique qualitative, capacité du condensateur plan, rôle des isolants et densité volumique d'énergie",
            attendu: "Établir u_e à partir de E = (1/2)CU² ; modification de permittivité affirmée sans modèle microscopique de polarisation.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Aucune notion sur les conducteurs en équilibre électrostatique n'est exigible.",
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 25,
  },

  "em-spe-ch2": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année",
    themeOfficiel: "Électromagnétisme — Équations de Maxwell, Poynting & Effet de peau",
    reference: "Thème 3 · Partie 3.3",
    volumeHoraire: "6h",
    objectifs: [
      "Maîtriser les équations de Maxwell dans le vide, les relations de passage, l'ARQP et l'équation de Poisson.",
      "Appliquer l'identité de Poynting et étudier l'effet de peau dans un conducteur ohmique.",
    ],
    sections: [
      {
        ref: "3.3",
        titre: "Équations de Maxwell, énergie EM et effet de peau",
        horaire: "6h",
        items: [
          {
            notion: "Équations de Maxwell dans le vide, relations de passage, ARQP/ARQS et équation de Poisson",
            attendu: "Compléter la topographie (évasement des tubes de champ, évaluation de E sur réseau d'équipotentielles).",
          },
          {
            notion: "Densité d'énergie EM, vecteur de Poynting, identité de Poynting (locale et intégrale) et effet de peau",
            attendu: "Montrer sur un fil cylindrique que le flux de Poynting entrant compense l'effet Joule ; critère du conducteur parfait via l'épaisseur de peau.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 26,
  },

  "em-induction-ch1": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année",
    themeOfficiel: "Électromagnétisme & Conversion de puissance — Laplace, Induction, Machines & Électronique de puissance",
    reference: "Thème 3 (3.4 & 3.5) + Thème 4 (4.2 & 4.3)",
    volumeHoraire: "26h",
    objectifs: [
      "Évaluer les actions de Laplace, les phénomènes d'induction (Faraday, Lenz, mutuelle, courants de Foucault et feuilletage).",
      "Maîtriser les convertisseurs électromécaniques (contacteur, machine synchrone, machine à courant continu) et électroniques (hacheur, redresseur, onduleur).",
    ],
    sections: [
      {
        ref: "3.4–3.5",
        titre: "Forces de Laplace et induction électromagnétique",
        horaire: "10h",
        items: [
          {
            notion: "Actions de Laplace (rails, spire rectangulaire, aimant, champ tournant), loi de Faraday et loi de Lenz",
            attendu: "Auto-induction, mutuelle induction (M ≤ √(L₁L₂) établi), énergie magnétique, courants de Foucault dans un cylindre (rôle du feuilletage) et moteur CC à entrefer plan.",
          },
        ],
      },
      {
        ref: "4.2",
        titre: "Conversion électromécanique (spécificité PSI)",
        horaire: "11h",
        items: [
          {
            notion: "Contacteur électromagnétique (F = ∂Em/∂x admise)",
            attendu: "Assimilé à un relais à entrefer variable.",
          },
          {
            notion: "Machine synchrone diphasée bipolaire à pôles lisses et excitation séparée",
            attendu: "Champs glissants statorique/rotorique, synchronisme, couple Γ = ∂Em/∂θ (admise), stabilité, autopilotage qualitatif, Fresnel et réversibilité.",
          },
          {
            notion: "Machine à courant continu (MCC) bipolaire à excitation séparée",
            attendu: "Rôle du collecteur, Γ = Φ·i et e = Φ·Ω, caractéristique (Ω, Γ), démarrage sous charge visqueuse et réversibilité.",
          },
        ],
      },
      {
        ref: "4.3",
        titre: "Conversion électronique de puissance (spécificité PSI)",
        horaire: "5h",
        items: [
          {
            notion: "Interrupteurs idéaux (diode, transistor), sources de tension/courant et règle d'association",
            attendu: "Hacheur série (chronogrammes, ondulation en courant HF, pilotage MCC), pont redresseur double alternance (4 diodes) et onduleur (MLI sur charge R, L).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le flux coupé, le théorème de Maxwell, la coénergie, les courants triphasés et la puissance réactive sont hors programme.",
      "Tout calcul de forces de Laplace à partir de l'énergie magnétique (hors formules admises en 4.2) et les circuits de commande électroniques sont hors programme.",
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 27,
  },

  "em-materiaux-ch2": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année (Cœur PSI)",
    themeOfficiel: "Électromagnétisme & Conversion statique — Milieux ferromagnétiques & Transformateur",
    reference: "Thème 3 (Partie 3.6) + Thème 4 (Partie 4.1)",
    volumeHoraire: "10h",
    objectifs: [
      "Introduire l'aimantation M et l'excitation magnétique H pour réécrire Maxwell-Ampère dans les milieux magnétiques.",
      "Exploiter les cycles d'hystérésis, les circuits magnétiques (avec ou sans entrefer), les pertes fer et le modèle du transformateur parfait.",
    ],
    sections: [
      {
        ref: "3.6",
        titre: "Milieux ferromagnétiques et circuits magnétiques",
        horaire: "5h",
        items: [
          {
            notion: "Aimant permanent, magnéton de Bohr, vecteur aimantation M, courants d'aimantation et excitation magnétique H",
            attendu: "Sources de H (courants libres) vs sources de B (courants libres + aimantation) ; perméabilité relative μr des milieux LHI.",
          },
          {
            notion: "Milieux ferromagnétiques durs/doux et cycles d'hystérésis (H, M) et (H, B)",
            attendu: "Ordres de grandeur de μr ; lien entre aire du cycle d'hystérésis et puissance moyenne dissipée.",
          },
          {
            notion: "Circuit magnétique avec ou sans entrefer, électroaimant et bobine à noyau de fer doux",
            attendu: "Calcul du champ dans l'entrefer, inductance propre, énergie magnétique et pertes (fer par Foucault & hystérésis + pertes cuivre).",
          },
        ],
      },
      {
        ref: "4.1",
        titre: "Conversion électromagnétique statique : Transformateur parfait",
        horaire: "5h",
        items: [
          {
            notion: "Couplage parfait par circuit ferromagnétique torique : rapports de transformation et transfert d'impédance",
            attendu: "Bornes homologues, transport de l'énergie électrique en haute tension, réduction des pertes fer et transformateur d'isolement.",
          },
        ],
      },
    ],
    horsProgramme: [
      "L'électrostatique des milieux diélectriques est hors programme.",
      "La modélisation des pertes/fuites et l'inductance magnétisante du transformateur réel sont hors programme.",
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 29,
  },

  "em-ondes-lignes-ch3": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année",
    themeOfficiel: "Physique des ondes — Ondes EM dans le vide, Plasma dispersif & Câble coaxial",
    reference: "Thème 5 · Parties 5.1 (câble), 5.3 & 5.4",
    volumeHoraire: "11h (+ câble coaxial)",
    objectifs: [
      "Maîtriser la propagation des ondes électromagnétiques dans le vide (polarisation, loi de Malus, réflexion sur métal parfait, pression de radiation).",
      "Étudier la dispersion dans un plasma dilué (fréquence de coupure, ondes évanescentes, vitesse de groupe) et la propagation dans un câble coaxial sans pertes.",
    ],
    sections: [
      {
        ref: "5.3",
        titre: "Ondes électromagnétiques dans le vide",
        horaire: "5h",
        items: [
          {
            notion: "Équations de propagation, OPPH, domaines spectraux et correspondance flux de Poynting / flux de photons",
            attendu: "Polarisation rectiligne, loi de Malus (polariseurs et lames à retard en TP).",
          },
          {
            notion: "Réflexion normale sur un conducteur parfait et pression de radiation",
            attendu: "Calculer onde réfléchie, densité de courant surfacique, coefficient de réflexion en puissance et pression de radiation via la force de Laplace.",
          },
        ],
      },
      {
        ref: "5.4 & 5.1",
        titre: "Dispersion dans un plasma & Câble coaxial sans pertes",
        horaire: "6h+",
        items: [
          {
            notion: "Relation de dispersion, vitesse de phase, vitesse de groupe, paquet d'ondes et propagation dans un plasma",
            attendu: "Conductivité imaginaire pure (absence de dissipation), fréquence de coupure (ionosphère) et onde évanescente dans le domaine réactif.",
          },
          {
            notion: "Ondes de tension/courant dans un câble coaxial sans pertes (L, C linéiques)",
            attendu: "Impédance caractéristique et réflexion en amplitude sur impédance terminale nulle, infinie ou résistive.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Le rayonnement dipolaire et la diffusion Rayleigh ne figurent pas au programme PSI (spécifiques MP/PC).",
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 35,
  },

  "ondes-spe-ch1": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année (Cœur PSI)",
    themeOfficiel: "Physique des ondes — Corde vibrante, Câble coaxial & Ondes sonores dans les fluides",
    reference: "Thème 5 · Parties 5.1 & 5.2",
    volumeHoraire: "15h",
    objectifs: [
      "Maîtriser la propagation 1D non dispersive (corde vibrante, modes propres, corde de Melde, câble coaxial).",
      "Étudier les ondes acoustiques dans les fluides (équation de d'Alembert, impédance acoustique, énergie, réflexion/transmission, adaptation d'impédance et effet Doppler).",
    ],
    sections: [
      {
        ref: "5.1",
        titre: "Propagation unidimensionnelle non dispersive",
        horaire: "7h",
        items: [
          {
            notion: "Corde vibrante : équation de d'Alembert, OPPH, interférences mécaniques (Fresnel) et ondes stationnaires",
            attendu: "Séparation des variables, nœuds/ventres, modes propres (extrémités fixes) et résonance en oscillations forcées (corde de Melde).",
          },
          {
            notion: "Câble coaxial sans pertes : impédance caractéristique et réflexion en amplitude",
            attendu: "Étude pour impédance terminale nulle, infinie ou résistive.",
          },
        ],
      },
      {
        ref: "5.2",
        titre: "Ondes sonores dans les fluides",
        horaire: "8h",
        items: [
          {
            notion: "Approximation acoustique (écoulement parfait eulérien), célérité du son et impédance acoustique Z = p/v",
            attendu: "Célérité en fonction de T dans un gaz parfait ; ordres de grandeur dans l'air et dans l'eau.",
          },
          {
            notion: "Aspects énergétiques (densité, vecteur flux énergétique, intensité et niveau sonore en dB)",
            attendu: "Réflexion/transmission sous incidence normale à une interface plane, adaptation d'impédance (échographie médicale).",
          },
          {
            notion: "Onde sonore sphérique divergente (∝ 1/r) et effet Doppler acoustique",
            attendu: "Principe de mesure de vitesse par décalage Doppler.",
          },
        ],
      },
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 33,
  },

  "optique-spe-ch1": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année",
    themeOfficiel: "Optique — Interférences (Trous d'Young) & Réseau plan",
    reference: "Thème 6 · Parties 6.1 & 6.2",
    volumeHoraire: "11h",
    objectifs: [
      "Appliquer le modèle scalaire, le chemin optique, le théorème de Malus-Dupin et la formule de Fresnel au dispositif des trous d'Young.",
      "Maîtriser la relation fondamentale du réseau plan, le pouvoir dispersif et le critère de Rayleigh.",
    ],
    sections: [
      {
        ref: "6.1",
        titre: "Interférences de deux ondes cohérentes",
        horaire: "7h",
        items: [
          {
            notion: "Modèle scalaire, chemin optique, surfaces d'onde, Malus-Dupin (admis), récepteurs et formule de Fresnel",
            attendu: "Champ d'interférence, différence de marche, ordre d'interférence et contraste (visibilité).",
          },
          {
            notion: "Trous d'Young ponctuels (observation à grande distance finie et à l'infini)",
            attendu: "Franges non localisées ; perte de contraste par élargissement angulaire de la source (critère Δp ≥ 1/2) ; interprétation qualitative en lumière blanche.",
          },
        ],
      },
      {
        ref: "6.2",
        titre: "Étude du réseau plan",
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
      "Attention PSI : l'étude de tout dispositif interférentiel autre que les trous d'Young (notamment l'interféromètre de Michelson) n'est PAS exigible en PSI !",
      "La notion de train d'onde, l'étude générale de la cohérence et le calcul analytique de l'intensité lumineuse du réseau sont hors programme.",
    ],
    noteFiliere: "Différence majeure avec MP : en PSI, seul le dispositif des trous d'Young est exigible en interférences (pas de Michelson au programme).",
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 36,
  },

  "thermo-spe-ch1": {
    status: "in_programme",
    filiereLabel: "PSI · 2ème année",
    themeOfficiel: "Thermodynamique — Conduction thermique, Ondes thermiques & Diffusion de particules (Fick)",
    reference: "Thème 7 · Parties 7.1 & 7.2",
    volumeHoraire: "8h",
    objectifs: [
      "Établir l'équation de la diffusion thermique (1D cartésien, cylindrique, sphérique), la résistance thermique, l'analogie RC (ARQS) et les ondes thermiques.",
      "Traiter la diffusion de particules (loi de Fick) par analogie directe avec la conduction thermique et le transport de charge.",
    ],
    sections: [
      {
        ref: "7.1",
        titre: "Conduction thermique et ondes thermiques",
        horaire: "5h",
        items: [
          {
            notion: "Équilibre thermodynamique local, loi de Fourier, équation de diffusion (avec ou sans source effet Joule)",
            attendu: "Analyse dimensionnelle (échelles spatiale et temporelle), conditions aux limites (loi de Newton), résistance thermique (barreau cylindrique exigible) et ARQS (analogie RC).",
          },
          {
            notion: "Ondes thermiques en régime sinusoïdal forcé (spécificité PSI)",
            attendu: "Relation de dispersion, déphasage et distance caractéristique d'atténuation (effet de peau thermique).",
          },
        ],
      },
      {
        ref: "7.2",
        titre: "Diffusion de particules (loi de Fick)",
        horaire: "3h",
        items: [
          {
            notion: "Transfert de masse (diffusion/convection), vecteur densité de courant de particules JN, loi de Fick et équation de diffusion",
            attendu: "Analogie avec Ohm et Fourier ; lien possible avec les paliers de diffusion en électrochimie.",
          },
        ],
      },
    ],
    horsProgramme: [
      "Toute modélisation microscopique des lois de Fourier et de Fick est hors programme.",
      "Le rayonnement thermique (corps noir, Stefan, Wien) et la thermodynamique statistique (Boltzmann) ne sont pas au programme PSI.",
    ],
    activitesNumeriques: [
      "Python : résoudre l'équation de la diffusion thermique 1D par une méthode des différences finies (Euler explicite).",
    ],
    pdfUrl: PDF_PSI,
    pdfLabel: LABEL_PSI,
    pdfPage: 38,
  },

  "meca-solide-ch1": {
    status: "in_programme",
    filiereLabel: "PSI (Acquis PCSI 1ère année réinvestis aux concours)",
    themeOfficiel: "Mécanique du solide — Acquis de 1ère année PCSI (Parties 3.9 & 3.10) & TP Spé",
    reference: "PCSI 3.9 & 3.10 (11h) + TP22 PSI (Oscillateurs couplés & pendule pesant)",
    volumeHoraire: "11h (Sup) + TP Spé",
    objectifs: [
      "Réinvestir l'ensemble des théorèmes généraux des systèmes fermés et du solide en translation ou en rotation autour d'un axe fixe vus en PCSI.",
      "Exploiter en Spé le portrait de phase du pendule pesant, la mesure du moment d'inertie et les oscillateurs couplés (TP22 PSI).",
    ],
    sections: [
      {
        ref: "PCSI 3.9–3.10",
        titre: "Socle de mécanique du solide exigible au concours PSI",
        horaire: "11h",
        items: [
          {
            notion: "Système fermé, centre de masse G, référentiel barycentrique, théorèmes du centre de masse et du moment cinétique",
            attendu: "Seules les forces extérieures interviennent dans les théorèmes globaux ; lois de Coulomb du frottement de glissement.",
          },
          {
            notion: "Solide en translation et en rotation autour d'un axe fixe : moment d'inertie, liaison pivot, pendule pesant et de torsion",
            attendu: "Énergie cinétique de rotation, nullité du travail des forces intérieures pour un solide indéformable ; système déformable (tabouret d'inertie).",
          },
        ],
      },
    ],
    horsProgramme: [
      "Tout calcul d'intégrale de moment d'inertie est hors programme (l'expression de J est fournie).",
      "Le mouvement composé général (translation + rotation autour d'un axe mobile) est exclu.",
    ],
    noteFiliere: "En voie PCSI → PSI, la mécanique du solide est enseignée dès la 1ère année (PCSI 3.9 & 3.10) et reste pleinement exigible aux concours PSI (avec prolongement expérimental en TP22).",
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 25,
  },

  "astro-ch1": {
    status: "approfondissement",
    filiereLabel: "PSI · Approfondissement Concours",
    themeOfficiel: "Prolongement — Forces centrales, Lois de Kepler & Gravitation (Acquis PCSI)",
    reference: "S'appuie sur PCSI 3.7 (Forces centrales) & 6.1 (Théorème de Gauss gravitationnel)",
    objectifs: [
      "Réinvestir les lois de Kepler, l'énergie potentielle effective et le théorème de Gauss gravitationnel dans des sujets de concours PSI.",
    ],
    sections: [
      {
        ref: "PCSI 3.7 & 6.1",
        titre: "Notions officielles réinvesties",
        items: [
          {
            notion: "Forces centrales conservatives, loi des aires, lois de Kepler, orbites circulaires/elliptiques et vitesses cosmiques",
            attendu: "Satellites géostationnaires, vitesse en orbite basse, vitesse de libération et analogie Gauss gravitationnel.",
          },
        ],
      },
    ],
    noteFiliere: "L'astrophysique avancée est traitée comme approfondissement concours ; tout modèle spécifique (étoile à neutrons, viriel…) est toujours guidé par l'énoncé.",
    pdfUrl: PDF_PCSI,
    pdfLabel: LABEL_PCSI,
    pdfPage: 24,
  },

  ...buildChimieProgrammes("PSI"),
};
