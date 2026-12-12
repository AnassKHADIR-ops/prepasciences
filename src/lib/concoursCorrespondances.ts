/**
 * Moteur de correspondances pédagogiques intelligentes — PrépaSciences
 * Relie les 1 646 épreuves de concours (2000–2026), les 40 notions fines du programme CPGE,
 * les chapitres de cours (Sup/Spé) et les 144 exercices d'entraînement séparés (24 Jours).
 */

import {
  ConcoursBlock,
  EpreuveItem,
  FiliereConcours,
  parseEpreuveFilieres,
} from "@/components/eddams/pcConcoursData";
import {
  EXERCICES_SEPARES_DATA,
  ExerciceSepareItem,
} from "@/data/exercicesSeparesData";

export interface SousThemeItem {
  id: string;
  label: string;
  shortLabel: string;
  themeParent: string;
  chapitresIds: string[];
}

export const SOUS_THEMES_CATALOG: SousThemeItem[] = [
  // Électronique
  { id: "circuits_arqs_reseaux", label: "Circuits électriques (ARQS, Kirchhoff, Thévenin)", shortLabel: "Circuits ARQS & Réseaux", themeParent: "electronique", chapitresIds: ["elec-sup-ch1", "elec-sup-ch2"] },
  { id: "regimes_transitoires_rc_rl_rlc", label: "Régimes transitoires (RC, RL, RLC)", shortLabel: "Régimes transitoires", themeParent: "electronique", chapitresIds: ["elec-sup-ch3"] },
  { id: "regime_sinusoidal_resonance", label: "Régime sinusoïdal forcé (RSF) & Résonance", shortLabel: "RSF & Impédances", themeParent: "electronique", chapitresIds: ["elec-sup-ch4"] },
  { id: "filtrage_lineaire_bode", label: "Filtrage linéaire & Diagrammes de Bode", shortLabel: "Filtrage & Bode", themeParent: "electronique", chapitresIds: ["elec-sup-ch5", "elec-spe-ch1"] },
  { id: "aop_ali_montages", label: "Amplificateur Opérationnel (AOP / ALI)", shortLabel: "AOP / ALI", themeParent: "electronique", chapitresIds: ["elec-sup-ch6"] },
  { id: "analyse_spectrale_fourier", label: "Analyse spectrale, Fourier & Traitement du signal", shortLabel: "Analyse spectrale", themeParent: "electronique", chapitresIds: ["elec-spe-ch1"] },
  { id: "electronique_numerique_modulation", label: "Modulation, Démodulation & CAN/CNA", shortLabel: "Modulation & Numérique", themeParent: "electronique", chapitresIds: ["elec-spe-ch2"] },
  { id: "asservissement_oscillateurs_elec", label: "Oscillateurs quasi-sinusoïdaux & Asservissements", shortLabel: "Oscillateurs & Asservissement", themeParent: "electronique", chapitresIds: ["elec-spe-ch2", "elec-sup-ch6"] },
  // Électromagnétisme
  { id: "electrostatique_gauss_dipole", label: "Électrostatique (Gauss, Dipôle, Condensateurs)", shortLabel: "Électrostatique & Gauss", themeParent: "electromagnetisme", chapitresIds: ["em-sup-ch1"] },
  { id: "magnetostatique_ampere_dipole", label: "Magnétostatique (Ampère, Biot-Savart, Dipôle)", shortLabel: "Magnétostatique", themeParent: "electromagnetisme", chapitresIds: ["em-sup-ch2"] },
  { id: "induction_electromagnetique_laplace", label: "Induction, Rails de Laplace & Conversion électromécanique", shortLabel: "Induction & Laplace", themeParent: "electromagnetisme", chapitresIds: ["em-induction-ch1", "em-spe-ch2"] },
  { id: "conduction_ohm_drude", label: "Conduction électrique, Drude, Effet Hall & Effet de peau", shortLabel: "Drude & Effet de peau", themeParent: "electromagnetisme", chapitresIds: ["em-spe-ch1"] },
  { id: "equations_maxwell_poynting", label: "Équations de Maxwell & Énergie (Poynting)", shortLabel: "Maxwell & Poynting", themeParent: "electromagnetisme", chapitresIds: ["em-spe-ch2"] },
  { id: "ondes_electromagnetiques_milieux", label: "Ondes électromagnétiques, Plasmas, Guides & Lignes", shortLabel: "Ondes EM & Guides", themeParent: "electromagnetisme", chapitresIds: ["em-spe-ch2", "em-ondes-lignes-ch3"] },
  { id: "materiaux_magnetiques_ferro", label: "Matériaux ferromagnétiques, Hystérésis & Transformateurs", shortLabel: "Ferromagnétisme", themeParent: "electromagnetisme", chapitresIds: ["em-materiaux-ch2"] },
  // Thermodynamique
  { id: "gaz_parfait_equilibre_thermo", label: "Gaz parfaits, Gaz réels & Équilibre thermodynamique", shortLabel: "Gaz & Équilibres", themeParent: "thermodynamique", chapitresIds: ["thermo-sup-ch1"] },
  { id: "premier_second_principe", label: "1er & 2nd principes, Entropie & Bilans énergétiques", shortLabel: "1er & 2nd Principes", themeParent: "thermodynamique", chapitresIds: ["thermo-sup-ch3", "thermo-sup-ch4"] },
  { id: "machines_thermiques_cycles", label: "Machines thermiques, Cycles (Carnot, Stirling, Diesel)", shortLabel: "Machines thermiques", themeParent: "thermodynamique", chapitresIds: ["thermo-sup-ch5"] },
  { id: "changement_etat_corps_pur", label: "Changements d'état d'un corps pur & Clapeyron", shortLabel: "Changements d'état", themeParent: "thermodynamique", chapitresIds: ["thermo-sup-ch6"] },
  { id: "conduction_diffusion_thermique", label: "Conduction thermique, Loi de Fourier & Équation de la chaleur", shortLabel: "Diffusion thermique", themeParent: "thermodynamique", chapitresIds: ["thermo-spe-ch1"] },
  { id: "rayonnement_thermique_convection", label: "Rayonnement thermique (Stefan-Boltzmann, Corps noir)", shortLabel: "Rayonnement thermique", themeParent: "thermodynamique", chapitresIds: ["thermo-spe-ch1"] },
  { id: "physique_statistique_boltzmann", label: "Physique statistique & Facteur de Boltzmann", shortLabel: "Physique statistique", themeParent: "thermodynamique", chapitresIds: ["thermo-stat-ch1"] },
  { id: "diffusion_particules_fick", label: "Diffusion de particules & Loi de Fick", shortLabel: "Diffusion (Fick)", themeParent: "thermodynamique", chapitresIds: ["thermo-stat-ch1"] },
  // Mécanique
  { id: "dynamique_point_newton", label: "Cinématique & Dynamique du point (Lois de Newton)", shortLabel: "Dynamique du point", themeParent: "mecanique", chapitresIds: ["meca-sup-ch1", "meca-sup-ch2"] },
  { id: "energetique_mecanique", label: "Énergétique du point matériel & Stabilité", shortLabel: "Énergétique mécanique", themeParent: "mecanique", chapitresIds: ["meca-sup-ch3"] },
  { id: "oscillateurs_mecaniques", label: "Oscillateurs mécaniques, Pendules & Couplés", shortLabel: "Oscillateurs mécaniques", themeParent: "mecanique", chapitresIds: ["meca-sup-ch4"] },
  { id: "moment_cinetique_solide", label: "Moment cinétique, Mécanique du solide & Frottement", shortLabel: "Solide & Moment cinétique", themeParent: "mecanique", chapitresIds: ["meca-sup-ch5", "meca-solide-ch1"] },
  { id: "forces_centrales_kepler", label: "Forces centrales, Satellites & Lois de Kepler", shortLabel: "Forces centrales & Kepler", themeParent: "mecanique", chapitresIds: ["meca-sup-ch6"] },
  { id: "referentiels_non_galileens_coriolis", label: "Référentiels non galiléens, Coriolis & Marées", shortLabel: "Coriolis & Marées", themeParent: "mecanique", chapitresIds: ["meca-sup-ch7"] },
  { id: "astrophysique_gravitation", label: "Astrophysique, Étoiles & Gravitation avancée", shortLabel: "Astrophysique", themeParent: "mecanique", chapitresIds: ["astro-ch1", "meca-sup-ch6"] },
  // Fluides
  { id: "statique_fluides_archimede", label: "Statique des fluides, Archimède & Capillarité", shortLabel: "Statique des fluides", themeParent: "fluides", chapitresIds: ["thermo-sup-ch2"] },
  { id: "dynamique_fluides_navier_stokes", label: "Dynamique des fluides (Bernoulli, Euler, Navier-Stokes)", shortLabel: "Bernoulli & Navier-Stokes", themeParent: "fluides", chapitresIds: ["fluides-spe-ch1"] },
  { id: "viscosite_ecoulements_reynolds", label: "Viscosité, Nombre de Reynolds & Pertes de charge", shortLabel: "Viscosité & Reynolds", themeParent: "fluides", chapitresIds: ["fluides-spe-ch1"] },
  // Optique & Ondes
  { id: "optique_geometrique_refraction", label: "Optique géométrique (Snell-Descartes, Fibres)", shortLabel: "Réfraction & Fibres", themeParent: "optique_ondes", chapitresIds: ["optique-sup-ch1"] },
  { id: "optique_geometrique_instruments", label: "Lentilles minces & Instruments d'optique", shortLabel: "Lentilles & Instruments", themeParent: "optique_ondes", chapitresIds: ["optique-sup-ch2"] },
  { id: "interferences_michelson", label: "Interférences lumineuses, Young & Michelson", shortLabel: "Interférences & Michelson", themeParent: "optique_ondes", chapitresIds: ["optique-spe-ch1"] },
  { id: "diffraction_reseaux_laser", label: "Diffraction, Réseaux optiques & Lasers", shortLabel: "Diffraction & Laser", themeParent: "optique_ondes", chapitresIds: ["optique-spe-ch1"] },
  { id: "ondes_mecaniques_acoustique", label: "Ondes mécaniques (Cordes) & Acoustique", shortLabel: "Ondes & Acoustique", themeParent: "optique_ondes", chapitresIds: ["ondes-spe-ch1"] },
  // Quantique
  { id: "quantique_schrodinger_puits", label: "Schrödinger, Dualité, Puits de potentiel & Effet tunnel", shortLabel: "Schrödinger & Tunnel", themeParent: "quantique", chapitresIds: ["quantique-spe-ch1"] },
  { id: "physique_atomique_nucleaire_laser", label: "Physique atomique, Photons (Bohr, Laser) & Nucléaire", shortLabel: "Atomes, Photons & Nucléaire", themeParent: "quantique", chapitresIds: ["quantique-spe-ch1"] },
  // Chimie
  { id: "atomistique_liaisons_om", label: "Atomistique, Lewis/VSEPR & Orbitales moléculaires", shortLabel: "Atomistique & OM", themeParent: "chimie_archi", chapitresIds: ["chimie-archi-ch1", "chimie-sup-ch9", "chimie-sup-ch10"] },
  { id: "cristallographie_solides", label: "Cristallographie, Mailles (CFC, CC) & Solides", shortLabel: "Cristallographie", themeParent: "chimie_archi", chapitresIds: ["chimie-cristallo-ch2", "chimie-sup-ch11"] },
  { id: "thermochimie_equilibres_ellingham", label: "Thermochimie, Équilibres & Diagrammes d'Ellingham", shortLabel: "Thermochimie & Ellingham", themeParent: "chimie_solutions", chapitresIds: ["chimie-thermo-ch3"] },
  { id: "cinetique_chimique", label: "Cinétique chimique, Ordres, Arrhenius & AEQS", shortLabel: "Cinétique chimique", themeParent: "chimie_solutions", chapitresIds: ["chimie-cinetique-ch4", "chimie-sup-ch7", "chimie-sup-ch8"] },
  { id: "acides_bases_precipitation_complexation", label: "Solutions aqueuses : Acides-Bases, Précipitation & Complexation", shortLabel: "Acides-Bases & Solubilité", themeParent: "chimie_solutions", chapitresIds: ["chimie-solutions-ch5", "chimie-sup-ch2", "chimie-sup-ch3", "chimie-sup-ch4"] },
  { id: "electrochimie_piles_eph_courbes_ie", label: "Électrochimie, Piles, Diagrammes E-pH & Courbes i-E", shortLabel: "Diagrammes E-pH & Piles", themeParent: "chimie_solutions", chapitresIds: ["chimie-electrochimie-ch6", "chimie-sup-ch5", "chimie-sup-ch6"] },
  { id: "chimie_organique_synthese", label: "Chimie Organique : Stéréochimie, Mécanismes & Synthèse", shortLabel: "Synthèse organique", themeParent: "chimie_orga", chapitresIds: ["chimie-orga-ch7"] },
  { id: "spectroscopie_rmn_ir_uv", label: "Spectroscopies moléculaires (RMN, IR, UV-Visible)", shortLabel: "Spectroscopie RMN/IR", themeParent: "chimie_orga", chapitresIds: ["chimie-orga-ch7"] },
  { id: "polymeres_materiaux_chimie", label: "Polymères, Matériaux & Chimie industrielle", shortLabel: "Polymères & Matériaux", themeParent: "chimie_orga", chapitresIds: ["chimie-materiaux-ch8"] },
  // Transversal
  { id: "modelisation_python_incertitudes", label: "Modélisation numérique (Python) & Incertitudes", shortLabel: "Python & Modélisation", themeParent: "tp_oraux", chapitresIds: [] },
  { id: "oraux_tp_experimentaux", label: "Planches d'Oraux & Travaux Pratiques", shortLabel: "Oraux & TP", themeParent: "tp_oraux", chapitresIds: [] },
];

export const SOUS_THEME_MAP: Record<string, SousThemeItem> = Object.fromEntries(
  SOUS_THEMES_CATALOG.map((st) => [st.id, st])
);

export interface SimilarConcoursMatch {
  blockId: string;
  blockTitre: string;
  blockShortTitre: string;
  blockIcon: string;
  epreuve: EpreuveItem;
  filieres: FiliereConcours[];
  hasEnonce: boolean;
  hasCorrige: boolean;
  scorePct: number;
  sharedSousThemes: string[];
  sharedThemes: string[];
}

export interface RelatedExerciseMatch {
  exercice: ExerciceSepareItem;
  sharedSousThemes: string[];
  scorePct: number;
}

export interface ChapterConcoursMatch {
  blockId: string;
  blockShortTitre: string;
  blockIcon: string;
  epreuve: EpreuveItem;
  filieres: FiliereConcours[];
  hasEnonce: boolean;
  hasCorrige: boolean;
  yearNum: number;
  matchedSousThemes: string[];
}

function getHasCorrige(s: EpreuveItem): boolean {
  return (
    (Array.isArray(s.corriges) && s.corriges.some((c) => Boolean(c.url && c.url.trim()))) ||
    Boolean(s.correction && s.correction.trim())
  );
}

function parseYearNum(annee: string | number): number {
  const n = parseInt(String(annee), 10);
  return Number.isNaN(n) ? 1999 : n;
}

/**
 * Calcule les concours les plus similaires à un sujet cliqué afin que l'étudiant
 * s'exerce intelligemment sur les mêmes notions / chapitres.
 */
export function findSimilarConcours(
  target: EpreuveItem,
  allBlocks: ConcoursBlock[],
  options?: {
    onlyFiliere?: FiliereConcours | null;
    onlyWithCorrige?: boolean;
    limit?: number;
  }
): SimilarConcoursMatch[] {
  const targetSt = new Set(target.sousThemes || []);
  const targetTh = new Set(target.themes || []);
  const targetCh = new Set(target.chapitresCoursIds || []);
  const targetFils = parseEpreuveFilieres(target.filiere, target.filieres);
  const targetPrimaryTh = (target.themes || [])[0] || "";
  const limit = options?.limit ?? 18;

  if (targetSt.size === 0 && targetTh.size === 0) return [];

  const scored: (SimilarConcoursMatch & { rawScore: number; yearNum: number })[] = [];

  for (const blk of allBlocks) {
    const shortTitre = blk.titre.split("—")[0].trim();
    for (const s of blk.sujets) {
      if (s.id && target.id && s.id === target.id) continue;
      const hasEn = Boolean(s.enonce && s.enonce.trim());
      const hasCo = getHasCorrige(s);
      if (!hasEn && !hasCo) continue;
      if (options?.onlyWithCorrige && !hasCo) continue;

      const sFils = parseEpreuveFilieres(s.filiere, s.filieres);
      if (options?.onlyFiliere && !sFils.includes(options.onlyFiliere)) continue;

      const sSt = new Set(s.sousThemes || []);
      const sTh = new Set(s.themes || []);
      const sCh = new Set(s.chapitresCoursIds || []);

      const sharedSt: string[] = [];
      targetSt.forEach((st) => {
        if (sSt.has(st)) sharedSt.push(st);
      });
      const sharedTh: string[] = [];
      targetTh.forEach((th) => {
        if (sTh.has(th)) sharedTh.push(th);
      });

      if (sharedSt.length === 0 && sharedTh.length === 0) continue;

      const stUnionSize = new Set([...targetSt, ...sSt]).size;
      const thUnionSize = new Set([...targetTh, ...sTh]).size;
      let sharedChCount = 0;
      targetCh.forEach((ch) => {
        if (sCh.has(ch)) sharedChCount += 1;
      });
      const chUnionSize = new Set([...targetCh, ...sCh]).size;

      const stJacc = stUnionSize > 0 ? sharedSt.length / stUnionSize : 0;
      const thJacc = thUnionSize > 0 ? sharedTh.length / thUnionSize : 0;
      const chJacc = chUnionSize > 0 ? sharedChCount / chUnionSize : 0;

      let score = 0.62 * stJacc + 0.22 * thJacc + 0.1 * chJacc;
      if (targetPrimaryTh && (s.themes || [])[0] === targetPrimaryTh) score += 0.06;
      if (target.matiere && s.matiere === target.matiere) score += 0.03;
      if (sFils.some((f) => targetFils.includes(f))) score += 0.03;
      if (hasCo) score += 0.02;
      if (sharedSt.length >= 2) score += 0.05;

      if (score < 0.28) continue;

      const clamped = Math.min(score, 0.99);
      scored.push({
        blockId: blk.id,
        blockTitre: blk.titre,
        blockShortTitre: shortTitre,
        blockIcon: blk.icon || "🏆",
        epreuve: s,
        filieres: sFils,
        hasEnonce: hasEn,
        hasCorrige: hasCo,
        scorePct: Math.round(clamped * 100),
        sharedSousThemes: sharedSt,
        sharedThemes: sharedTh,
        rawScore: clamped,
        yearNum: parseYearNum(s.annee),
      });
    }
  }

  scored.sort((a, b) => {
    if (b.rawScore !== a.rawScore) return b.rawScore - a.rawScore;
    if (b.hasCorrige !== a.hasCorrige) return b.hasCorrige ? 1 : -1;
    return b.yearNum - a.yearNum;
  });

  // Soft diversity across banks so students get CNC + Mines + Centrale + CCINP + X-ENS mix
  const picked: SimilarConcoursMatch[] = [];
  const bankCounts: Record<string, number> = {};
  const maxPerBank = Math.max(5, Math.ceil(limit / 2));

  for (const item of scored) {
    const cnt = bankCounts[item.blockId] || 0;
    if (cnt >= maxPerBank && scored.length > limit * 1.5) continue;
    bankCounts[item.blockId] = cnt + 1;
    picked.push(item);
    if (picked.length >= limit) break;
  }

  return picked;
}

/**
 * Trouve les exercices séparés (banque 24 Jours) travaillant les mêmes notions/chapitres qu'un concours.
 */
export function findRelatedExercises(
  target: EpreuveItem,
  limit = 10
): RelatedExerciseMatch[] {
  const targetSt = new Set(target.sousThemes || []);
  const targetCh = new Set(target.chapitresCoursIds || []);
  const targetPrimaryTh = (target.themes || [])[0] || "";

  if (targetSt.size === 0 && targetCh.size === 0) return [];

  const matches: RelatedExerciseMatch[] = [];
  for (const ex of EXERCICES_SEPARES_DATA) {
    const sharedSt = ex.sousThemes.filter((st) => targetSt.has(st));
    const sameChap = targetCh.has(ex.chapitreId);
    if (sharedSt.length === 0 && !sameChap) continue;

    let sc =
      0.65 * (sharedSt.length / Math.max(ex.sousThemes.length, 1)) +
      (sameChap ? 0.35 : 0);
    if (targetPrimaryTh && ex.themePrincipal === targetPrimaryTh) sc += 0.08;
    const clamped = Math.min(sc, 0.99);

    matches.push({
      exercice: ex,
      sharedSousThemes: sharedSt,
      scorePct: Math.round(clamped * 100),
    });
  }

  matches.sort((a, b) => b.scorePct - a.scorePct);
  return matches.slice(0, limit);
}

/**
 * Pour un chapitre de cours donné dans CoursesWidget, renvoie toutes les annales PDF
 * correspondantes (triées par pertinence, corrigé disponible et année récente).
 */
export function findConcoursForChapter(
  chapterId: string,
  allBlocks: ConcoursBlock[],
  filiereFilter?: FiliereConcours | "ALL"
): ChapterConcoursMatch[] {
  const chapterSousThemes = new Set(
    SOUS_THEMES_CATALOG.filter((st) => st.chapitresIds.includes(chapterId)).map((st) => st.id)
  );

  const results: ChapterConcoursMatch[] = [];

  for (const blk of allBlocks) {
    const shortTitre = blk.titre.split("—")[0].trim();
    for (const s of blk.sujets) {
      const hasEn = Boolean(s.enonce && s.enonce.trim());
      const hasCo = getHasCorrige(s);
      if (!hasEn && !hasCo) continue;

      const sCh = s.chapitresCoursIds || [];
      const sSt = s.sousThemes || [];
      const matchedSt = sSt.filter((st) => chapterSousThemes.has(st));
      const directChap = sCh.includes(chapterId);

      if (!directChap && matchedSt.length === 0) continue;

      const sFils = parseEpreuveFilieres(s.filiere, s.filieres);
      if (filiereFilter && filiereFilter !== "ALL" && !sFils.includes(filiereFilter)) {
        continue;
      }

      results.push({
        blockId: blk.id,
        blockShortTitre: shortTitre,
        blockIcon: blk.icon || "🏆",
        epreuve: s,
        filieres: sFils,
        hasEnonce: hasEn,
        hasCorrige: hasCo,
        yearNum: parseYearNum(s.annee),
        matchedSousThemes: matchedSt,
      });
    }
  }

  results.sort((a, b) => {
    // Prioritize newer recent sessions (2020–2026) with corrigés & multi-notion matches
    const aRecent = a.yearNum >= 2020 ? 1 : 0;
    const bRecent = b.yearNum >= 2020 ? 1 : 0;
    if (b.matchedSousThemes.length !== a.matchedSousThemes.length) {
      return b.matchedSousThemes.length - a.matchedSousThemes.length;
    }
    if (bRecent !== aRecent) return bRecent - aRecent;
    if (b.hasCorrige !== a.hasCorrige) return b.hasCorrige ? 1 : -1;
    return b.yearNum - a.yearNum;
  });

  return results;
}

/**
 * Index inversé O(N) en un seul passage : associe en < 3ms l'ensemble des 1 646 concours
 * à tous les chapitres de cours (au lieu d'un scan O(C*N) par chapitre).
 */
export function buildChapterAnnalesIndex(
  allBlocks: ConcoursBlock[]
): Record<string, ChapterConcoursMatch[]> {
  // Associer chaque sous-thème à ses chapitres de cours
  const stToChaps: Record<string, string[]> = {};
  for (const st of SOUS_THEMES_CATALOG) {
    stToChaps[st.id] = st.chapitresIds;
  }

  const index: Record<string, ChapterConcoursMatch[]> = {};

  for (const blk of allBlocks) {
    const shortTitre = blk.titre.split("—")[0].trim();
    const blockIcon = blk.icon || "🏆";

    for (const s of blk.sujets) {
      const hasEn = Boolean(s.enonce && s.enonce.trim());
      const hasCo = getHasCorrige(s);
      if (!hasEn && !hasCo) continue;

      const sFils = parseEpreuveFilieres(s.filiere, s.filieres);
      const yearNum = parseYearNum(s.annee);

      // Collecter tous les chapitres ciblés par cette épreuve + les notions correspondantes
      const chapToMatchedSt = new Map<string, string[]>();
      for (const chId of s.chapitresCoursIds || []) {
        if (!chapToMatchedSt.has(chId)) chapToMatchedSt.set(chId, []);
      }
      for (const stId of s.sousThemes || []) {
        const chIds = stToChaps[stId];
        if (!chIds) continue;
        for (const chId of chIds) {
          let list = chapToMatchedSt.get(chId);
          if (!list) {
            list = [];
            chapToMatchedSt.set(chId, list);
          }
          list.push(stId);
        }
      }

      chapToMatchedSt.forEach((matchedSousThemes, chId) => {
        let bucket = index[chId];
        if (!bucket) {
          bucket = [];
          index[chId] = bucket;
        }
        bucket.push({
          blockId: blk.id,
          blockShortTitre: shortTitre,
          blockIcon,
          epreuve: s,
          filieres: sFils,
          hasEnonce: hasEn,
          hasCorrige: hasCo,
          yearNum,
          matchedSousThemes,
        });
      });
    }
  }

  // Trier chaque liste une seule fois
  for (const chId of Object.keys(index)) {
    index[chId].sort((a, b) => {
      const aRecent = a.yearNum >= 2020 ? 1 : 0;
      const bRecent = b.yearNum >= 2020 ? 1 : 0;
      if (b.matchedSousThemes.length !== a.matchedSousThemes.length) {
        return b.matchedSousThemes.length - a.matchedSousThemes.length;
      }
      if (bRecent !== aRecent) return bRecent - aRecent;
      if (b.hasCorrige !== a.hasCorrige) return b.hasCorrige ? 1 : -1;
      return b.yearNum - a.yearNum;
    });
  }

  return index;
}
