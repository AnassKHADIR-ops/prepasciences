/**
 * Base de connaissances de l'agent IA PrépaSciences.
 *
 * Deux niveaux :
 *  1. `PLATFORM_RUBRIQUES` — toutes les rubriques du site (ce qu'elles contiennent,
 *     comment y accéder), pour orienter l'étudiant même sans mot-clé scientifique.
 *  2. Le catalogue de DOCUMENTS de la filière active (chapitres, séances, TD,
 *     corrigés, fiches, annales, livres), fourni par `contentSync`.
 *
 * Chaque ressource recommandée porte :
 *  - `href`  : l'écran à ouvrir (chapitre, TD/fiche précis, onglet…)
 *  - `openDoc` : le DOCUMENT à ouvrir immédiatement dans la visionneuse intégrée
 *    au clic de l'étudiant (jamais de téléchargement).
 */
import { AiResourceRecommendation } from "@/types/ai";
import type { TrackId } from "@/lib/tracks";
import { PC_REFERENCES_DATA } from "@/components/eddams/pcReferencesData";
import { getStaticModules } from "@/data/tracks";
import type { ModuleCoursBlock } from "@/types/courses";
import { getTrackContentIndex } from "@/lib/server/contentSync";

// ── 1. Rubriques de la plateforme ────────────────────────────────────────

export interface PlatformRubrique {
  id: string;
  title: string;
  href: string;
  summary: string;
  keywords: string[];
}

export const PLATFORM_RUBRIQUES: PlatformRubrique[] = [
  {
    id: "cours",
    title: "Cours, polycopiés & séances vidéo",
    href: "/eddams?rubrique=cours",
    summary:
      "Tous les chapitres des modules de Physique-Chimie (électromagnétisme, mécanique, thermodynamique, ondes, électronique, chimie…), avec la séance de cours en replay et le polycopié officiel de Pr. Hassan Eddams. Classés par année (Sup / Spé) et par module.",
    keywords: ["cours", "chapitre", "polycopie", "seance", "video", "replay", "module", "eddams", "programme"],
  },
  {
    id: "td",
    title: "TD & exercices corrigés",
    href: "/eddams?rubrique=cours",
    summary:
      "Dans chaque chapitre, les TD officiels (énoncé PDF) avec un ou plusieurs corrigés rédigés, parfois une correction vidéo. Les extraits de concours sont séparés des TD de cours.",
    keywords: ["td", "exercice", "corrige", "enonce", "devoir", "extrait", "concours", "corriges"],
  },
  {
    id: "fiches",
    title: "Fiches de résumé",
    href: "/eddams?rubrique=cours",
    summary:
      "Fiches de synthèse par chapitre, rattachées à la séance : formules clés, méthodes et pièges à éviter, à réviser en fin de chapitre.",
    keywords: ["fiche", "resume", "synthese", "formule", "revision"],
  },
  {
    id: "videotheque",
    title: "Vidéothèque",
    href: "/eddams?rubrique=cours",
    summary:
      "Toutes les séances vidéo de la filière, enregistrées par le professeur, avec vignette, titre et chapitre associé.",
    keywords: ["video", "videotheque", "youtube", "replay", "playlist"],
  },
  {
    id: "annales",
    title: "Annales & banque de concours",
    href: "/eddams?rubrique=concours",
    summary:
      "Épreuves des concours (CNC, Mines-Ponts, Centrale, CCINP, X-ENS) classées par concours, année, thème et sous-thème, avec corrigés officiels. Les annales affichées sont celles de la filière de l'étudiant.",
    keywords: ["annale", "annales", "concours", "cnc", "mines", "centrale", "ccinp", "x-ens", "epreuve", "sujet"],
  },
  {
    id: "references",
    title: "Bibliothèque de référence",
    href: "/eddams?rubrique=references",
    summary:
      "Programmes officiels CPGE et ouvrages de référence (Tout-en-un, Pérez, H-Prépa, Précis, Nathan, CNC Book), consultables en ligne.",
    keywords: ["livre", "ouvrage", "reference", "bibliotheque", "perez", "dunod", "h-prepa", "precis", "programme"],
  },
  {
    id: "maths",
    title: "Pôle Mathématiques",
    href: "https://quiz.anasskhadir.com/",
    summary:
      "Cours, exercices corrigés, quiz d'entraînement et annales de Mathématiques CPGE de Pr. Anass Khadir (algèbre linéaire, réduction, analyse, séries, probabilités…).",
    keywords: ["maths", "mathematiques", "algebre", "analyse", "quiz", "khadir"],
  },
  {
    id: "tuteur",
    title: "Tuteur IA & assistance professeur",
    href: "/eddams",
    summary:
      "Le tuteur IA répond aux questions de cours, propose une méthode et peut transmettre un essai ou un blocage directement au professeur (WhatsApp/Telegram).",
    keywords: ["ia", "tuteur", "aide", "question", "professeur", "whatsapp", "telegram"],
  },
  {
    id: "espace",
    title: "Espace candidats & candidatures",
    href: "/espace-candidats",
    summary:
      "Présentation des programmes de la plateforme, des professeurs et du parcours d'accompagnement; espace de candidature pour rejoindre PrépaSciences.",
    keywords: ["candidature", "inscription", "espace candidat", "tarif", "centre", "admission"],
  },
  {
    id: "accueil",
    title: "Accueil PrépaSciences",
    href: "/",
    summary:
      "Vue d'ensemble de la plateforme : les deux professeurs agrégés, les filières couvertes (MP/MPSI, PSI, PC/PCSI, TSI, PT) et l'accès aux portails.",
    keywords: ["accueil", "prepasciences", "filiere", "presentation", "professeurs"],
  },
];

// ── 2. Documents de la filière active ───────────────────────────────────

export interface AiOpenDocSpec {
  /** Types de documents à ouvrir, dans l'ordre de préférence. */
  kinds: ("enonce" | "corrige" | "fiche" | "session" | "corrige_partie")[];
  /** Identifiant du document visé (corrigé précis, fiche…). */
  targetId?: string;
}

export interface DocumentEntry {
  resource: AiResourceRecommendation;
  tokens: Set<string>;
  titleTokens: Set<string>;
  openDoc?: AiOpenDocSpec;
  priority: number;
}

function normalize(text: string): string {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const STOP_WORDS = new Set([
  "le", "la", "les", "de", "du", "des", "un", "une", "et", "ou", "en", "au", "aux", "pour",
  "par", "sur", "dans", "avec", "sans", "je", "tu", "il", "elle", "on", "nous", "vous",
  "peux", "veux", "voudrais", "aimerais", "aide", "aider", "moi", "svp", "merci", "bonjour",
  "bonsoir", "salut", "cherche", "trouver", "donne", "donner", "montre", "montrer", "sais",
  "pas", "plus", "que", "qui", "quoi", "comment", "pourquoi", "quand", "est", "sont", "ce",
  "cet", "cette", "ces", "mon", "ma", "mes", "ton", "ta", "tes", "site", "plateforme",
  "document", "documents", "pdf", "fichier", "fichiers", "lien", "liens", "acces", "ouvre",
  "ouvrir", "ouvriras", "clique", "cliquer", "page", "rubrique", "section",
  "explique", "expliquer", "expliques", "detail", "details", "resume", "quels",
  "quelles", "quel", "quelle", "conseille", "conseilles", "besoin", "faut",
  "faire", "fais", "peut", "peuvent",
]);

function tokenize(text: string): string[] {
  return normalize(text)
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
}

function chapterHref(trackId: TrackId, chapterId: string, badge: string, extra?: string): string {
  const niveau = badge.toUpperCase().includes("SUP") ? "sup" : "spe";
  const base = `/eddams?rubrique=cours&filiere=${encodeURIComponent(trackId)}&niveau=${niveau}&chapitre=${encodeURIComponent(chapterId)}`;
  return extra ? `${base}&${extra}` : base;
}

/** Chapitre au format de l'index documentaire. */
interface IndexedChapter {
  id: string;
  titre: string;
  badge: string;
  description: string;
  items: {
    id: string;
    titre: string;
    kind: "session" | "td" | "fiche";
    hasPdf: boolean;
    hasVideo: boolean;
    corrigesPdf: number;
  }[];
}

interface IndexedModule {
  id: string;
  titre: string;
  chapitres: IndexedChapter[];
}

function chaptersFromModules(modules: ModuleCoursBlock[]): IndexedModule[] {
  return modules.map((mod) => ({
    id: mod.id,
    titre: mod.titre,
    chapitres: (mod.chapitres || []).map((ch) => ({
      id: ch.id,
      titre: ch.titre,
      badge: ch.badge || "",
      description: ch.description || "",
      items: [
        ...(ch.cours || []).map((s) => ({
          id: s.id || `${ch.id}-session`,
          titre: s.titre,
          kind: "session" as const,
          hasPdf: Boolean(s.support || s.supports?.length),
          hasVideo: Boolean(s.video),
          corrigesPdf: 0,
        })),
        ...(ch.tds || []).map((t, idx) => ({
          id: t.id || `${ch.id}-td-${idx}`,
          titre: t.titre,
          kind: "td" as const,
          hasPdf: Boolean(t.enonce),
          hasVideo: Boolean(t.video),
          corrigesPdf: (t.corriges || []).filter((c) => c.url && c.type !== "video").length,
        })),
        ...(ch.fiches || []).map((f, idx) => ({
          id: f.id || `${ch.id}-fiche-${idx}`,
          titre: f.titre,
          kind: "fiche" as const,
          hasPdf: Boolean(f.url),
          hasVideo: false,
          corrigesPdf: 0,
        })),
      ],
    })),
  }));
}

/**
 * Contenu réel de la filière : la base (contenu publié par les professeurs)
 * quand la migration est en place, sinon les bundles officiels de la filière.
 * L'agent IA ne connaît donc JAMAIS le contenu d'une autre filière.
 */
async function loadTrackModules(trackId: TrackId): Promise<IndexedModule[]> {
  const cloud = await getTrackContentIndex(trackId);
  if (cloud.length > 0) {
    return cloud.map((m) => ({
      id: m.id,
      titre: m.titre,
      chapitres: m.chapitres.map((c) => ({
        id: c.id,
        titre: c.titre,
        badge: c.badge || "",
        description: c.description || "",
        items: c.items,
      })),
    }));
  }
  return chaptersFromModules(getStaticModules(trackId));
}

const indexCache = new Map<TrackId, { at: number; entries: DocumentEntry[] }>();
const CACHE_TTL_MS = 3 * 60 * 1000;

/** Construit (et met en cache) l'index documentaire complet d'une filière. */
export async function buildDocumentIndex(trackId: TrackId): Promise<DocumentEntry[]> {
  const cached = indexCache.get(trackId);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.entries;

  const entries: DocumentEntry[] = [];
  const modules = await loadTrackModules(trackId);

  for (const mod of modules) {
    for (const ch of mod.chapitres) {
      const chHref = chapterHref(trackId, ch.id, ch.badge);
      // Le chapitre lui-même (cours + polycopiés + TD)
      const chapterText = `${ch.titre} ${ch.description} ${ch.badge} ${mod.titre}`;
      const firstDoc = ch.items.find((i) => i.hasPdf && i.kind === "session") ||
        ch.items.find((i) => i.hasPdf && i.kind === "td") ||
        ch.items.find((i) => i.hasPdf);
      entries.push({
        resource: {
          id: `ch-${ch.id}`,
          pole: "pc",
          kind: "cours",
          title: ch.titre,
          subtitle: `${mod.titre} · ${ch.items.length} ressource(s) — cours, TD et fiches`,
          href: chHref,
          isExternal: false,
          badge: ch.badge || "Chapitre",
        },
        titleTokens: new Set(tokenize(ch.titre)),
        tokens: new Set([
          ...tokenize(ch.titre),
          ...tokenize(ch.titre).map((t) => `${t}x2`),
          ...tokenize(`${ch.description} ${ch.badge} ${mod.titre}`),
        ]),
        openDoc: firstDoc
          ? { kinds: [firstDoc.kind === "td" ? "enonce" : "session"] }
          : undefined,
        priority: 3.1,
      });

      for (const item of ch.items) {
        const itemText = `${item.titre} ${ch.titre} ${mod.titre}`;
        if (item.kind === "td") {
          entries.push({
            resource: {
              id: `td-${item.id}`,
              pole: "pc",
              kind: "td",
              title: item.titre,
              subtitle: `${ch.titre} · énoncé${item.corrigesPdf > 0 ? ` + ${item.corrigesPdf} corrigé(s)` : ""}`,
              href: chapterHref(trackId, ch.id, ch.badge, `td=${encodeURIComponent(item.id)}`),
              isExternal: false,
              badge: "TD officiel",
            },
            titleTokens: new Set(tokenize(item.titre)),
            tokens: new Set(tokenize(itemText)),
            openDoc: { kinds: ["enonce", "corrige"] },
            priority: 2.8,
          });

          if (item.corrigesPdf > 0) {
            entries.push({
              resource: {
                id: `corr-${item.id}`,
                pole: "pc",
                kind: "exercice",
                title: `Corrigé — ${item.titre}`,
                subtitle: `${ch.titre} · correction rédigée du TD`,
                href: chapterHref(trackId, ch.id, ch.badge, `td=${encodeURIComponent(item.id)}&doc=corrige`),
                isExternal: false,
                badge: "Corrigé",
              },
              titleTokens: new Set(tokenize(`corrige ${item.titre}`)),
              tokens: new Set(tokenize(`${itemText} corrige correction solution reponse`)),
              openDoc: { kinds: ["corrige", "enonce"] },
              priority: 2.6,
            });
          }
        } else if (item.kind === "fiche") {
          entries.push({
            resource: {
              id: `fiche-${item.id}`,
              pole: "pc",
              kind: "cours",
              title: item.titre,
              subtitle: `Fiche de synthèse · ${ch.titre}`,
              href: chapterHref(trackId, ch.id, ch.badge, `fiche=${encodeURIComponent(item.id)}`),
              isExternal: false,
              badge: "Fiche de résumé",
            },
            titleTokens: new Set(tokenize(item.titre)),
            tokens: new Set(tokenize(`${itemText} fiche resume synthese formule`)),
            openDoc: { kinds: ["fiche"], targetId: item.id },
            priority: 2.4,
          });
        } else {
          entries.push({
            resource: {
              id: `sess-${item.id}`,
              pole: "pc",
              kind: "cours",
              title: item.titre,
              subtitle: `Séance · ${ch.titre}${item.hasVideo ? " · vidéo" : ""}${item.hasPdf ? " · polycopié" : ""}`,
              href: chHref,
              isExternal: false,
              badge: "Séance de cours",
            },
            titleTokens: new Set(tokenize(item.titre)),
            tokens: new Set(tokenize(itemText)),
            openDoc: item.hasPdf ? { kinds: ["session"] } : undefined,
            priority: 2.5,
          });
        }
      }
    }
  }

  // Livres de référence (filtrables par filière quand l'information existe)
  for (const livre of PC_REFERENCES_DATA) {
    const text = `${livre.titre} ${livre.auteur || ""} ${livre.description || ""} ${livre.badge || ""} ${livre.collection}`;
    entries.push({
      resource: {
        id: `ref-${livre.id}`,
        pole: "pc",
        kind: "reference",
        title: livre.titre,
        subtitle: `${livre.auteur ? `${livre.auteur} · ` : ""}${livre.description || "Ouvrage de référence consultable en ligne"}`,
        href: `/eddams?rubrique=references&livre=${encodeURIComponent(livre.id)}`,
        isExternal: false,
        badge: livre.badge || "Livre de référence",
      },
      titleTokens: new Set(tokenize(`${livre.titre} ${livre.collection}`)),
      tokens: new Set(tokenize(text)),
      openDoc: { kinds: ["corrige"] },
      priority: 2.7,
    });
  }

  indexCache.set(trackId, { at: Date.now(), entries });
  return entries;
}

/** Invalide le cache (après une publication de contenu). */
export function invalidateDocumentIndex(trackId?: TrackId): void {
  if (trackId) indexCache.delete(trackId);
  else indexCache.clear();
}

export { normalize as normalizeKnowledgeText, tokenize as tokenizeKnowledgeText };
