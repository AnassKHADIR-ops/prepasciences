/**
 * Recommandation « agent IA » : sélection des documents de la FILIÈRE ACTIVE
 * + des rubriques de la plateforme, avec ouverture directe du PDF au clic.
 */
import { AiResourceRecommendation } from "@/types/ai";
import type { TrackId } from "@/lib/tracks";
import {
  PLATFORM_RUBRIQUES,
  buildDocumentIndex,
  normalizeKnowledgeText,
  tokenizeKnowledgeText,
  type DocumentEntry,
} from "@/lib/server/aiKnowledge";

// Uniquement les mots réellement génériques qui ne désignent PAS un document
const AMBIGUOUS_SINGLE_TOKENS = new Set([
  "image", "rang", "noyau", "trace", "norme", "ordre", "corps", "groupe",
  "source", "phase", "solution", "solutions", "fonction", "fonctions",
  "variable", "equation", "equations", "espace", "espaces", "produit", "somme",
  "reel", "complexe", "continu", "continue", "discret", "direct", "directe",
]);

/** L'étudiant demande-t-il explicitement à naviguer / à ouvrir un document ? */
export const EXPLICIT_NAVIGATION_REGEX =
  /\b(ouvre|ouvrir|affiche|afficher|montre|montrer|accede|acceder|va|aller|navigue|naviguer|emmene|lance|consulte|consulter|telecharge|clique|document|documents|pdf|fichier|fichiers|ressource|ressources|lien|liens|page|rubrique|section|espace|bibliotheque|annales|annale|td|fiche|fiches|cours)\b/;

export const WANTS_REFERENCES_REGEX =
  /\b(livre|livres|ouvrage|ouvrages|manuel|manuels|reference|references|bibliotheque|perez|dunod|h prepa|precis|nathan|programme officiel|programmes officiels|tout en un)\b/;

export const WANTS_ANNALES_REGEX =
  /\b(annale|annales|concours|cnc|mines|centrale|ccinp|x ens|epreuve|epreuves|sujet|sujets)\b/;

function scoreEntry(entry: DocumentEntry | PlatformEntry, queryTokens: string[], queryNorm: string): number {
  let score = 0;
  let strong = 0;
  let total = 0;

  for (const tok of queryTokens) {
    const ambiguous = AMBIGUOUS_SINGLE_TOKENS.has(tok);
    const inTitle = entry.titleTokens.has(tok);
    // Les mots du TITRE pesent double dans la description (tok + "x2")
    const inTokens = entry.tokens.has(tok) || entry.tokens.has(`${tok}x2`);
    if (inTitle) {
      score += ambiguous ? 1.8 : tok.length >= 4 ? 5.0 : 3.4;
      total += 1;
      if (!ambiguous && tok.length >= 4) strong += 1;
    } else if (inTokens) {
      score += ambiguous ? 1.0 : tok.length >= 5 ? 3.2 : 2.2;
      total += 1;
      if (!ambiguous && tok.length >= 4) strong += 1;
    }
  }

  const title = normalizeKnowledgeText(entry.resource.title);
  if (title.length >= 8 && queryNorm.includes(title)) {
    score += 6.0;
    strong += 2;
  }

  if (strong === 0 && total < 2) return 0;
  // Un seul mot générique (« cours », « exercice »…) ne suffit pas
  if (strong === 0) return 0;
  return score;
}

interface PlatformEntry {
  resource: AiResourceRecommendation;
  tokens: Set<string>;
  titleTokens: Set<string>;
}

function platformEntries(): PlatformEntry[] {
  return PLATFORM_RUBRIQUES.map((r) => ({
    resource: {
      id: `rubrique-${r.id}`,
      pole: r.id === "maths" ? "maths" : "pc",
      kind: "rubrique",
      title: r.title,
      subtitle: r.summary,
      href: r.href,
      isExternal: r.href.startsWith("http"),
      badge: "Rubrique du site",
      openDoc: undefined,
    },
    titleTokens: new Set(tokenizeKnowledgeText(`${r.title} ${r.keywords.join(" ")}`)),
    tokens: new Set(tokenizeKnowledgeText(`${r.title} ${r.summary} ${r.keywords.join(" ")}`)),
  }));
}

/**
 * Intention « chimie » explicite de la requête. Bug réel corrigé : interrogé
 * sur la chimie, l'agent proposait l'électromagnétisme (le cloud ne
 * contenait alors aucun chapitre de chimie ; et « potentiel »/« cinétique »
 * sont partagés avec la physique). L'affinité disciplinaire ci-dessous prime
 * sur les recouvrements lexicaux ambigus.
 */
const WANTS_CHIMIE_REGEX =
  /\b(chimie|chimique|chimiques|electrochimie|thermochimie|acido|acidite|titrage|nernst|cristallographie|maille|precipitation|complexation|complexant|oxydoreduction|redox|organique|organiques|spectroscopie|polymere|polymeres|aqueuse|aqueuses|aqueux|pourbaix|ellingham|corrosion|diagramme e ph|potentiel ph|solutions aqueuses)\b/;

/** Termes de physique SPÉCIFIES : s'ils coexistent, pas de pénalité disciplinaire. */
const PHYSICS_SPECIFIC_REGEX =
  /\b(maxwell|electrostatique|magnetostatique|magnetisme|induction|gauss|ampere|biot|savart|kirchhoff|bode|aop|amplificateur|michelson|interference|interferometre|diffraction|kepler|coriolis|bernoulli|navier|mecanique des fluides|schrodinger|electrocinetique|thevenin|norton|dipole|impedance)\b/;

export interface AgentDocTarget {
  resourceId: string;
  /** URL Drive — usage SERVEUR uniquement (recherche de pages), jamais renvoyée au client. */
  pdfUrl: string;
  docTitle: string;
  chapterTitle: string;
  resource: AiResourceRecommendation;
}

export interface AgentMatchResult {
  resources: AiResourceRecommendation[];
  promptContext: string;
  /** Documents à fouiller pour trouver les pages contenant la notion demandée. */
  docTargets: AgentDocTarget[];
}

/** Intentions documentaires explicites de l'étudiant. */
const WANTS_TD_REGEX = /\b(td|tds|exercice|exercices|corrige|corriges|enonce|enonces|devoir|devoirs|extrait|extraits)\b/;
const WANTS_FICHE_REGEX = /\b(fiche|fiches|resume|resumes|synthese|syntheses|formulaire|formulaires)\b/;
const WANTS_COURS_REGEX = /\b(cours|chapitre|chapitres|polycopie|polycopies|seance|seances|video|videos|replay)\b/;

/**
 * Question de MATHÉMATIQUES : la plateforme PC ne contient pas cette matière,
 * l'agent doit orienter vers le pôle Maths plutôt que vers un chapitre de
 * physique-chimie au titre trompeur.
 */
const WANTS_MATHS_REGEX =
  /\b(mathematiques|maths|integrale|integrales|suites|limites|derivation|derivee|derivees|primitives|equations differentielles|algebre|determinant|determinants|matrice|matrices|espaces vectoriels|diagonalisation|reduction|endomorphisme|polynome|polynomes|arithmetique|denombrement|probabilites|series de fonctions|series entieres|convergence|normes|applications lineaires|transposition|trace|rang)\b/;

/**
 * Sélectionne les documents de la filière `trackId` les plus pertinents, et
 * ajoute une rubrique du site lorsque l'étudiant veut naviguer ou poser une
 * question d'organisation (plan de révision, où trouver…).
 */
export async function matchTrackDocuments(
  trackId: TrackId,
  query: string,
  maxResults = 4
): Promise<AgentMatchResult> {
  const queryNorm = normalizeKnowledgeText(query);
  const queryTokens = tokenizeKnowledgeText(query);
  const wantsNavigation = EXPLICIT_NAVIGATION_REGEX.test(queryNorm);
  const wantsReferences = WANTS_REFERENCES_REGEX.test(queryNorm);
  const wantsAnnales = WANTS_ANNALES_REGEX.test(queryNorm);
  const wantsTd = WANTS_TD_REGEX.test(queryNorm);
  const wantsFiche = WANTS_FICHE_REGEX.test(queryNorm);
  const wantsCours = WANTS_COURS_REGEX.test(queryNorm);
  // Question portant sur les mathématiques (matière du pôle Maths, pas de PC)
  const wantsMaths = WANTS_MATHS_REGEX.test(queryNorm);
  const wantsChimie =
    WANTS_CHIMIE_REGEX.test(queryNorm) && !PHYSICS_SPECIFIC_REGEX.test(queryNorm);

  const docs = await buildDocumentIndex(trackId);
  const scored = docs
    .map((entry) => {
      const kind = entry.resource.kind;
      const isRef = kind === "reference";
      let score = scoreEntry(entry, queryTokens, queryNorm);
      if (score <= 0) return { entry, score: 0 };

      // Intention explicite : le type demandé est fortement privilégié
      if (wantsTd && (kind === "td" || kind === "exercice")) score += 8;
      if (wantsTd && kind === "cours" && !/fiche/i.test(entry.resource.badge || "")) score -= 2;
      if (wantsFiche && /fiche/i.test(entry.resource.badge || "")) score += 8;
      if (wantsFiche && isRef) score -= 6;
      if (wantsCours && kind === "cours") score += 2;
      if (wantsReferences && isRef) score += 5;
      if (!wantsReferences && isRef) score -= 3.5;

      // Le CONTENU du chapitre prime sur la séance isolée qui le compose
      if (entry.resource.id.startsWith("ch-")) score += 4.5;
      if (entry.resource.id.startsWith("sess-")) score -= 1.5;

      // Discipline : la Physique-Chimie n'est pas la priorité d'un étudiant Maths
      if (wantsMaths && kind !== "rubrique" && kind !== "reference") score -= 8;

      // Affinité disciplinaire CHIMIE : un étudiant qui parle chimie doit
      // RECEVOIR de la chimie — jamais un chapitre d'électromagnétisme qui
      // partagerait un mot (« potentiel », « cinétique », « solution »…).
      if (wantsChimie && !isRef) {
        if (entry.moduleId.startsWith("chimie")) score += 6;
        else if (kind === "cours" || kind === "td" || kind === "exercice") score -= 8;
      }

      // Un chapitre sans AUCUN PDF ouvrable ne doit pas devancer un chapitre
      // documenté (constat d'audit : chimie orga/matériaux sans document source).
      if (entry.resource.id.startsWith("ch-") && !entry.hasAnyPdf) score -= 3;

      // Les annales vivent dans la bibliothèque de référence
      if (wantsAnnales && isRef && /annale|concours|cnc|corrig/i.test(`${entry.resource.badge} ${entry.resource.title}`)) {
        score += 6;
      }

      return { entry, score };
    })
    .filter((s) => s.score >= 4)
    .sort((a, b) => b.score - a.score);

  const picked: AiResourceRecommendation[] = [];
  const docTargets: AgentDocTarget[] = [];
  const seen = new Set<string>();
  for (const { entry } of scored) {
    if (picked.length >= maxResults) break;
    const key = normalizeKnowledgeText(entry.resource.title);
    if (seen.has(key)) continue;
    seen.add(key);
    // `openDoc` : le PDF s'ouvre dans la page au clic de l'étudiant
    const { resource, openDoc } = entry;
    const finalResource = openDoc ? { ...resource, openDoc } : resource;
    picked.push(finalResource);
    // Cible de fouille de pages : premier document PDF de la ressource
    // retenue (la route cherchera les pages contenant la notion demandée).
    if (entry.pdfUrl) {
      docTargets.push({
        resourceId: entry.resource.id,
        pdfUrl: entry.pdfUrl,
        docTitle: entry.docTitle || entry.resource.title,
        chapterTitle: entry.chapterTitle || entry.resource.title,
        resource: finalResource,
      });
    }
  }

  // Aucun document précis : si l'étudiant veut naviguer ou cherche une rubrique,
  // on l'oriente vers la rubrique exacte du site (jamais un lien mort).
  const platformScored = platformEntries()
    .map((entry) => ({ entry, score: scoreEntry(entry, queryTokens, queryNorm) }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  if (platformScored.length > 0 && (picked.length < maxResults || wantsNavigation)) {
    const rubrique = platformScored[0].entry.resource;
    // Uniquement « où trouver / ouvre la page », pas une question de cours
    const isNavigationOnly =
      picked.length === 0 ||
      /^(ouvre|affiche|va|navigue|emmene|montre|consulte|clique)\b/.test(queryNorm) ||
      /\b(page|rubrique|section|bibliotheque|espace)\b/.test(queryNorm);
    if (isNavigationOnly && !picked.some((r) => r.kind === "rubrique")) {
      picked.push(rubrique);
    }
  } else if (picked.length === 0 && wantsNavigation) {
    picked.push(platformEntries()[0].resource);
  }

  // Aucun document correspondant (ex. mathématiques) : on oriente vers la
  // rubrique qui contient réellement la matière demandée.
  if (picked.length === 0 && queryNorm.length > 0 && queryTokens.length > 0) {
    const rubriques = platformEntries()
      .map((entry) => ({ entry, score: scoreEntry(entry, queryTokens, queryNorm) }))
      .sort((a, b) => b.score - a.score);
    const preferred = wantsMaths
      ? platformEntries().find((e) => e.resource.id === "rubrique-maths")
      : rubriques[0] && rubriques[0].score > 0
        ? rubriques[0].entry
        : platformEntries().find((e) => e.resource.id === "rubrique-cours");
    if (preferred) picked.push(preferred.resource);
  }

  const promptContext = picked
    .map((r) => `- [${r.badge || r.kind}] ${r.title} — ${r.subtitle} (écran: ${r.href})`)
    .join("\n");

  return { resources: picked.slice(0, maxResults), promptContext, docTargets };
}
