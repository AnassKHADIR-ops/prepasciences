#!/usr/bin/env node
/**
 * Découpe les fichiers de données lourds en mini-fichiers chargés à la demande
 * (code-splitting dynamique Next.js / Turbopack) :
 *
 * 1. src/data/concoursData.json (1,53 Mo)
 *    → src/data/concours/{mp,psi,pc,tsi,pt}.json (un mini-fichier par filière)
 *    → src/data/concours/loader.ts (import() dynamique par filière + cache)
 *
 * 2. src/data/elearningPhysiqueVideos.json (298 Ko)
 *    → src/data/elearning/<moduleId>.json (11 mini-fichiers de 5–88 Ko)
 *    → src/data/elearning/loader.ts (import() dynamique + cache)
 *
 * 3. src/data/tracks/{mp,psi,tsi,pc,pt}.ts (580 Ko cumulés)
 *    → src/data/tracks/loader.ts (import() dynamique de LA seule filière active)
 *    → src/data/marqueeSummary.ts (~3 Ko, résumé léger pour le carrousel d'accueil)
 *
 * Usage : node scripts/split-heavy-data.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const require = createRequire(import.meta.url);
const ts = require("typescript");

const TRACKS = [
  { id: "MP", slug: "mp" },
  { id: "PSI", slug: "psi" },
  { id: "PC", slug: "pc" },
  { id: "TSI", slug: "tsi" },
  { id: "PT", slug: "pt" },
];

const VALID_TRACK_IDS = TRACKS.map((t) => t.id);

function parseEpreuveFilieres(filiere, filieres) {
  if (Array.isArray(filieres) && filieres.length > 0) {
    const cleaned = filieres.filter((f) => VALID_TRACK_IDS.includes(f));
    if (cleaned.length > 0) return cleaned;
  }
  const raw = String(filiere || "").toUpperCase();
  if (!raw || raw.includes("TOUTES") || raw.includes("ALL")) {
    return [...VALID_TRACK_IDS];
  }
  const matched = VALID_TRACK_IDS.filter((f) =>
    new RegExp(`\\b${f}\\b`).test(raw.replace(/\*/g, ""))
  );
  return matched.length > 0 ? matched : ["MP"];
}

// ── 1. Split concoursData.json par filière ──────────────────────────────────
function splitConcoursData() {
  const srcPath = join(ROOT, "src/data/concoursData.json");
  const outDir = join(ROOT, "src/data/concours");
  mkdirSync(outDir, { recursive: true });

  const allBlocks = JSON.parse(readFileSync(srcPath, "utf8"));
  console.log("1. Découpage de src/data/concoursData.json par filière :");

  for (const track of TRACKS) {
    const filtered = allBlocks
      .map((block) => ({
        ...block,
        sujets: (block.sujets || []).filter((s) => {
          const fils = parseEpreuveFilieres(s.filiere, s.filieres);
          return fils.includes(track.id);
        }),
      }))
      .filter((block) => block.sujets.length > 0);

    const dest = join(outDir, `${track.slug}.json`);
    const payload = JSON.stringify(filtered);
    writeFileSync(dest, payload, "utf8");
    const count = filtered.reduce((n, b) => n + b.sujets.length, 0);
    console.log(
      `   ${track.id.padEnd(4)} → src/data/concours/${track.slug}.json (${Math.round(payload.length / 1024)} Ko, ${filtered.length} banques, ${count} sujets)`
    );
  }

  const loaderSrc = `/* eslint-disable */
// Fichier GÉNÉRÉ par scripts/split-heavy-data.mjs — chargement dynamique par filière.
import type { ConcoursBlock } from "@/components/eddams/pcConcoursData";
import type { TrackId } from "@/lib/tracks";

const trackCache = new Map<TrackId, ConcoursBlock[]>();
const inflight = new Map<TrackId, Promise<ConcoursBlock[]>>();

async function importTrackConcours(trackId: TrackId): Promise<ConcoursBlock[]> {
  switch (trackId) {
    case "MP":
      return (await import("./mp.json")).default as ConcoursBlock[];
    case "PSI":
      return (await import("./psi.json")).default as ConcoursBlock[];
    case "PC":
      return (await import("./pc.json")).default as ConcoursBlock[];
    case "TSI":
      return (await import("./tsi.json")).default as ConcoursBlock[];
    case "PT":
      return (await import("./pt.json")).default as ConcoursBlock[];
    default:
      return (await import("./mp.json")).default as ConcoursBlock[];
  }
}

export function getCachedConcoursTrackData(trackId: TrackId): ConcoursBlock[] | null {
  return trackCache.get(trackId) ?? null;
}

export async function loadConcoursTrackData(trackId: TrackId): Promise<ConcoursBlock[]> {
  const cached = trackCache.get(trackId);
  if (cached) return cached;

  const pending = inflight.get(trackId);
  if (pending) return pending;

  const promise = importTrackConcours(trackId)
    .then((blocks) => {
      trackCache.set(trackId, blocks);
      inflight.delete(trackId);
      return blocks;
    })
    .catch((err) => {
      inflight.delete(trackId);
      throw err;
    });

  inflight.set(trackId, promise);
  return promise;
}
`;
  writeFileSync(join(outDir, "loader.ts"), loaderSrc, "utf8");
}

// ── 2. Split elearningPhysiqueVideos.json par module ────────────────────────
function splitElearningVideos() {
  const srcPath = join(ROOT, "src/data/elearningPhysiqueVideos.json");
  const outDir = join(ROOT, "src/data/elearning");
  mkdirSync(outDir, { recursive: true });

  const allVideos = JSON.parse(readFileSync(srcPath, "utf8"));
  const groups = new Map();
  for (const v of allVideos) {
    const key = String(v.moduleId || "other").replace(/[^a-z0-9_-]/gi, "").toLowerCase() || "other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(v);
  }

  const keys = [...groups.keys()].sort();
  console.log("\n2. Découpage de src/data/elearningPhysiqueVideos.json par module :");
  for (const key of keys) {
    const list = groups.get(key);
    const payload = JSON.stringify(list);
    writeFileSync(join(outDir, `${key}.json`), payload, "utf8");
    console.log(
      `   ${key.padEnd(10)} → src/data/elearning/${key}.json (${Math.round(payload.length / 1024)} Ko, ${list.length} vidéos)`
    );
  }

  const cases = keys
    .map((k) => `    case ${JSON.stringify(k)}:\n      return (await import("./${k}.json")).default as ElearningVideoItem[];`)
    .join("\n");

  const loaderSrc = `/* eslint-disable */
// Fichier GÉNÉRÉ par scripts/split-heavy-data.mjs — chargement dynamique des mini-fichiers vidéos.
import type { ElearningVideoItem } from "@/data/elearningPhysiqueData";

export const ELEARNING_MODULE_KEYS = ${JSON.stringify(keys)} as const;
export type ElearningModuleKey = (typeof ELEARNING_MODULE_KEYS)[number];

const moduleCache = new Map<string, ElearningVideoItem[]>();
let allCache: ElearningVideoItem[] | null = null;
let allInflight: Promise<ElearningVideoItem[]> | null = null;

async function importModuleChunk(key: string): Promise<ElearningVideoItem[]> {
  switch (key) {
${cases}
    default:
      return [];
  }
}

export async function loadElearningModule(key: string): Promise<ElearningVideoItem[]> {
  const cached = moduleCache.get(key);
  if (cached) return cached;
  const items = await importModuleChunk(key);
  moduleCache.set(key, items);
  return items;
}

export function getCachedElearningVideos(): ElearningVideoItem[] {
  return allCache ?? [];
}

export async function loadAllElearningVideos(): Promise<ElearningVideoItem[]> {
  if (allCache) return allCache;
  if (allInflight) return allInflight;

  allInflight = Promise.all(ELEARNING_MODULE_KEYS.map((k) => loadElearningModule(k)))
    .then((chunks) => {
      const merged = chunks.flat();
      allCache = merged;
      allInflight = null;
      return merged;
    })
    .catch((err) => {
      allInflight = null;
      throw err;
    });

  return allInflight;
}
`;
  writeFileSync(join(outDir, "loader.ts"), loaderSrc, "utf8");
}

// ── 3. Génère src/data/tracks/loader.ts et src/data/marqueeSummary.ts ───────
function isValidDocumentUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (
    trimmed === "" ||
    trimmed === "#" ||
    trimmed === "javascript:void(0)" ||
    trimmed.includes("dQw4w9WgXcQ") ||
    trimmed.includes("1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs")
  ) {
    return false;
  }
  return true;
}

function countChapterValidDocuments(chap) {
  let count = 0;
  if (Array.isArray(chap.cours)) {
    for (const s of chap.cours) {
      if (isValidDocumentUrl(s.support) || isValidDocumentUrl(s.video)) count++;
    }
  }
  if (Array.isArray(chap.tds)) {
    for (const td of chap.tds) {
      if (isValidDocumentUrl(td.enonce) || isValidDocumentUrl(td.correction) || isValidDocumentUrl(td.video)) {
        count++;
      }
    }
  }
  if (Array.isArray(chap.fiches)) {
    for (const f of chap.fiches) {
      if (isValidDocumentUrl(f.url)) count++;
    }
  }
  if (
    isValidDocumentUrl(chap.ficheUrl) ||
    isValidDocumentUrl(chap.enonceTdUrl) ||
    isValidDocumentUrl(chap.corrigeTdUrl) ||
    isValidDocumentUrl(chap.videoUrl)
  ) {
    count++;
  }
  return count;
}

function loadTsModule(filePath) {
  const source = readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
    fileName: filePath,
  });
  const mod = { exports: {} };
  const fn = new Function("exports", "require", "module", outputText);
  fn(mod.exports, require, mod);
  return mod.exports;
}

function buildTrackLoaderAndMarquee() {
  const tracksDir = join(ROOT, "src/data/tracks");

  const loaderSrc = `/* eslint-disable */
// Fichier GÉNÉRÉ par scripts/split-heavy-data.mjs — charge dynamiquement LA seule filière active.
import type { ModuleCoursBlock } from "@/types/courses";
import type { TrackId } from "@/lib/tracks";

const loadedTracks = new Map<TrackId, ModuleCoursBlock[]>();
const inflight = new Map<TrackId, Promise<ModuleCoursBlock[]>>();

async function importTrackBundle(track: TrackId): Promise<ModuleCoursBlock[]> {
  switch (track) {
    case "MP":
      return (await import("./mp")).TRACK_MODULES;
    case "PSI":
      return (await import("./psi")).TRACK_MODULES;
    case "TSI":
      return (await import("./tsi")).TRACK_MODULES;
    case "PC":
      return (await import("./pc")).TRACK_MODULES;
    case "PT":
      return (await import("./pt")).TRACK_MODULES;
    default:
      return (await import("./mp")).TRACK_MODULES;
  }
}

export function getLoadedStaticModules(track: TrackId): ModuleCoursBlock[] {
  return loadedTracks.get(track) ?? [];
}

export function isStaticTrackLoaded(track: TrackId): boolean {
  return loadedTracks.has(track);
}

export async function loadStaticTrackModules(track: TrackId): Promise<ModuleCoursBlock[]> {
  const cached = loadedTracks.get(track);
  if (cached) return cached;

  const pending = inflight.get(track);
  if (pending) return pending;

  const promise = importTrackBundle(track)
    .then((mods) => {
      loadedTracks.set(track, mods);
      inflight.delete(track);
      return mods;
    })
    .catch((err) => {
      inflight.delete(track);
      throw err;
    });

  inflight.set(track, promise);
  return promise;
}
`;
  writeFileSync(join(tracksDir, "loader.ts"), loaderSrc, "utf8");

  const summary = {};
  for (const track of TRACKS) {
    const filePath = join(tracksDir, `${track.slug}.ts`);
    const mod = loadTsModule(filePath);
    const modules = mod.TRACK_MODULES || [];
    const items = [];
    for (const m of modules) {
      for (const chap of m.chapitres || []) {
        const resourcesCount = countChapterValidDocuments(chap);
        if (resourcesCount > 0) {
          items.push([
            chap.id,
            chap.titre,
            chap.badge || "Physique MP*",
            resourcesCount,
          ]);
        }
      }
    }
    summary[track.id] = items;
  }

  const marqueeSrc = `/* eslint-disable */
// Fichier GÉNÉRÉ par scripts/split-heavy-data.mjs — résumé compact pour le carrousel d'accueil.
import type { TrackId } from "@/lib/tracks";

export interface MarqueeCourseItem {
  id: string;
  titre: string;
  pole: "maths" | "pc";
  poleLabel: string;
  badge: string;
  link: string;
  isExternal: boolean;
  resourcesCount: number;
}

type MarqueeTuple = [id: string, titre: string, badge: string, resourcesCount: number];

const RAW_MARQUEE_PC_BY_TRACK: Record<TrackId, MarqueeTuple[]> = ${JSON.stringify(summary)};

export function getMarqueePcCoursesForTrack(trackId: TrackId): MarqueeCourseItem[] {
  const list = RAW_MARQUEE_PC_BY_TRACK[trackId] || RAW_MARQUEE_PC_BY_TRACK.MP || [];
  return list.map(([id, titre, badge, resourcesCount]) => ({
    id,
    titre,
    pole: "pc",
    poleLabel: "Physique-Chimie",
    badge,
    link: "/eddams?rubrique=cours",
    isExternal: false,
    resourcesCount,
  }));
}
`;
  const marqueePath = join(ROOT, "src/data/marqueeSummary.ts");
  writeFileSync(marqueePath, marqueeSrc, "utf8");
  console.log(
    `\n3. Chargeur dynamique de filières + résumé carrousel générés :\n   → src/data/tracks/loader.ts\n   → src/data/marqueeSummary.ts (${Math.round(marqueeSrc.length / 1024)} Ko)`
  );
}

splitConcoursData();
splitElearningVideos();
buildTrackLoaderAndMarquee();
