import { PC_COURSES_DATA } from "@/components/eddams/pcCoursesData";
import { PC_REFERENCES_DATA } from "@/components/eddams/pcReferencesData";
import { MATH_COURSES_DATA } from "@/data/mathCoursesData";
import { EXERCICES_SEPARES_DATA } from "@/data/exercicesSeparesData";
import { SOUS_THEMES_CATALOG } from "@/lib/concoursCorrespondances";
import { AiResourceRecommendation, AiSubject } from "@/types/ai";
import type { TrackId } from "@/lib/tracks";

/** Filières réellement abonnées au catalogue Physique-Chimie (pôle PC). */
const PC_CATALOG_TRACKS = new Set<TrackId>(["MP", "PSI", "TSI", "PC", "PT"]);

interface IndexedEntry {
  item: AiResourceRecommendation;
  titleTokens: Set<string>;
  tokens: Set<string>;
  normalizedTitle: string;
  normalizedText: string;
  priority: number;
}

// Mots courants / organisationnels / conversationnels exclus de l'indexation
const STOP_WORDS = new Set([
  "le", "la", "les", "de", "du", "des", "un", "une", "et", "ou", "en", "au", "aux",
  "pour", "par", "sur", "dans", "avec", "sans", "plus", "moins", "que", "qui", "quoi",
  "comment", "pourquoi", "quand", "est", "sont", "etre", "avoir", "faire", "fait", "fais",
  "aide", "aider", "exercice", "exercices", "exo", "exos", "probleme", "problemes",
  "question", "questions", "cours", "site", "plateforme", "svp", "merci", "bonjour",
  "bonsoir", "salut", "coucou", "peux", "pouvez", "peut", "veux", "voudrais", "aimerais",
  "trouver", "chercher", "indiquer", "indique", "explique", "expliquer", "resoudre",
  "correction", "corrige", "corriges", "enonce", "enonces", "mon", "ma", "mes", "ton",
  "ta", "tes", "son", "sa", "ses", "notre", "votre", "leur", "ce", "cet", "cette", "ces",
  "je", "tu", "il", "elle", "on", "nous", "vous", "ils", "elles", "me", "te", "se", "moi",
  "toi", "lui", "pas", "ne", "ni", "mais", "donc", "car", "si", "tout", "tous", "toute",
  "toutes", "tres", "bien", "mal", "bon", "bonne", "oui", "non", "accord", "ok", "parfait",
  "super", "relation", "rapport", "lien", "liens", "traiter", "aborder", "comprendre",
  // Mots de planification / méthodologie générale (ne doivent JAMAIS déclencher un chapitre scientifique)
  "plan", "planning", "travail", "travailler", "programme", "reviser", "revision",
  "revisions", "organiser", "organisation", "methode", "methodologie", "conseil",
  "conseils", "semaine", "semaines", "jour", "jours", "mois", "annee", "heure", "heures",
  "temps", "emploi", "etude", "etudier", "reussir", "reussite", "objectif", "objectifs",
  "note", "notes", "niveau", "sup", "spe", "prepa", "cpge", "filiere", "etudiant",
  "etudiants", "eleve", "prof", "professeur", "professeurs", "essai", "essais",
  "brouillon", "copie", "envoyer", "envoie", "transmettre", "signaler", "bug", "erreur",
  "erreurs", "marche", "bloque", "bloquee", "comprends", "donne", "donner", "propose",
  "proposer", "suggere", "suggerer", "creer", "etablir", "besoin", "savoir", "voir",
  "ouvrir", "acces", "compte", "chapitre", "chapitres", "module", "modules", "rubrique",
  "section", "page", "fiche", "fiches", "resume", "resumes", "sujet", "sujets", "video",
  "videos", "pdf", "document", "calcul", "calculer", "montrer", "demontrer", "determiner",
  "comparer", "plusieurs", "premier", "premiere", "deuxieme", "second", "seconde",
  "general", "generale", "complet", "complete", "detail", "detaille", "aspect", "aspects",
  "notion", "notions", "base", "bases", "type", "cas", "partie", "parties", "etape",
  "etapes", "exemple", "exemples", "application", "applications", "classique", "classiques",
  "officiel", "officiels", "principe", "principes", "loi", "lois", "theoreme", "theoremes",
  "propriete", "proprietes", "definition", "relation", "formule", "formules",
  "systeme", "systemes", "etat", "etats", "point", "points", "milieu", "milieux",
  // « physique » / « chimie » NE sont PAS des stop-words : ce sont des
  // disciplines — les ignorer rendait l'agent aveugle aux demandes
  // génériques (« je cherche de la chimie » ne matchait aucun chapitre).
  "maths", "mathematiques", "mathematique", "pc", "mp", "psi", "tsi", "pt",
  "reference", "references", "livre", "livres", "ouvrage", "ouvrages", "manuel", "manuels",
]);

// Uniquement les mots réellement génériques qui ne désignent PAS un chapitre à eux seuls
const AMBIGUOUS_SINGLE_TOKENS = new Set([
  "image", "rang", "noyau", "trace", "norme", "ordre", "corps", "groupe",
  "source", "phase", "solution", "solutions", "fonction", "fonctions",
  "variable", "equation", "equations", "espace", "espaces", "produit", "somme",
  "reel", "complexe", "lineaire", "continu", "continue", "discrete", "direct", "directe",
]);

const MATHS_KEYWORDS = [
  "matrice", "matrices", "determinant", "determinants", "diagonalisation", "diagonalisable",
  "trigonalisation", "valeur propre", "valeurs propres", "vecteur propre", "vecteurs propres",
  "endomorphisme", "espace vectoriel", "espaces vectoriels", "algebre lineaire", "algebre",
  "euclidien", "euclidiens", "gram schmidt", "produit scalaire", "cauchy schwarz",
  "orthogonal", "orthogonale", "projecteur", "polynome", "polynomes", "fraction rationnelle",
  "elements simples", "suite", "suites", "serie", "series", "serie numerique",
  "series numeriques", "serie entiere", "series entieres", "serie de fourier",
  "convergence dominee", "riemann", "integrale", "integrales", "integration",
  "integrale generalisee", "integrale impropre", "taylor", "developpement limite",
  "developpements limites", "probabilite", "probabilites", "variable aleatoire", "esperance",
  "variance", "binomiale", "poisson", "bayes", "topologie", "compacite", "connexite",
  "equadiff", "equation differentielle", "equations differentielles", "pivot de gauss",
  "comatrice", "vandermonde", "bijection", "injectif", "surjectif", "isometrie",
  "hermitien", "spectral", "rolle", "accroissements finis", "fubini", "abel", "dalembert",
  "anass", "khadir", "quiz", "maths", "mathematiques", "mathematique",
];

const PC_KEYWORDS = [
  "physique", "chimie", "electronique", "electrocinetique", "arqs", "kirchhoff", "thevenin",
  "norton", "millman", "rlc", "circuit rc", "circuit rl", "transitoire", "sinusoidal", "rsf",
  "bode", "filtre", "filtrage", "passe bas", "passe haut", "passe bande", "aop", "ali",
  "amplificateur operationnel", "spectre", "shannon", "modulation", "asservissement",
  "oscillateur", "oscillateurs", "thermodynamique", "thermo", "entropie", "enthalpie",
  "carnot", "clapeyron", "machine thermique", "machines thermiques", "gaz parfait",
  "conduction thermique", "diffusion thermique", "diffusion particulaire", "boltzmann",
  "physique statistique", "fick", "mecanique", "cinematique", "newton", "kepler", "coriolis",
  "moment d inertie", "inertie", "moment cinetique", "mecanique du solide", "solide",
  "solides", "frottement", "coulomb", "optique", "snell", "descartes", "lentille",
  "lentilles", "michelson", "fentes d young", "young", "interferences", "interference",
  "diffraction", "reseau optique", "electromagnetisme", "electrostatique", "magnetostatique",
  "theoreme de gauss", "gauss", "ampere", "biot", "savart", "induction", "faraday", "lenz",
  "laplace", "rails de laplace", "maxwell", "poynting", "onde", "ondes", "acoustique",
  "sonore", "sonores", "corde vibrante", "propagation", "alembert", "dispersion", "plasma",
  "plasmas", "effet de peau", "rayonnement dipolaire", "hysteresis", "ferromagnetique",
  "quantique", "schrodinger", "effet tunnel", "heisenberg", "fluide", "fluides",
  "mecanique des fluides", "bernoulli", "navier", "stokes", "poiseuille", "reynolds",
  "archimede", "venturi", "cristallographie", "maille cfc", "thermochimie", "ellingham",
  "cinetique chimique", "electrochimie", "nernst", "potentiel ph", "pourbaix", "titrage",
  "oxydoreduction", "eddams", "annale", "annales", "concours", "cnc", "mines", "centrale",
  "ccinp",
];

const MATH_EXTRA_KEYWORDS: Record<string, string[]> = {
  "m-alglin": [
    "algebre lineaire", "reduction", "diagonalisation", "diagonalisable", "trigonalisation",
    "valeurs propres", "vecteurs propres", "noyau", "rang", "endomorphisme",
    "sous espace", "projecteur", "somme directe", "polynome caracteristique",
  ],
  "m-revanalyse": [
    "analyse", "limite", "continuite", "derivabilite", "taylor", "developpement limite",
    "developpements limites", "rolle", "accroissements finis", "bijection", "equivalents",
  ],
  "m-det": [
    "determinant", "determinants", "comatrice", "vandermonde", "multilineaire",
    "blocs", "cramer",
  ],
  "m-suites-series": [
    "suite", "suites", "serie", "series", "suite numerique", "suites numeriques",
    "serie numerique", "series numeriques", "convergence", "abel", "serie alternee",
    "riemann", "dalembert", "cauchy",
  ],
  "m-integration": [
    "integrale", "integrales", "integration", "integrale impropre", "integrale generalisee",
    "ipp", "changement de variable", "riemann", "convergence dominee", "fubini",
  ],
  "m-proba": [
    "probabilite", "probabilites", "variable aleatoire", "esperance", "variance",
    "binomiale", "poisson", "geometrique", "bayes", "conditionnelle", "independance",
  ],
  "m-euclidiens": [
    "euclidien", "euclidiens", "produit scalaire", "cauchy schwarz", "gram schmidt",
    "orthogonal", "orthogonale", "projection orthogonale", "isometrie", "symetrique", "spectral",
  ],
  "m-polynomes": [
    "polynome", "polynomes", "racine", "multiplicite", "factorisation", "elements simples",
    "bezout", "pgcd", "division euclidienne", "fraction rationnelle",
  ],
  "m-calcul-mat": [
    "matrice", "matrices", "pivot de gauss", "inverse", "inversible", "puissance matrice",
    "systeme lineaire", "transposee", "trace",
  ],
};

// Phrases ou intentions purement organisationnelles / conversationnelles
const META_PLANNING_REGEX =
  /\b(plan de travail|planning|emploi du temps|comment m organiser|comment organiser|comment reviser|methode de travail|programme de revision|conseils de revision|gestion du temps|signaler un probleme|signaler un bug|contacter le prof|envoyer au prof|mon essai)\b/i;

// Intention explicite de localisation de plateforme / livres de référence / annales
const EXPLICIT_NAVIGATION_REGEX =
  /\b(ou trouver|ou sont|acces a la plateforme|lien de la plateforme|lien vers|bibliotheque|livres?|ouvrages?|manuels?|references?|programmes? officiels?|banque de concours|annales|replays?|tout en un|perez|dunod|h prepa|precis|taupe|nathan|lumbroso|grecias|cnc book)\b/i;

const WANTS_REFERENCES_REGEX =
  /\b(references?|livres?|ouvrages?|manuels?|bibliotheque|bouquins?|perez|h prepa|precis|tout en un|dunod|nathan|lumbroso|grecias|taupe|programmes? officiels?)\b/i;

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Racinisation légère pluriel/singulier français pour que "ondes" matche "onde",
 * "fluides" matche "fluide", "matrices" matche "matrice", etc.
 */
function stemToken(tok: string): string {
  if (tok.length >= 5 && tok.endsWith("s") && !tok.endsWith("ss") && !tok.endsWith("us") && !tok.endsWith("is")) {
    return tok.slice(0, -1);
  }
  return tok;
}

function tokenize(input: string): string[] {
  const raw = normalizeText(input).split(/\s+/);
  const out: string[] = [];
  for (const w of raw) {
    if (w.length < 3 || STOP_WORDS.has(w)) continue;
    const stemmed = stemToken(w);
    if (!STOP_WORDS.has(stemmed)) {
      out.push(stemmed);
    }
  }
  return out;
}

function hasWholePhrase(haystackNorm: string, phraseNorm: string): boolean {
  if (!phraseNorm) return false;
  return ` ${haystackNorm} `.includes(` ${phraseNorm} `);
}

let cachedIndex: IndexedEntry[] | null = null;

function buildCatalogIndex(): IndexedEntry[] {
  if (cachedIndex) return cachedIndex;

  const entries: IndexedEntry[] = [];

  // 1. Chapitres & TDs officiels de Physique-Chimie (Sup + Spé)
  for (const mod of PC_COURSES_DATA) {
    const niveau = mod.niveau || "spe";
    const niveauLabel = niveau === "sup" ? "Sup (1ère année)" : "Spé (2ème année)";
    for (const ch of mod.chapitres) {
      const tdTitles = (ch.tds || [])
        .filter((t) => !t.id?.startsWith("ex-sep-"))
        .map((t) => `${t.titre} ${t.sous || ""}`)
        .join(" ");
      const totalTdCount = (ch.tds || []).length;

      const fullText = `${mod.titre} ${ch.titre} ${ch.description} ${ch.badge} ${tdTitles}`;
      const norm = normalizeText(fullText);

      entries.push({
        item: {
          id: `pc-ch-${ch.id}`,
          pole: "pc",
          kind: "cours",
          title: ch.titre,
          subtitle: `${mod.titre} · ${niveauLabel}${totalTdCount > 0 ? ` · ${totalTdCount} TD & exercices` : ""}`,
          href: `/eddams?rubrique=cours&niveau=${niveau}&chapitre=${encodeURIComponent(ch.id)}`,
          isExternal: false,
          badge: niveau === "sup" ? "PC Sup" : "PC Spé",
        },
        titleTokens: new Set(tokenize(`${ch.titre} ${mod.titre}`)),
        tokens: new Set(tokenize(fullText)),
        normalizedTitle: normalizeText(ch.titre),
        normalizedText: norm,
        priority: 3.1,
      });

      for (const td of ch.tds || []) {
        if (td.id?.startsWith("ex-sep-")) continue;
        const tdTargetId = td.id || td.titre;
        const tdText = `${td.titre} ${td.sous || ""} ${ch.titre} ${mod.titre}`;
        entries.push({
          item: {
            id: `pc-td-${tdTargetId}`,
            pole: "pc",
            kind: "td",
            title: td.titre,
            subtitle: `${ch.titre} · Énoncé${td.correction || (td.corriges && td.corriges.length > 0) ? " + Corrigé PDF" : ""}`,
            href: `/eddams?rubrique=cours&niveau=${niveau}&chapitre=${encodeURIComponent(ch.id)}&td=${encodeURIComponent(tdTargetId)}`,
            isExternal: false,
            badge: "TD Officiel PC",
          },
          titleTokens: new Set(tokenize(`${td.titre} ${td.sous || ""}`)),
          tokens: new Set(tokenize(tdText)),
          normalizedTitle: normalizeText(td.titre),
          normalizedText: normalizeText(tdText),
          priority: 2.7,
        });
      }
    }
  }

  // 2. Livres & Ouvrages de Référence CPGE (Bibliothèque complète PC_REFERENCES_DATA)
  for (const livre of PC_REFERENCES_DATA) {
    const refText = `${livre.titre} ${livre.auteur || ""} ${livre.description || ""} ${livre.badge || ""} ${livre.collection}`;
    entries.push({
      item: {
        id: `pc-ref-${livre.id}`,
        pole: "pc",
        kind: "reference",
        title: livre.titre,
        subtitle: `${livre.auteur ? `${livre.auteur} · ` : ""}${livre.description || "Ouvrage de référence PDF (accès libre)"}`,
        href: `/eddams?rubrique=references&livre=${encodeURIComponent(livre.id)}`,
        isExternal: false,
        badge: livre.badge || "Livre Référence",
      },
      titleTokens: new Set(tokenize(`${livre.titre} ${livre.collection}`)),
      tokens: new Set(tokenize(refText)),
      normalizedTitle: normalizeText(livre.titre),
      normalizedText: normalizeText(refText),
      priority: 2.8,
    });
  }

  // 3. Sous-thèmes Concours & Classification Intelligente (PC)
  for (const st of SOUS_THEMES_CATALOG) {
    const text = `${st.label} ${st.shortLabel} ${st.themeParent}`;
    entries.push({
      item: {
        id: `pc-theme-${st.id}`,
        pole: "pc",
        kind: "annale",
        title: `Annales & Sujets : ${st.shortLabel}`,
        subtitle: `${st.label} — Banque classée CNC, Mines-Ponts, Centrale, CCINP, X-ENS`,
        href: `/eddams?rubrique=concours&sousTheme=${encodeURIComponent(st.id)}`,
        isExternal: false,
        badge: "Banque Concours PC",
      },
      titleTokens: new Set(tokenize(`${st.label} ${st.shortLabel}`)),
      tokens: new Set(tokenize(text)),
      normalizedTitle: normalizeText(`${st.label} ${st.shortLabel}`),
      normalizedText: normalizeText(text),
      priority: 2.3,
    });
  }

  // 4. Exercices séparés ciblés
  for (const ex of EXERCICES_SEPARES_DATA) {
    const niveau = ex.niveau.toLowerCase().includes("sup") ? "sup" : "spe";
    const text = `${ex.titre} ${ex.chapitreTitre} ${ex.moduleTitre} ${ex.sousThemes.join(" ")}`;
    entries.push({
      item: {
        id: `pc-ex-${ex.id}`,
        pole: "pc",
        kind: "exercice",
        title: ex.titre,
        subtitle: `${ex.recueil} (${ex.niveau}) · ${ex.chapitreTitre}`,
        href: `/eddams?rubrique=cours&niveau=${niveau}&chapitre=${encodeURIComponent(ex.chapitreId)}&td=${encodeURIComponent(`ex-sep-${ex.id}`)}`,
        isExternal: false,
        badge: `Exercice ${ex.recueil}`,
      },
      titleTokens: new Set(tokenize(ex.titre)),
      tokens: new Set(tokenize(text)),
      normalizedTitle: normalizeText(ex.titre),
      normalizedText: normalizeText(text),
      priority: 1.7,
    });
  }

  // 5. Chapitres Mathématiques (Plateforme Pr. Anass Khadir — quiz.anasskhadir.com)
  for (const m of MATH_COURSES_DATA) {
    const extras = (MATH_EXTRA_KEYWORDS[m.id] || []).join(" ");
    const text = `${m.titre} ${m.desc} ${m.cat} ${extras}`;
    entries.push({
      item: {
        id: `maths-${m.id}`,
        pole: "maths",
        kind: "cours",
        title: `${m.titre} (Maths CPGE)`,
        subtitle: `${m.desc.slice(0, 95)}${m.desc.length > 95 ? "…" : ""} · ${m.coursCount} cours, ${m.tdsCount} exercices`,
        href: "https://quiz.anasskhadir.com/",
        isExternal: true,
        badge: m.badge || "Pôle Maths",
      },
      titleTokens: new Set(tokenize(`${m.titre} ${extras}`)),
      tokens: new Set(tokenize(text)),
      normalizedTitle: normalizeText(m.titre),
      normalizedText: normalizeText(text),
      priority: 3.1,
    });
  }

  // 6. Portails globaux (uniquement si intention explicite)
  entries.push(
    {
      item: {
        id: "portal-pc-refs",
        pole: "pc",
        kind: "plateforme",
        title: "Bibliothèque de Référence & Programmes Officiels CPGE",
        subtitle: "Programmes officiels, Tout-en-un, Pérez, H-Prépa, Précis, CNC Book (accès libre)",
        href: "/eddams?rubrique=references",
        isExternal: false,
        badge: "Bibliothèque PDF",
      },
      titleTokens: new Set(tokenize("bibliotheque perez dunod tout en un h prepa precis cnc book")),
      tokens: new Set(tokenize("bibliotheque perez dunod tout en un h prepa precis nathan lumbroso cnc book")),
      normalizedTitle: normalizeText("bibliotheque de reference programmes officiels"),
      normalizedText: normalizeText("bibliotheque perez dunod tout en un h prepa precis nathan lumbroso cnc book"),
      priority: 2.2,
    },
    {
      item: {
        id: "portal-pc-concours",
        pole: "pc",
        kind: "annale",
        title: "Banque de Concours CPGE Physique-Chimie (2000–2026)",
        subtitle: "1 646 épreuves classées par filière (MP, PSI, PC, TSI, PT) et par thèmes",
        href: "/eddams?rubrique=concours",
        isExternal: false,
        badge: "Concours PC",
      },
      titleTokens: new Set(tokenize("annales concours epreuves cnc mines ponts centrale ccinp")),
      tokens: new Set(tokenize("concours annales epreuves cnc mines ponts centrale ccinp")),
      normalizedTitle: normalizeText("banque de concours annales"),
      normalizedText: normalizeText("concours annales epreuves cnc mines ponts centrale ccinp"),
      priority: 2.2,
    }
  );

  cachedIndex = entries;
  return entries;
}

export function inferSubjectFromText(
  query: string,
  explicitSubject: AiSubject = "auto"
): "pc" | "maths" | "both" {
  if (explicitSubject === "pc") return "pc";
  if (explicitSubject === "maths") return "maths";

  const norm = normalizeText(query);
  let mathScore = 0;
  let pcScore = 0;

  for (const kw of MATHS_KEYWORDS) {
    if (hasWholePhrase(norm, kw)) mathScore += kw.includes(" ") ? 3.0 : 1.8;
  }
  for (const kw of PC_KEYWORDS) {
    if (hasWholePhrase(norm, kw)) pcScore += kw.includes(" ") ? 3.0 : 1.8;
  }

  if (mathScore > pcScore && mathScore >= 1.8) return "maths";
  if (pcScore > mathScore && pcScore >= 1.8) return "pc";
  return "both";
}

function hasExplicitScientificSignal(queryNorm: string): boolean {
  for (const kw of MATHS_KEYWORDS) {
    if (
      kw === "maths" ||
      kw === "mathematiques" ||
      kw === "mathematique" ||
      kw === "anass" ||
      kw === "khadir" ||
      kw === "quiz"
    ) {
      continue;
    }
    if (hasWholePhrase(queryNorm, kw)) return true;
  }
  for (const kw of PC_KEYWORDS) {
    if (
      kw === "physique" ||
      kw === "chimie" ||
      kw === "eddams" ||
      kw === "concours" ||
      kw === "annale" ||
      kw === "annales"
    ) {
      continue;
    }
    if (hasWholePhrase(queryNorm, kw)) return true;
  }
  return false;
}

export function matchPlatformResources(
  query: string,
  subject: AiSubject = "auto",
  maxResults = 4,
  trackId?: TrackId
): {
  inferredSubject: "pc" | "maths" | "both";
  resources: AiResourceRecommendation[];
  promptContext: string;
} {
  const index = buildCatalogIndex();
  const inferred = inferSubjectFromText(query, subject);
  const queryNorm = normalizeText(query);
  const queryTokens = tokenize(query);

  const isMetaOrPlanning = META_PLANNING_REGEX.test(queryNorm);
  const hasScienceSignal = hasExplicitScientificSignal(queryNorm);
  const wantsNavigation = EXPLICIT_NAVIGATION_REGEX.test(queryNorm);
  const wantsReferences = WANTS_REFERENCES_REGEX.test(queryNorm);

  // Si c'est une demande purement générale (plan de travail, salutation, etc.)
  // sans notion scientifique précise ni demande de références/navigation -> ZERO hors-sujet !
  if ((isMetaOrPlanning || queryTokens.length === 0) && !hasScienceSignal && !wantsNavigation) {
    return {
      inferredSubject: inferred,
      resources: [],
      promptContext: "",
    };
  }

  const scored: { entry: IndexedEntry; score: number }[] = [];

  for (const entry of index) {
    if (subject === "maths" && entry.item.pole !== "maths") continue;
    if (subject === "pc" && entry.item.pole !== "pc") continue;

    let score = 0;
    let strongTokenMatches = 0;
    let totalTokenMatches = 0;

    for (const tok of queryTokens) {
      const isAmbiguous = AMBIGUOUS_SINGLE_TOKENS.has(tok);
      const inTitle = entry.titleTokens.has(tok);
      const inTokens = entry.tokens.has(tok);

      if (inTitle) {
        score += isAmbiguous ? 1.8 : tok.length >= 4 ? 5.0 : 3.4;
        totalTokenMatches += 1;
        if (!isAmbiguous && tok.length >= 4) strongTokenMatches += 1;
      } else if (inTokens) {
        score += isAmbiguous ? 1.0 : tok.length >= 5 ? 3.2 : 2.2;
        totalTokenMatches += 1;
        if (!isAmbiguous && tok.length >= 4) strongTokenMatches += 1;
      }
    }

    if (
      entry.normalizedTitle.length >= 8 &&
      queryNorm.includes(entry.normalizedTitle)
    ) {
      score += 6.0;
      strongTokenMatches += 2;
    }

    if (strongTokenMatches === 0 && totalTokenMatches < 2) {
      continue;
    }

    // Bonus intention explicite (TD vs Annale vs Références/Livres)
    if (/\b(td|tds|devoir)\b/.test(queryNorm) && entry.item.kind === "td") score += 2.4;
    if (/\b(annale|annales|concours|cnc|mines|centrale|ccinp)\b/.test(queryNorm) && entry.item.kind === "annale") {
      score += 2.4;
    }
    if (wantsReferences && entry.item.kind === "reference") {
      score += 3.2;
    }

    // Cohérence de discipline
    if (inferred !== "both" && entry.item.pole !== inferred) {
      score *= 0.45;
    }

    if (score >= 4.0) {
      scored.push({ entry, score: score * (entry.priority / 2.5) });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const picked: AiResourceRecommendation[] = [];
  const seenTitles = new Set<string>();

  // Si l'étudiant demande explicitement un chapitre + des références, équilibrer :
  // jusqu'à 2 chapitres/TDs + jusqu'à 2 livres de référence sur ce thème !
  if (wantsReferences && scored.length > 0) {
    const courseAndTd = scored.filter(
      (s) => s.entry.item.kind === "cours" || s.entry.item.kind === "td"
    );
    const refs = scored.filter((s) => s.entry.item.kind === "reference");

    for (const s of courseAndTd.slice(0, 2)) {
      const key = normalizeText(s.entry.item.title);
      if (!seenTitles.has(key)) {
        seenTitles.add(key);
        picked.push(s.entry.item);
      }
    }
    for (const s of refs.slice(0, 2)) {
      const key = normalizeText(s.entry.item.title);
      if (!seenTitles.has(key) && picked.length < maxResults) {
        seenTitles.add(key);
        picked.push(s.entry.item);
      }
    }
  }

  // Isolation par filière : le catalogue global (chapitres PC) n'est proposé
  // que si l'étudiant appartient bien à l'une des filières concernées. Sans
  // filière connue, on ne recommande aucun document interne.
  const trackAllowsPcCatalog = Boolean(trackId) && PC_CATALOG_TRACKS.has(trackId as TrackId);

  for (const { entry } of scored) {
    if (!trackAllowsPcCatalog && (entry.item.kind === "cours" || entry.item.kind === "td")) {
      continue;
    }
    if (picked.length >= maxResults) break;
    const key = normalizeText(entry.item.title);
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    picked.push(entry.item);
  }

  // Fallback plateformes/bibliothèque UNIQUEMENT si demande explicite de navigation/références
  if (picked.length === 0 && wantsNavigation) {
    if (wantsReferences) {
      picked.push({
        id: "portal-pc-refs-explicit",
        pole: "pc",
        kind: "reference",
        title: "Bibliothèque de Référence & Programmes Officiels CPGE",
        subtitle: "Tout-en-un, Pérez, H-Prépa, Précis, Nathan, CNC Book et programmes officiels",
        href: "/eddams?rubrique=references",
        isExternal: false,
        badge: "Bibliothèque PDF",
      });
    } else if (inferred === "maths" || subject === "maths") {
      picked.push({
        id: "portal-maths-explicit",
        pole: "maths",
        kind: "plateforme",
        title: "Plateforme de Mathématiques — Pr. Anass Khadir",
        subtitle: "Cours, exercices corrigés, quiz et annales de Maths CPGE",
        href: "https://quiz.anasskhadir.com/",
        isExternal: true,
        badge: "Pôle Maths",
      });
    } else if (inferred === "pc" || subject === "pc") {
      picked.push(
        {
          id: "portal-pc-cours-explicit",
          pole: "pc",
          kind: "cours",
          title: "Cours, Polycopiés & TDs de Physique-Chimie (Sup & Spé)",
          subtitle: "Tous les chapitres, TDs officiels et corrigés rédigés par Pr. Hassan Eddams",
          href: "/eddams?rubrique=cours",
          isExternal: false,
          badge: "Pôle PC",
        },
        {
          id: "portal-pc-concours-explicit",
          pole: "pc",
          kind: "annale",
          title: "Banque de Concours CPGE Physique-Chimie (2000–2026)",
          subtitle: "Annales classées par filière et notions",
          href: "/eddams?rubrique=concours",
          isExternal: false,
          badge: "Concours PC",
        }
      );
    }
  }

  const promptContext = picked
    .map(
      (r, i) =>
        `${i + 1}. [${r.pole === "maths" ? "MATHS" : "PHYSIQUE-CHIMIE"} · ${r.kind.toUpperCase()}] ${r.title} (${r.badge || r.kind}) — ${r.subtitle}`
    )
    .join("\n");

  return {
    inferredSubject: inferred,
    resources: picked,
    promptContext,
  };
}
