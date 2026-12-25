/**
 * Correspondance entre les chapitres de la plateforme et les 33 résumés PDF
 * individuels découpés depuis le mémento de 224 pages (`private/resumes/*.pdf`).
 *
 * Chaque étudiant ouvre ainsi uniquement les 4 à 10 pages de SON chapitre
 * (et le professeur peut librement modifier ou supprimer chaque fiche par filière).
 */
export interface ChapterResumeSpec {
  id: string;
  titre: string;
  sous: string;
  url: string;
}

const R = {
  signaux01: {
    id: "resume-signaux-01-electrocinetique",
    titre: "Résumé — Lois de l'électrocinétique (ARQS & Dipôles)",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/signaux-01-electrocinetique.pdf",
  },
  signaux02: {
    id: "resume-signaux-02-circuits-ordre-1",
    titre: "Résumé — Circuits linéaires du 1er ordre (RC, RL)",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/signaux-02-circuits-ordre-1.pdf",
  },
  signaux03: {
    id: "resume-signaux-03-circuits-ordre-2",
    titre: "Résumé — Circuits linéaires du 2e ordre (RLC)",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/signaux-03-circuits-ordre-2.pdf",
  },
  signaux04: {
    id: "resume-signaux-04-rsf-filtre-ordre-1",
    titre: "Résumé — Régime sinusoïdal forcé (RSF) & Filtres d'ordre 1",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/signaux-04-rsf-filtre-ordre-1.pdf",
  },
  signaux05: {
    id: "resume-signaux-05-filtres-ordre-2-resonance",
    titre: "Résumé — Filtres d'ordre 2, Résonance & Signaux périodiques",
    sous: "10 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/signaux-05-filtres-ordre-2-resonance.pdf",
  },
  signaux06: {
    id: "resume-signaux-06-champ-magnetique",
    titre: "Résumé — Champ magnétique et ses actions",
    sous: "4 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/signaux-06-champ-magnetique.pdf",
  },
  signaux07: {
    id: "resume-signaux-07-induction-circuit-fixe",
    titre: "Résumé — Induction : circuit fixe dans un champ variable",
    sous: "4 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/signaux-07-induction-circuit-fixe.pdf",
  },
  signaux08: {
    id: "resume-signaux-08-conversion-electromecanique",
    titre: "Résumé — Conversion électromécanique de puissance",
    sous: "4 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/signaux-08-conversion-electromecanique.pdf",
  },
  meca01: {
    id: "resume-meca-01-cinematique",
    titre: "Résumé — Cinématique du point matériel",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/meca-01-cinematique.pdf",
  },
  meca02: {
    id: "resume-meca-02-dynamique",
    titre: "Résumé — Dynamique du point matériel & Lois de Newton",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/meca-02-dynamique.pdf",
  },
  meca03: {
    id: "resume-meca-03-oscillateurs",
    titre: "Résumé — Oscillateurs mécaniques",
    sous: "4 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/meca-03-oscillateurs.pdf",
  },
  meca04: {
    id: "resume-meca-04-energie-travail-puissance",
    titre: "Résumé — Énergie, travail et puissance",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/meca-04-energie-travail-puissance.pdf",
  },
  meca05: {
    id: "resume-meca-05-particules-chargees",
    titre: "Résumé — Mouvement de particules chargées",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/meca-05-particules-chargees.pdf",
  },
  meca06: {
    id: "resume-meca-06-moment-cinetique",
    titre: "Résumé — Loi du moment cinétique",
    sous: "4 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/meca-06-moment-cinetique.pdf",
  },
  meca07: {
    id: "resume-meca-07-forces-centrales",
    titre: "Résumé — Champ de force centrale conservatif",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/meca-07-forces-centrales.pdf",
  },
  meca08: {
    id: "resume-meca-08-mecanique-solide",
    titre: "Résumé — Introduction à la mécanique du solide",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/meca-08-mecanique-solide.pdf",
  },
  ondes01: {
    id: "resume-ondes-01-optique-geometrique",
    titre: "Résumé — Lois de l'optique géométrique",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/ondes-01-optique-geometrique.pdf",
  },
  ondes02: {
    id: "resume-ondes-02-formation-images",
    titre: "Résumé — Formation des images & Instruments",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/ondes-02-formation-images.pdf",
  },
  ondes03: {
    id: "resume-ondes-03-propagation-signal",
    titre: "Résumé — Propagation d'un signal & Ondes",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/ondes-03-propagation-signal.pdf",
  },
  ondes04: {
    id: "resume-ondes-04-mecanique-quantique",
    titre: "Résumé — Introduction à la mécanique quantique",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/ondes-04-mecanique-quantique.pdf",
  },
  chimie01: {
    id: "resume-chimie-01-molecules-solvants",
    titre: "Résumé — Molécules et solvants",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/chimie-01-molecules-solvants.pdf",
  },
  chimie02: {
    id: "resume-chimie-02-transformation-matiere",
    titre: "Résumé — Transformation de la matière",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/chimie-02-transformation-matiere.pdf",
  },
  chimie03: {
    id: "resume-chimie-03-acido-basique",
    titre: "Résumé — Équilibre acido-basique en solution aqueuse",
    sous: "10 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/chimie-03-acido-basique.pdf",
  },
  chimie04: {
    id: "resume-chimie-04-cinetique",
    titre: "Résumé — Cinétique chimique",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/chimie-04-cinetique.pdf",
  },
  chimie05: {
    id: "resume-chimie-05-solides-cristallins",
    titre: "Résumé — Solides cristallins",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/chimie-05-solides-cristallins.pdf",
  },
  chimie06: {
    id: "resume-chimie-06-dissolution-precipitation",
    titre: "Résumé — Dissolution et précipitation",
    sous: "4 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/chimie-06-dissolution-precipitation.pdf",
  },
  chimie07: {
    id: "resume-chimie-07-oxydoreduction",
    titre: "Résumé — Réactions d'oxydo-réduction",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/chimie-07-oxydoreduction.pdf",
  },
  chimie08: {
    id: "resume-chimie-08-diagramme-eph",
    titre: "Résumé — Diagrammes potentiel-pH (E-pH)",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/chimie-08-diagramme-eph.pdf",
  },
  thermo01: {
    id: "resume-thermo-01-introduction",
    titre: "Résumé — Introduction à la thermodynamique",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/thermo-01-introduction.pdf",
  },
  thermo02: {
    id: "resume-thermo-02-energie-transformations",
    titre: "Résumé — Énergies échangées & Transformations",
    sous: "8 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/thermo-02-energie-transformations.pdf",
  },
  thermo03: {
    id: "resume-thermo-03-premier-principe",
    titre: "Résumé — Le premier principe de la thermodynamique",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/thermo-03-premier-principe.pdf",
  },
  thermo04: {
    id: "resume-thermo-04-second-principe",
    titre: "Résumé — Le second principe de la thermodynamique",
    sous: "6 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/thermo-04-second-principe.pdf",
  },
  thermo05: {
    id: "resume-thermo-05-machines-thermiques",
    titre: "Résumé — Machines thermiques",
    sous: "5 pages · Fiche de révision ciblée · prepasciences.com",
    url: "/resumes/thermo-05-machines-thermiques.pdf",
  },
} as const satisfies Record<string, ChapterResumeSpec>;

export const CHAPTER_RESUMES_BY_ID: Record<string, ChapterResumeSpec[]> = {
  // Électronique Sup & Spé
  "elec-sup-ch1": [R.signaux01],
  "elec-sup-ch2": [R.signaux01],
  "elec-sup-ch3": [R.signaux02, R.signaux03],
  "elec-sup-ch4": [R.signaux04],
  "elec-sup-ch5": [R.signaux04, R.signaux05],
  "elec-spe-ch1": [R.signaux05],

  // Électromagnétisme & Induction
  "em-sup-ch1": [R.meca05],
  "em-sup-ch2": [R.signaux06],
  "em-induction-ch1": [R.signaux07, R.signaux08],

  // Mécanique Sup & Spé
  "meca-sup-ch1": [R.meca01],
  "meca-sup-ch2": [R.meca02],
  "meca-sup-ch3": [R.meca04],
  "meca-sup-ch4": [R.meca03],
  "meca-sup-ch5": [R.meca06],
  "meca-sup-ch6": [R.meca07],
  "meca-solide-ch1": [R.meca08],

  // Optique, Ondes & Quantique
  "optique-sup-ch1": [R.ondes01],
  "optique-sup-ch2": [R.ondes02],
  "ondes-spe-ch1": [R.ondes03],
  "quantique-spe-ch1": [R.ondes04],

  // Thermodynamique Sup
  "thermo-sup-ch1": [R.thermo01],
  "thermo-sup-ch3": [R.thermo02, R.thermo03],
  "thermo-sup-ch4": [R.thermo04],
  "thermo-sup-ch5": [R.thermo05],

  // Chimie Sup
  "chimie-sup-ch1": [R.chimie02],
  "chimie-sup-ch2": [R.chimie03],
  "chimie-sup-ch4": [R.chimie06],
  "chimie-sup-ch5": [R.chimie07],
  "chimie-sup-ch6": [R.chimie08],
  "chimie-sup-ch7": [R.chimie04],
  "chimie-sup-ch10": [R.chimie01],
  "chimie-sup-ch11": [R.chimie05],

  // Chimie Spé
  "chimie-archi-ch1": [R.chimie01],
  "chimie-cristallo-ch2": [R.chimie05],
  "chimie-thermo-ch3": [R.chimie02],
  "chimie-cinetique-ch4": [R.chimie04],
  "chimie-solutions-ch5": [R.chimie03, R.chimie06],
  "chimie-electrochimie-ch6": [R.chimie07, R.chimie08],
};
