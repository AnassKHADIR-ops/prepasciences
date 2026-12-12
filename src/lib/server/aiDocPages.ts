/**
 * Recherche de PAGES dans les documents PDF de la plateforme — le cœur de
 * l'agent « ultra performant » : quand un étudiant demande une notion
 * (« la complexation », « le diagramme E-pH »…), l'agent télécharge le PDF
 * du document recommandé (côté serveur uniquement — l'ID Drive ne transite
 * jamais jusqu'au navigateur, cf. lib/docRefs), l'indexe page par page
 * (pdf.js, index inversé token → pages, cache mémoire partagé entre
 * requêtes) et renvoie les pages contenant réellement la notion, avec un
 * extrait. Au clic, la visionneuse intégrée s'ouvre à cette page.
 *
 * Budget strict : 2 documents maximum par requête, timeout réseau borné,
 * taille de fichier plafonnée, échec silencieux (aucune page ≠ erreur).
 */
import {
  canonicalKnowledgeToken,
  tokenizeKnowledgeText,
} from "@/lib/server/aiKnowledge";
import type { AgentDocTarget } from "@/lib/server/aiAgent";
import type { AiPageHit } from "@/types/ai";

interface PageText {
  raw: string;
  /** Texte normalisé (sans accents) aligné caractère par caractère sur `raw`. */
  norm: string;
  /** map[i] = index dans `raw` du caractère norm[i]. */
  map: number[];
}

interface DocIndex {
  numPages: number;
  pages: PageText[];
  /** Token canonique → numéros de page (avec répétitions, pour le score). */
  inverted: Map<string, number[]>;
  at: number;
}

const MAX_CACHED_DOCS = 14;
const INDEX_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 9000;
const MAX_PDF_BYTES = 70 * 1024 * 1024;
const MAX_NOTION_TOKENS = 8;

const indexCache = new Map<string, DocIndex>();
const inflight = new Map<string, Promise<DocIndex | null>>();

/** Mots qui ne désignent pas une notion cherchable dans un PDF. */
const GENERIC_NOTION_TOKENS = new Set([
  "chimie", "physique", "cours", "chapitre", "document", "pdf", "exercice",
  "corrige", "enonce", "seance", "fiche", "annale", "concours", "support",
  "polycopie", "livre", "page", "notion", "formule", "methode", "resume",
]);

/** Tokens de notion extraits d'une requête élève (canoniques, ≥ 4 lettres). */
export function notionTokensFromQuery(query: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tok of tokenizeKnowledgeText(query)) {
    if (tok.length < 4 || GENERIC_NOTION_TOKENS.has(tok) || seen.has(tok)) continue;
    seen.add(tok);
    out.push(tok);
    if (out.length >= MAX_NOTION_TOKENS) break;
  }
  return out;
}

function driveDownloadUrl(url: string): string | null {
  const match = url.match(/\/file\/d\/([^/]+)/) || url.match(/[?&](?:id|usp)=([^&]+)/);
  const id = match?.[1];
  return id ? `https://drive.google.com/uc?export=download&id=${id}` : null;
}

async function fetchPdfBytes(downloadUrl: string): Promise<ArrayBuffer | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(downloadUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; PrepaSciences-AI/1.0)" },
      redirect: "follow",
    });
    if (!res.ok) return null;
    const declared = Number(res.headers.get("content-length") || 0);
    if (declared > MAX_PDF_BYTES) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength > MAX_PDF_BYTES || buf.byteLength < 1024) return null;
    // En-tête %PDF- : protège contre les pages HTML d'erreur Drive.
    const head = new Uint8Array(buf, 0, 5);
    const isPdf = head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46;
    return isPdf ? buf : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Normalise en gardant la correspondance de positions vers le texte brut. */
function normalizeWithMap(raw: string): { norm: string; map: number[] } {
  let norm = "";
  const map: number[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const decomposed = raw[i].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    for (const ch of decomposed) {
      if (/[a-z0-9]/.test(ch)) {
        norm += ch;
        map.push(i);
      } else if (norm && !norm.endsWith(" ")) {
        norm += " ";
        map.push(i);
      }
    }
  }
  return { norm, map };
}

function cleanExcerpt(text: string): string {
  return text
    // Artefacts pdf.js : accent séparé du mot (« R´ eactions » → « Reactions »)
    // (accent combinant U+0301 ou accent autonome U+00B4 selon les polices)
    .replace(/([A-Za-zÀ-ÿ])[\u0300-\u036f\u00b4\u02c6]\s+/g, "$1")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?%])/g, "$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .trim();
}

async function buildDocIndex(pdfUrl: string): Promise<DocIndex | null> {
  const downloadUrl = driveDownloadUrl(pdfUrl);
  if (!downloadUrl) return null;
  const bytes = await fetchPdfBytes(downloadUrl);
  if (!bytes) return null;

  const pdfjs = (await import("pdfjs-dist/legacy/build/pdf.mjs")) as unknown as {
    getDocument: (params: Record<string, unknown>) => {
      promise: Promise<{
        numPages: number;
        getPage: (n: number) => Promise<{
          getTextContent: () => Promise<{ items: { str?: string }[] }>;
        }>;
        destroy: () => Promise<void>;
      }>;
    };
  };

  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    disableWorker: true,
    isEvalSupported: false,
  }).promise;

  try {
    const pages: PageText[] = [];
    const inverted = new Map<string, number[]>();
    for (let pageNo = 1; pageNo <= doc.numPages; pageNo += 1) {
      const page = await doc.getPage(pageNo);
      const content = await page.getTextContent();
      const raw = content.items.map((it) => it.str || "").join(" ");
      const { norm, map } = normalizeWithMap(raw);
      pages.push({ raw, norm, map });
      const tokens = norm.match(/[a-z][a-z0-9]*/g) || [];
      for (const tok of tokens) {
        const canonical = canonicalKnowledgeToken(tok);
        const list = inverted.get(canonical);
        if (list) list.push(pageNo);
        else inverted.set(canonical, [pageNo]);
      }
    }
    return { numPages: doc.numPages, pages, inverted, at: Date.now() };
  } finally {
    await doc.destroy().catch(() => undefined);
  }
}

async function getDocIndex(pdfUrl: string): Promise<DocIndex | null> {
  const cached = indexCache.get(pdfUrl);
  if (cached && Date.now() - cached.at < INDEX_TTL_MS) {
    // LRU : réinsère en fin de Map pour protéger les documents fréquents.
    indexCache.delete(pdfUrl);
    indexCache.set(pdfUrl, cached);
    return cached;
  }
  const pending = inflight.get(pdfUrl);
  if (pending) return pending;
  const promise = buildDocIndex(pdfUrl)
    .then((idx) => {
      if (idx) {
        indexCache.set(pdfUrl, idx);
        while (indexCache.size > MAX_CACHED_DOCS) {
          const oldest = indexCache.keys().next().value;
          if (!oldest) break;
          indexCache.delete(oldest);
        }
      }
      return idx;
    })
    .catch(() => null)
    .finally(() => {
      inflight.delete(pdfUrl);
    });
  inflight.set(pdfUrl, promise);
  return promise;
}

interface ScoredPage {
  page: number;
  score: number;
  excerpt: string;
}

function excerptAround(page: PageText, token: string): string {
  const re = new RegExp(`\\b${token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
  const match = re.exec(page.norm);
  if (!match) return cleanExcerpt(page.raw.slice(0, 240));
  const center = match.index;
  const startNorm = Math.max(0, center - 150);
  const endNorm = Math.min(page.norm.length - 1, center + 200);
  const startRaw = page.map[startNorm] ?? 0;
  const endRaw = page.map[endNorm] ?? page.raw.length;
  const prefix = startNorm > 0 ? "… " : "";
  const suffix = endNorm < page.norm.length - 1 ? " …" : "";
  return prefix + cleanExcerpt(page.raw.slice(startRaw, endRaw + 1)) + suffix;
}

function topPages(index: DocIndex, tokens: string[], maxPages: number): ScoredPage[] {
  const scores = new Map<number, number>();
  for (const token of tokens) {
    const occurrences = index.inverted.get(token) || [];
    const perPage = new Map<number, number>();
    for (const pageNo of occurrences) {
      perPage.set(pageNo, (perPage.get(pageNo) || 0) + 1);
    }
    // Plafond par token : une page qui répète 40× le même mot ne doit pas
    // écraser une page qui contient PLUSIEURS notions différentes.
    for (const [pageNo, count] of perPage) {
      scores.set(pageNo, (scores.get(pageNo) || 0) + Math.min(count, 5));
    }
  }
  const firstToken = tokens[0] || "";
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxPages)
    .map(([pageNo, score]) => ({
      page: pageNo,
      score,
      excerpt: excerptAround(index.pages[pageNo - 1], firstToken),
    }));
}

/**
 * Cherche les pages contenant la notion demandée dans les documents retenus
 * par l'agent (2 documents maximum, en parallèle borné par les timeouts
 * réseau). Échec silencieux : aucun hit n'est jamais une erreur.
 */
export async function findNotionPages(
  targets: AgentDocTarget[],
  query: string,
  maxHitsPerDoc = 3
): Promise<AiPageHit[]> {
  const tokens = notionTokensFromQuery(query);
  if (tokens.length === 0 || targets.length === 0) return [];

  const seenUrls = new Set<string>();
  const picked = targets.filter((t) => {
    if (seenUrls.has(t.pdfUrl)) return false;
    seenUrls.add(t.pdfUrl);
    return true;
  }).slice(0, 2);

  const settled = await Promise.allSettled(
    picked.map(async (target) => {
      const index = await getDocIndex(target.pdfUrl);
      if (!index || index.numPages === 0) return [] as AiPageHit[];
      return topPages(index, tokens, maxHitsPerDoc).map((hit) => ({
        id: `${target.resourceId}-p${hit.page}`,
        docTitle: target.docTitle,
        chapterTitle: target.chapterTitle,
        page: hit.page,
        totalPages: index.numPages,
        excerpt: hit.excerpt,
        resource: target.resource,
      }));
    })
  );

  const hits: AiPageHit[] = [];
  for (const result of settled) {
    if (result.status === "fulfilled") hits.push(...result.value);
  }
  return hits;
}

/** Contexte injecté au LLM : les pages trouvées deviennent citables (« p. N »). */
export function notionPagesContext(hits: AiPageHit[]): string {
  if (hits.length === 0) return "";
  const lines = hits.map(
    (h) =>
      `- Page ${h.page} sur ${h.totalPages} de « ${h.docTitle} » (${h.chapterTitle}) :\n  « ${h.excerpt || ""} »`
  );
  return [
    "PAGES PRÉCISES TROUVÉES DANS LES DOCUMENTS CI-DESSUS (recherche automatique dans le PDF) :",
    ...lines,
    "Si la réponse utilise une de ces pages, cite-la explicitement (« dans le polycopié, page N »).",
  ].join("\n");
}
