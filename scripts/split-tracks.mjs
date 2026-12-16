#!/usr/bin/env node
/**
 * Génère un catalogue statique INDÉPENDANT par filière.
 *
 * Source unique : le catalogue historique `src/components/eddams/pcCoursesData.ts`.
 * Le script le charge (transpilation TypeScript en mémoire), répartit chaque
 * chapitre dans une ou plusieurs filières selon son `badge` / `niveau`, puis
 * écrit un fichier de données autonome par filière dans `src/data/tracks/`.
 *
 * Une fois générés, ces fichiers ne partagent PLUS rien : éditer une ressource
 * d'une filière (via le dashboard) ne touche pas les autres. Pour éditer le
 * catalogue « de base » d'une filière, on modifie son fichier puis on relance
 * le build (le contenu cloud reste prioritaire, voir coursesStore).
 *
 * Usage : node scripts/split-tracks.mjs
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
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
  { id: "TSI", slug: "tsi" },
  { id: "PC", slug: "pc" },
  { id: "PT", slug: "pt" },
];

const SUP_TRACKS = ["MP", "PC", "TSI"];
const SPE_TRACKS = ["MP", "PSI", "PC", "TSI", "PT"];

function normalize(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}

/**
 * Tokens de filière reconnus dans un badge (texte libre).
 * On cherche des tokens entiers pour ne pas confondre "MPSI" avec "MP".
 */
const TOKEN_TO_TRACK = [
  { token: "MPSI", track: "MP" },
  { token: "PCSI", track: "PC" },
  { token: "PTSI", track: "PT" },
  { token: "MP*", track: "MP" },
  { token: "MP", track: "MP" },
  { token: "PSI", track: "PSI" },
  { token: "TSI", track: "TSI" },
  { token: "PC", track: "PC" },
  { token: "PT", track: "PT" },
];

/** Le badge cite-t-il explicitement au moins une filière ? */
function hasExplicitTrack(badge) {
  const tokens = badge.split(/[^A-Z0-9*]+/).filter(Boolean);
  return tokens.some((token) => TOKEN_TO_TRACK.some((t) => t.token === token));
}

/** Badge éditorial (aucune filière citée) : "Approfondissement Concours", etc. */
function badgeIsEditorial(badge) {
  return !hasExplicitTrack(normalize(badge || ""));
}

/**
 * Déduit les filières d'un chapitre.
 * - Si le badge cite explicitement une ou plusieurs filières → uniquement celles-ci.
 *   ("Sup MPSI/PCSI/TSI" → MP, PC, TSI ; "Cœur Spé MP" → MP, MP*)
 * - Si le badge est éditorial ("Approfondissement Concours") → duplication vers
 *   toutes les filières de l'année d'étude du chapitre.
 */
function tracksForChapter(chapter, moduleNiveau) {
  const badge = normalize(chapter.badge || "");
  const niveau = chapter.niveau || moduleNiveau || "spe";
  const found = new Set();

  const tokens = badge.split(/[^A-Z0-9*]+/).filter(Boolean);
  for (const token of tokens) {
    const hit = TOKEN_TO_TRACK.find((t) => t.token === token);
    if (!hit) continue;
    found.add(hit.track);
  }

  // "Cœur Spé MP" est un chapitre central du programme : il concerne aussi le
  // tronc commun des filières PSI/PC/TSI. (MP et MP* = même filière.)
  if (/COEUR/.test(badge)) {
    found.add("MP");
    if (niveau === "spe") {
      found.add("PSI");
      found.add("PC");
      found.add("TSI");
    }
  }

  if (found.size === 0) {
    (niveau === "sup" ? SUP_TRACKS : SPE_TRACKS).forEach((t) => found.add(t));
  }

  return [...found];
}

function transpile(filePath, importRewrites = {}) {
  const source = readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      isolatedModules: false,
    },
    fileName: filePath,
  });

  let code = outputText;
  for (const [from, to] of Object.entries(importRewrites)) {
    code = code.split(`require("${from}")`).join(`require("${to}")`);
  }
  return code;
}

function loadCatalog() {
  const tmpDir = join(ROOT, ".tracks-tmp");
  rmSync(tmpDir, { recursive: true, force: true });
  mkdirSync(tmpDir, { recursive: true });

  const sepPath = join(tmpDir, "exercicesSeparesData.cjs");
  writeFileSync(
    sepPath,
    transpile(join(ROOT, "src/data/exercicesSeparesData.ts")),
    "utf8"
  );

  const catalogPath = join(tmpDir, "pcCoursesData.cjs");
  writeFileSync(
    catalogPath,
    transpile(join(ROOT, "src/components/eddams/pcCoursesData.ts"), {
      "@/data/exercicesSeparesData": "./exercicesSeparesData.cjs",
      "@/types/courses": "./empty.cjs",
    }),
    "utf8"
  );
  writeFileSync(join(tmpDir, "empty.cjs"), "module.exports = {};", "utf8");

  const mod = require(catalogPath);
  rmSync(tmpDir, { recursive: true, force: true });

  const modules = mod.PC_COURSES_DATA;
  if (!Array.isArray(modules)) throw new Error("PC_COURSES_DATA introuvable");
  return modules;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

/** Copie indépendante de `source` vers `target` : la MOINDRE modification d'une
 *  filière ne peut pas affecter une autre filière (aucune référence partagée). */
function mergeChapterInto(target, mod, chapter) {
  let targetModule = target.find((m) => m.id === mod.id);
  if (!targetModule) {
    targetModule = { ...clone(mod), chapitres: [] };
    target.push(targetModule);
  }

  const existing = targetModule.chapitres.find((c) => c.id === chapter.id);
  if (existing) {
    const seen = new Set([...(existing.tds || []).map((t) => t.id), ...(existing.cours || []).map((s) => s.id)]);
    existing.tds = [...(existing.tds || [])];
    for (const td of chapter.tds || []) {
      if (td.id && seen.has(td.id)) continue;
      existing.tds.push(clone(td));
    }
  } else {
    targetModule.chapitres.push(clone(chapter));
  }
}

function loadResumesMap() {
  const mapPath = join(ROOT, "src/data/chapterResumesMap.ts");
  const code = transpile(mapPath);
  const mod = { exports: {} };
  new Function("exports", "require", "module", code)(mod.exports, require, mod);
  const map = mod.exports.CHAPTER_RESUMES_BY_ID;
  if (!map || Object.keys(map).length === 0) {
    throw new Error("CHAPTER_RESUMES_BY_ID introuvable dans src/data/chapterResumesMap.ts");
  }
  return map;
}

function main() {
  const modules = loadCatalog();
  const resumesByChapter = loadResumesMap();

  /** @type {Record<string, any[]>} */
  const perTrack = Object.fromEntries(TRACKS.map((t) => [t.id, []]));

  let chapterCount = 0;
  for (const mod of modules) {
    for (const chapter of mod.chapitres || []) {
      chapterCount++;
      const tracks = tracksForChapter(chapter, mod.niveau);
      for (const trackId of tracks) {
        if (!perTrack[trackId]) continue;
        mergeChapterInto(perTrack[trackId], mod, chapter);
      }
    }
  }

  // MP et MP* sont la MÊME filière : un seul bundle « mp » couvre le programme
  // complet (MPSI, MP et MP*), il n'y a donc aucun catalogue étoilé à dupliquer.


  const outDir = join(ROOT, "src/data/tracks");
  mkdirSync(outDir, { recursive: true });

  const generated = [];
  for (const track of TRACKS) {
    const mods = perTrack[track.id].map((m) => ({
      ...m,
      // Tri par numéro source puis RENUMÉROTATION locale 1..N : une filière qui
      // ne reçoit pas tous les chapitres d'un module (badge restrictif) ne doit
      // jamais afficher de trous (« Chapitre 3 » sans chapitre 2).
      chapitres: (m.chapitres || [])
        .sort((a, b) => (a.num || 0) - (b.num || 0))
        .map((c, idx) => {
          const existingFiches = Array.isArray(c.fiches) ? [...c.fiches] : [];
          const existingUrls = new Set(existingFiches.map((f) => f.url));
          const mappedResumes = resumesByChapter[c.id] || [];
          for (const res of mappedResumes) {
            if (!existingUrls.has(res.url)) {
              existingFiches.push(clone(res));
              existingUrls.add(res.url);
            }
          }
          return { ...c, num: idx + 1, fiches: existingFiches };
        }),
    }));

    const file = join(outDir, `${track.slug}.ts`);
    const header = [
      "/* eslint-disable */",
      "// ─────────────────────────────────────────────────────────────────────────────",
      `// CATALOGUE INDÉPENDANT — FILIÈRE ${track.id}`,
      "// Fichier GÉNÉRÉ par scripts/split-tracks.mjs : ne pas éditer à la main.",
      "// Ce catalogue n'est partagé avec AUCUNE autre filière.",
      "// ─────────────────────────────────────────────────────────────────────────────",
      'import type { ModuleCoursBlock } from "@/types/courses";',
      "",
      `export const TRACK_ID = "${track.id}" as const;`,
      "",
      "export const TRACK_MODULES: ModuleCoursBlock[] = " +
        JSON.stringify(mods, null, 2) +
        ";",
      "",
    ].join("\n");

    writeFileSync(file, header, "utf8");
    generated.push({
      ...track,
      modules: mods.length,
      chapters: mods.reduce((n, m) => n + (m.chapitres || []).length, 0),
      sessions: mods.reduce(
        (n, m) =>
          n + (m.chapitres || []).reduce((k, c) => k + (c.cours || []).length, 0),
        0
      ),
      tds: mods.reduce(
        (n, m) =>
          n + (m.chapitres || []).reduce((k, c) => k + (c.tds || []).length, 0),
        0
      ),
    });
  }

  const index = [
    "/* eslint-disable */",
    "// Fichier GÉNÉRÉ par scripts/split-tracks.mjs : ne pas éditer à la main.",
    'import type { ModuleCoursBlock } from "@/types/courses";',
    'import type { TrackId } from "@/lib/tracks";',
    "",
    ...TRACKS.map((t) => `import { TRACK_MODULES as ${t.id.replace("*", "STAR")} } from "./${t.slug}";`),
    "",
    "export const STATIC_TRACK_MODULES: Record<TrackId, ModuleCoursBlock[]> = {",
    ...TRACKS.map((t) => `  ${JSON.stringify(t.id)}: ${t.id.replace("*", "STAR")},`),
    "};",
    "",
    "export function getStaticModules(track: TrackId): ModuleCoursBlock[] {",
    "  return STATIC_TRACK_MODULES[track] || [];",
    "}",
    "",
  ].join("\n");
  writeFileSync(join(outDir, "index.ts"), index, "utf8");

  console.log(`Catalogue source : ${modules.length} modules / ${chapterCount} chapitres`);
  for (const g of generated) {
    console.log(
      `  ${g.id.padEnd(5)} → src/data/tracks/${g.slug}.ts  (${g.modules} modules, ${g.chapters} chapitres, ${g.sessions} séances, ${g.tds} TD)`
    );
  }
}

main();
