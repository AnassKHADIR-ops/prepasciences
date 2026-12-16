/**
 * Test d'isolation des filières (CPGE) — sans navigateur ni Supabase.
 *
 * Objectif : prouver qu'une écriture faite dans une filière NE modifie JAMAIS
 * les autres filières, même lorsque les identifiants (modules, chapitres,
 * séances, TD, fiches) sont identiques d'une filière à l'autre.
 *
 * Usage : node scripts/test-tracks-isolation.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmpDir = fs.mkdtempSync(path.join(root, "node_modules", ".ps-tracks-"));

// ── Compilation TypeScript à la volée (les sources sont en TS) ──────────────
function compileToTmp(relPath) {
  const abs = path.join(root, relPath);
  const source = fs.readFileSync(abs, "utf8");
  const out = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: abs,
  }).outputText;

  // Réécriture des imports "@/..." et relatifs vers les fichiers compilés
  const mapRel = (spec) => {
    let target = spec;
    if (target.startsWith("@/")) target = path.join(root, "src", target.slice(2));
    else target = path.resolve(path.dirname(abs), target);
    for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
      if (fs.existsSync(target + ext) && fs.statSync(target + ext).isFile()) {
        return toModule(target + ext);
      }
    }
    return spec;
  };

  const rewritten = out
    .replace(/from\s+"([^"]+)"/g, (_m, spec) => `from "${mapRel(spec)}"`)
    .replace(/import\(\s*"([^"]+)"\s*\)/g, (_m, spec) => `import("${mapRel(spec)}")`);
  const dest = path.join(tmpDir, `${path.basename(relPath).replace(/\.tsx?$/, "")}-${hash(relPath)}.mjs`);
  fs.writeFileSync(dest, rewritten, "utf8");
  return pathToFileURL(dest).href;
}

const cache = new Map();
function hash(value) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function toModule(absPath) {
  const rel = path.relative(root, absPath).replace(/\\/g, "/");
  if (cache.has(rel)) return cache.get(rel);
  const url = compileToTmp(rel);
  cache.set(rel, url);
  return url;
}

// ── Environnement navigateur minimal (localStorage en mémoire) ──────────────
const store = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => void store.set(k, String(v)),
  removeItem: (k) => void store.delete(k),
  clear: () => store.clear(),
  key: (i) => [...store.keys()][i] ?? null,
  get length() {
    return store.size;
  },
};
globalThis.document = { addEventListener() {}, removeEventListener() {} };

const storeMod = await import(toModule(path.join(root, "src/lib/coursesStore.ts")));
const tracksMod = await import(toModule(path.join(root, "src/lib/tracks.ts")));

const {
  getCoursesDB,
  ensureTrackCatalogLoaded,
  addSessionToChapter,
  deleteSessionFromChapter,
  deleteFicheFromChapter,
  deleteChapter,
  addChapterToModule,
} = storeMod;
const { TRACKS } = tracksMod;

// ── Utilitaires ────────────────────────────────────────────────────────────
let failures = 0;
const check = (label, ok, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "  ✓" : "  ✗"} ${label}${detail ? ` — ${detail}` : ""}`);
};

const countSessions = (data) =>
  data.reduce((n, m) => n + m.chapitres.reduce((k, c) => k + (c.cours?.length || 0), 0), 0);
const snapshotFiles = () => [...store.keys()].sort();

const TRACK_IDS = TRACKS.map((t) => t.id);
console.log(`\n▶ Filières testées : ${TRACK_IDS.join(", ")}\n`);

// 1. Aucun état partagé au démarrage (chaque filière charge son propre mini-catalogue)
console.log("1. Catalogues statiques indépendants");
for (const track of TRACK_IDS) {
  await ensureTrackCatalogLoaded(track);
  const data = getCoursesDB(track);
  check(`${track} : catalogue non vide`, data.length > 0, `${data.length} modules`);
}
const keys = snapshotFiles();
check(
  "une clé localStorage par filière (aucune clé commune de contenu)",
  TRACK_IDS.every((t) => keys.some((k) => k.endsWith(`:${tracksMod.trackSlug(t)}`))),
  `${keys.length} clés créées`
);

// 2. Écriture dans MP ne touche pas les autres filières
console.log("\n2. Isolation d'une écriture (ajout de séance)");
const before = Object.fromEntries(TRACK_IDS.map((t) => [t, countSessions(getCoursesDB(t))]));

const targetModule = getCoursesDB("MP")[0];
const targetChapter = targetModule.chapitres[0];
const sessId = `test-iso-${Date.now()}`;
addSessionToChapter("MP", targetModule.id, targetChapter.id, {
  titre: "Séance de test isolation",
  videoUrl: "https://example.com/v.mp4",
});

check(
  "MP contient la nouvelle séance",
  countSessions(getCoursesDB("MP")) === before.MP + 1,
  `${before.MP} → ${countSessions(getCoursesDB("MP"))}`
);
for (const other of TRACK_IDS.filter((t) => t !== "MP")) {
  check(
    `${other} inchangée`,
    countSessions(getCoursesDB(other)) === before[other],
    `${before[other]} → ${countSessions(getCoursesDB(other))}`
  );
}

// 3. Mêmes identifiants de chapitre dans deux filières : écritures disjointes
console.log("\n3. Identifiants identiques, contenus distincts");
const shared = TRACK_IDS.filter((t) =>
  getCoursesDB(t).some((m) => m.chapitres.some((c) => c.id === targetChapter.id))
);
check("un même chapitre existe dans plusieurs filières", shared.length > 1, shared.join(", "));

const otherTrack = shared.find((t) => t !== "MP");
if (otherTrack) {
  const otherBefore = countSessions(getCoursesDB(otherTrack));  const hiddenOf = (track, chapterId) =>
    getCoursesDB(track)
      .flatMap((m) => m.chapitres)
      .find((c) => c.id === chapterId)?.hiddenVideoIds || [];

  const otherHiddenBefore = hiddenOf(otherTrack, targetChapter.id).length;
  const mpHiddenCount = hiddenOf("MP", targetChapter.id).length;
  deleteSessionFromChapter("MP", targetModule.id, targetChapter.id, sessId);
  check(
    `${otherTrack} (même id de chapitre) conserve ses séances`,
    countSessions(getCoursesDB(otherTrack)) === otherBefore,
    `${otherBefore} → ${countSessions(getCoursesDB(otherTrack))}`
  );
  check(
    `${otherTrack} ne reçoit AUCUNE pierre tombale de MP`,
    hiddenOf(otherTrack, targetChapter.id).length === otherHiddenBefore
  );
  // La suppression MP est enregistrée comme pierre tombale LOCALE à MP
  check(
    "MP enregistre la suppression dans sa propre filière",
    hiddenOf("MP", targetChapter.id).includes(sessId),
    `${mpHiddenCount} → ${hiddenOf("MP", targetChapter.id).length} tombstones`
  );
}

// 4. Création de chapitre : visible uniquement dans la filière ciblée
console.log("\n4. Isolation d'un nouveau chapitre");
const chaptersOf = (track) => getCoursesDB(track).reduce((n, m) => n + m.chapitres.length, 0);
const chBefore = Object.fromEntries(TRACK_IDS.map((t) => [t, chaptersOf(t)]));
addChapterToModule("TSI", getCoursesDB("TSI")[0].id, {
  id: `test-chap-${Date.now()}`,
  titre: "Chapitre de test isolation",
  description: "Test",
});
check("TSI gagne 1 chapitre", chaptersOf("TSI") === chBefore.TSI + 1);
for (const other of TRACK_IDS.filter((t) => t !== "TSI")) {
  check(`${other} inchangée`, chaptersOf(other) === chBefore[other]);
}

// 5. Aucune fuite de données entre filières
console.log("\n5. Recherche de fuite de données");
for (const track of TRACK_IDS) {
  const raw = JSON.stringify(getCoursesDB(track));
  check(`${track} ne contient aucun marqueur d'une autre filière`, !raw.includes("test-iso-") || track === "MP");
}

// 6. Suppression d'un polycopié PDF statique, d'une fiche résumé et d'un chapitre (non-résurrection + isolation)
console.log("\n6. Suppression polycopié PDF / résumé / chapitre : persistante et strictement isolée");
const mpMod0 = getCoursesDB("MP")[0];
const mpChap0 = mpMod0.chapitres[0];
const staticPdfSession = (mpChap0.cours || []).find((s) => !s.video && s.support && s.id);
if (staticPdfSession) {
  const pcHadBefore = getCoursesDB("PC")
    .flatMap((m) => m.chapitres)
    .find((c) => c.id === mpChap0.id)
    ?.cours?.some((s) => s.id === staticPdfSession.id);
  deleteSessionFromChapter("MP", mpMod0.id, mpChap0.id, staticPdfSession.id);
  const mpStillHas = getCoursesDB("MP")
    .flatMap((m) => m.chapitres)
    .find((c) => c.id === mpChap0.id)
    ?.cours?.some((s) => s.id === staticPdfSession.id);
  const pcStillHas = getCoursesDB("PC")
    .flatMap((m) => m.chapitres)
    .find((c) => c.id === mpChap0.id)
    ?.cours?.some((s) => s.id === staticPdfSession.id);
  check("Polycopié statique supprimé dans MP (jamais ressuscité par getCoursesDB)", !mpStillHas);
  check("Même polycopié conservé intact dans PC", Boolean(pcHadBefore) === Boolean(pcStillHas));
}

const staticFiche = (mpChap0.fiches || [])[0];
if (staticFiche) {
  deleteFicheFromChapter("MP", mpMod0.id, mpChap0.id, staticFiche.id || staticFiche.titre);
  const mpStillHasFiche = getCoursesDB("MP")
    .flatMap((m) => m.chapitres)
    .find((c) => c.id === mpChap0.id)
    ?.fiches?.some((f) => f.id === staticFiche.id);
  const pcStillHasFiche = getCoursesDB("PC")
    .flatMap((m) => m.chapitres)
    .find((c) => c.id === mpChap0.id)
    ?.fiches?.some((f) => f.id === staticFiche.id);
  check("Fiche résumé découpée supprimée dans MP (jamais ressuscitée)", !mpStillHasFiche);
  check("Même fiche résumé conservée intacte dans PC", Boolean(pcStillHasFiche));
}

const psiMod0 = getCoursesDB("PSI")[0];
const psiChap0 = psiMod0.chapitres[0];
const mpHadPsiChap = getCoursesDB("MP").flatMap((m) => m.chapitres).some((c) => c.id === psiChap0.id);
deleteChapter("PSI", psiMod0.id, psiChap0.id);
const psiStillHasChap = getCoursesDB("PSI").flatMap((m) => m.chapitres).some((c) => c.id === psiChap0.id);
const mpStillHasPsiChap = getCoursesDB("MP").flatMap((m) => m.chapitres).some((c) => c.id === psiChap0.id);
check("Chapitre statique supprimé dans PSI (jamais ressuscité)", !psiStillHasChap);
check("Même chapitre conservé intact dans MP", mpHadPsiChap === mpStillHasPsiChap);

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(
  failures === 0
    ? `\n✅ Isolation validée : ${TRACK_IDS.length} filières strictement indépendantes.\n`
    : `\n❌ ${failures} vérification(s) en échec.\n`
);
process.exit(failures === 0 ? 0 : 1);
