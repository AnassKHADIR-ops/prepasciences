import { PC_COURSES_DATA } from "@/components/eddams/pcCoursesData";
import { MATH_COURSES_DATA } from "@/data/mathCoursesData";
import { EXERCICES_SEPARES_DATA } from "@/data/exercicesSeparesData";
import { SOUS_THEMES_CATALOG } from "@/lib/concoursCorrespondances";
import { AiResourceRecommendation, AiSubject } from "@/types/ai";

interface IndexedEntry {
  item: AiResourceRecommendation;
  tokens: Set<string>;
  normalizedText: string;
  priority: number;
}

const STOP_WORDS = new Set([
  "le", "la", "les", "de", "du", "des", "un", "une", "et", "ou", "en", "au", "aux",
  "pour", "par", "sur", "dans", "avec", "sans", "plus", "moins", "que", "qui", "quoi",
  "comment", "pourquoi", "est", "sont", "etre", "avoir", "faire", "aide", "aider",
  "exercice", "exercices", "probleme", "question", "questions", "cours", "site",
  "plateforme", "svp", "merci", "bonjour", "salut", "peux", "pouvez", "veux", "voudrais",
  "trouver", "chercher", "explique", "expliquer", "resoudre", "correction", "corrige",
  "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses", "ce", "cet", "cette", "ces",
  "je", "tu", "il", "elle", "nous", "vous", "ils", "elles", "me", "te", "se", "moi",
  "pas", "ne", "ni", "mais", "donc", "car", "si", "tout", "tous", "toute", "toutes",
]);

const MATHS_KEYWORDS = [
  "matrice", "matrices", "determinant", "determinants", "diagonalisation", "reduction",
  "valeur propre", "valeurs propres", "vecteur propre", "endomorphisme", "espace vectoriel",
  "espaces vectoriels", "algebre", "euclidien", "euclidiens", "gram schmidt", "produit scalaire",
  "orthogonal", "orthogonale", "projecteur", "polynome", "polynomes", "fraction rationnelle",
  "serie", "series", "suite", "suites", "convergence", "riemann", "integrale", "integrales",
  "integration", "impropre", "taylor", "developpement limite", "developpements limites",
  "probabilite", "probabilites", "variable aleatoire", "esperance", "variance", "topologie",
  "equadiff", "equation differentielle", "pivot de gauss", "rang", "noyau", "image",
  "bijection", "injectif", "surjectif", "isometrie", "symetrique", "hermitien",
  "anass", "khadir", "quiz", "maths", "mathematiques", "mathematique",
];

const PC_KEYWORDS = [
  "physique", "chimie", "electronique", "electrocin", "arqs", "kirchhoff", "thevenin",
  "norton", "millman", "rlc", "rc", "rl", "transitoire", "sinusoidal", "rsf", "bode",
  "filtre", "filtrage", "aop", "ali", "amplificateur", "fourier", "spectre", "shannon",
  "modulation", "asservissement", "oscillateur", "thermodynamique", "thermo", "entropie",
  "enthalpie", "carnot", "clapeyron", "machine thermique", "conduction", "diffusion",
  "boltzmann", "statistique", "fick", "mecanique", "cinematique", "dynamique", "newton",
  "kepler", "coriolis", "inertie", "moment cinetique", "solide", "frottement", "coulomb",
  "optique", "snell", "descartes", "lentille", "michelson", "young", "interferences",
  "diffraction", "reseau", "electromagnetisme", "electrostatique", "magnetostatique",
  "gauss", "ampere", "biot", "savart", "induction", "faraday", "laplace", "maxwell",
  "poynting", "onde", "ondes", "alembert", "acoustique", "plasma", "peau", "rayonnement",
  "dipolaire", "quantique", "schrodinger", "tunnel", "heisenberg", "fluide", "fluides",
  "bernoulli", "navier", "stokes", "poiseuille", "reynolds", "archimede", "cristallographie",
  "thermochimie", "ellingham", "cinetique", "electrochimie", "nernst", "potentiel ph",
  "eddams", "annale", "annales", "cnc", "mines", "centrale", "ccinp",
];

const MATH_EXTRA_KEYWORDS: Record<string, string[]> = {
  "m-alglin": ["algebre lineaire", "reduction", "diagonalisation", "valeurs propres", "vecteurs propres", "noyau", "rang", "endomorphisme", "sous espace", "projecteur", "somme directe"],
  "m-revanalyse": ["analyse", "limite", "continuite", "derivabilite", "taylor", "developpement limite", "dl", "rolle", "accroissements finis", "bijection"],
  "m-det": ["determinant", "determinants", "comatrice", "vandermonde", "multilineaire", "blocs", "cramer"],
  "m-suites-series": ["suite", "suites", "serie", "series", "convergence", "abel", "alternee", "riemann", "dalembert", "cauchy", "equivalence"],
  "m-integration": ["integrale", "integrales", "integration", "impropre", "generalisee", "ipp", "changement de variable", "riemann", "convergence dominee", "fubini"],
  "m-proba": ["probabilite", "probabilites", "variable aleatoire", "esperance", "variance", "binomiale", "poisson", "geometrique", "bayes", "conditionnelle", "independance"],
  "m-euclidiens": ["euclidien", "euclidiens", "produit scalaire", "cauchy schwarz", "gram schmidt", "orthogonal", "projection orthogonale", "isometrie", "symetrique", "spectral"],
  "m-polynomes": ["polynome", "polynomes", "racine", "multiplicite", "factorisation", "elements simples", "bezout", "pgcd", "division euclidienne", "fraction rationnelle"],
  "m-calcul-mat": ["matrice", "matrices", "pivot de gauss", "inverse", "inversible", "puissance", "systeme lineaire", "transposee", "trace"],
};

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function tokenize(input: string): string[] {
  return normalizeText(input)
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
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
      const officialTdCount = (ch.tds || []).filter((t) => !t.id?.startsWith("ex-sep-")).length;
      const totalTdCount = (ch.tds || []).length;

      const fullText = `${mod.titre} ${ch.titre} ${ch.description} ${ch.badge} ${niveauLabel} ${tdTitles}`;
      const norm = normalizeText(fullText);

      entries.push({
        item: {
          id: `pc-ch-${ch.id}`,
          pole: "pc",
          kind: officialTdCount > 0 ? "cours" : "cours",
          title: ch.titre,
          subtitle: `${mod.titre} · ${niveauLabel}${totalTdCount > 0 ? ` · ${totalTdCount} TD & exercices` : ""}`,
          href: `/eddams?rubrique=cours&niveau=${niveau}`,
          isExternal: false,
          badge: niveau === "sup" ? "PC Sup" : "PC Spé",
        },
        tokens: new Set(tokenize(fullText)),
        normalizedText: norm,
        priority: 3,
      });

      // Indexer chaque TD officiel du professeur
      for (const td of ch.tds || []) {
        if (td.id?.startsWith("ex-sep-")) continue;
        const tdText = `${td.titre} ${td.sous || ""} ${ch.titre} ${mod.titre} td corrige enonce`;
        entries.push({
          item: {
            id: `pc-td-${td.id || ch.id}`,
            pole: "pc",
            kind: "td",
            title: td.titre,
            subtitle: `${ch.titre} · Énoncé${td.correction || (td.corriges && td.corriges.length > 0) ? " + Corrigé PDF" : ""}`,
            href: `/eddams?rubrique=cours&niveau=${niveau}`,
            isExternal: false,
            badge: "TD Officiel PC",
          },
          tokens: new Set(tokenize(tdText)),
          normalizedText: normalizeText(tdText),
          priority: 2.6,
        });
      }
    }
  }

  // 2. Sous-thèmes Concours & Classification Intelligente (PC)
  for (const st of SOUS_THEMES_CATALOG) {
    const text = `${st.label} ${st.shortLabel} ${st.themeParent} annales concours sujets corriges cnc mines centrale ccinp`;
    entries.push({
      item: {
        id: `pc-theme-${st.id}`,
        pole: "pc",
        kind: "annale",
        title: `Annales & Sujets : ${st.shortLabel}`,
        subtitle: `${st.label} — Banque classée CNC, Mines-Ponts, Centrale, CCINP, X-ENS`,
        href: "/eddams?rubrique=concours",
        isExternal: false,
        badge: "Banque Concours PC",
      },
      tokens: new Set(tokenize(text)),
      normalizedText: normalizeText(text),
      priority: 2.2,
    });
  }

  // 3. Exercices séparés ciblés (top recueils)
  for (const ex of EXERCICES_SEPARES_DATA) {
    const text = `${ex.titre} ${ex.chapitreTitre} ${ex.moduleTitre} ${ex.recueil} ${ex.sousThemes.join(" ")}`;
    entries.push({
      item: {
        id: `pc-ex-${ex.id}`,
        pole: "pc",
        kind: "exercice",
        title: ex.titre,
        subtitle: `${ex.recueil} (${ex.niveau}) · ${ex.chapitreTitre}`,
        href: `/eddams?rubrique=cours&niveau=${ex.niveau.toLowerCase().includes("sup") ? "sup" : "spe"}`,
        isExternal: false,
        badge: `Exercice ${ex.recueil}`,
      },
      tokens: new Set(tokenize(text)),
      normalizedText: normalizeText(text),
      priority: 1.5,
    });
  }

  // 4. Chapitres Mathématiques (Plateforme Pr. Anass Khadir — quiz.anasskhadir.com)
  for (const m of MATH_COURSES_DATA) {
    const extras = (MATH_EXTRA_KEYWORDS[m.id] || []).join(" ");
    const text = `${m.titre} ${m.desc} ${m.cat} ${m.badge || ""} ${extras} mathematiques maths anass khadir quiz`;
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
      tokens: new Set(tokenize(text)),
      normalizedText: normalizeText(text),
      priority: 3.1,
    });
  }

  // 5. Portails & Références globales
  entries.push(
    {
      item: {
        id: "portal-maths",
        pole: "maths",
        kind: "plateforme",
        title: "Plateforme de Mathématiques — Pr. Anass Khadir",
        subtitle: "Cours magistraux, fiches, quiz interactifs et annales corrigées (MP, PC, PSI, TSI, ECS, ECT)",
        href: "https://quiz.anasskhadir.com/",
        isExternal: true,
        badge: "Pôle Maths",
      },
      tokens: new Set(tokenize("plateforme mathematiques maths anass khadir quiz concours cours td exercices")),
      normalizedText: normalizeText("plateforme mathematiques maths anass khadir quiz concours cours td exercices"),
      priority: 1.8,
    },
    {
      item: {
        id: "portal-pc-refs",
        pole: "pc",
        kind: "plateforme",
        title: "Bibliothèque de Référence & Programmes Officiels CPGE (Accès libre)",
        subtitle: "Programmes officiels MPSI/PCSI/TSI/MP/PSI, Tout-en-un, Pérez, H-Prépa, CNC Book et méthodologie",
        href: "/eddams?rubrique=references",
        isExternal: false,
        badge: "Gratuit · Livres PDF",
      },
      tokens: new Set(tokenize("livre livres reference references programme officiel bibliotheque gratuit perez dunod tout en un methodologie cnc book")),
      normalizedText: normalizeText("livre livres reference references programme officiel bibliotheque gratuit perez dunod tout en un methodologie cnc book"),
      priority: 2.5,
    },
    {
      item: {
        id: "portal-pc-concours",
        pole: "pc",
        kind: "annale",
        title: "Banque de Concours CPGE Physique-Chimie (2000–2026)",
        subtitle: "1 646 épreuves classées par filière (MP, PSI, PC, TSI, PT) et par thèmes du programme",
        href: "/eddams?rubrique=concours",
        isExternal: false,
        badge: "Concours PC",
      },
      tokens: new Set(tokenize("concours annales epreuves cnc mines ponts centrale ccinp x ens mp psi pc tsi pt sujets corriges")),
      normalizedText: normalizeText("concours annales epreuves cnc mines ponts centrale ccinp x ens mp psi pc tsi pt sujets corriges"),
      priority: 2.4,
    }
  );

  cachedIndex = entries;
  return entries;
}

export function inferSubjectFromText(query: string, explicitSubject: AiSubject = "auto"): "pc" | "maths" | "both" {
  if (explicitSubject === "pc") return "pc";
  if (explicitSubject === "maths") return "maths";

  const norm = normalizeText(query);
  let mathScore = 0;
  let pcScore = 0;

  for (const kw of MATHS_KEYWORDS) {
    if (norm.includes(kw)) mathScore += kw.includes(" ") ? 2.5 : 1.5;
  }
  for (const kw of PC_KEYWORDS) {
    if (norm.includes(kw)) pcScore += kw.includes(" ") ? 2.5 : 1.5;
  }

  if (mathScore > pcScore && mathScore >= 1.5) return "maths";
  if (pcScore > mathScore && pcScore >= 1.5) return "pc";
  return "both";
}

export function matchPlatformResources(
  query: string,
  subject: AiSubject = "auto",
  maxResults = 4
): {
  inferredSubject: "pc" | "maths" | "both";
  resources: AiResourceRecommendation[];
  promptContext: string;
} {
  const index = buildCatalogIndex();
  const inferred = inferSubjectFromText(query, subject);
  const queryNorm = normalizeText(query);
  const queryTokens = tokenize(query);

  const scored: { entry: IndexedEntry; score: number }[] = [];

  for (const entry of index) {
    // Filtrage doux si matière explicite
    if (subject === "maths" && entry.item.pole !== "maths") continue;
    if (subject === "pc" && entry.item.pole !== "pc") continue;

    let score = 0;
    for (const tok of queryTokens) {
      if (entry.tokens.has(tok)) {
        score += tok.length >= 6 ? 3.5 : 2.2;
      } else if (tok.length >= 4 && entry.normalizedText.includes(tok)) {
        score += 1.4;
      }
    }

    // Bonus correspondance directe sur le titre
    const titleNorm = normalizeText(entry.item.title);
    for (const tok of queryTokens) {
      if (tok.length >= 4 && titleNorm.includes(tok)) {
        score += 2.0;
      }
    }

    // Bonus sur l'intention explicite (TD vs Annale vs Cours vs Livre)
    if (/\b(td|tds|serie|devoir)\b/.test(queryNorm) && entry.item.kind === "td") score += 2.5;
    if (/\b(annale|annales|concours|cnc|mines|centrale|ccinp|sujet)\b/.test(queryNorm) && entry.item.kind === "annale") score += 2.5;
    if (/\b(livre|programme|pdf|methode|reference)\b/.test(queryNorm) && entry.item.id === "portal-pc-refs") score += 3.0;

    // Bonus cohérence matière inférée
    if (inferred !== "both" && entry.item.pole === inferred) {
      score += 0.8;
    }

    if (score >= 2.2) {
      scored.push({ entry, score: score * (entry.priority / 2.2) });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  // Dé-duplication par titre/lien similaire
  const picked: AiResourceRecommendation[] = [];
  const seenTitles = new Set<string>();

  for (const { entry } of scored) {
    const key = normalizeText(entry.item.title);
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    picked.push(entry.item);
    if (picked.length >= maxResults) break;
  }

  // Fallback si la question est très générale (orientation)
  if (picked.length === 0) {
    if (inferred === "maths") {
      picked.push(
        {
          id: "fallback-maths",
          pole: "maths",
          kind: "plateforme",
          title: "Plateforme de Mathématiques — Pr. Anass Khadir",
          subtitle: "Cours, exercices corrigés, quiz et annales de Maths CPGE",
          href: "https://quiz.anasskhadir.com/",
          isExternal: true,
          badge: "Pôle Maths",
        }
      );
    } else if (inferred === "pc") {
      picked.push(
        {
          id: "fallback-pc-cours",
          pole: "pc",
          kind: "cours",
          title: "Cours, Polycopiés & TDs de Physique-Chimie (Sup & Spé)",
          subtitle: "Tous les chapitres, TDs officiels et corrigés rédigés par Pr. Hassan Eddams",
          href: "/eddams?rubrique=cours",
          isExternal: false,
          badge: "Pôle PC",
        },
        {
          id: "fallback-pc-concours",
          pole: "pc",
          kind: "annale",
          title: "Banque de Concours CPGE Physique-Chimie (2000–2026)",
          subtitle: "Annales classées par filière et notions",
          href: "/eddams?rubrique=concours",
          isExternal: false,
          badge: "Concours PC",
        }
      );
    } else {
      picked.push(
        {
          id: "fallback-both-pc",
          pole: "pc",
          kind: "plateforme",
          title: "Plateforme Physique-Chimie — Pr. Hassan Eddams",
          subtitle: "Polycopiés, TDs corrigés, replays vidéo et banque de concours",
          href: "/eddams?rubrique=cours",
          isExternal: false,
          badge: "Pôle PC",
        },
        {
          id: "fallback-both-maths",
          pole: "maths",
          kind: "plateforme",
          title: "Plateforme Mathématiques — Pr. Anass Khadir",
          subtitle: "Cours, exercices, quiz interactifs et annales CPGE",
          href: "https://quiz.anasskhadir.com/",
          isExternal: true,
          badge: "Pôle Maths",
        }
      );
    }
  }

  const promptContext = picked
    .map(
      (r, i) =>
        `${i + 1}. [${r.pole === "maths" ? "MATHS · quiz.anasskhadir.com" : "PHYSIQUE-CHIMIE · /eddams"}] ${r.title} (${r.badge || r.kind}) — ${r.subtitle} | Lien: ${r.href}`
    )
    .join("\n");

  return {
    inferredSubject: inferred,
    resources: picked,
    promptContext,
  };
}
