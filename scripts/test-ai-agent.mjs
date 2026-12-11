/**
 * Test du moteur de recommandation de l'agent IA, filière par filière.
 * Vérifie que l'agent propose les BONS documents (TD, corrigés, fiches,
 * cours, livres, annales) et jamais le contenu d'une autre filière.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const repo = process.cwd();
const outDir = path.join(repo, "node_modules", ".ps-ai-agent-test");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const SOURCES = [
  "src/lib/server/aiAgent.ts",
  "src/lib/server/aiKnowledge.ts",
  "src/lib/server/contentSync.ts",
  "src/lib/server/supabaseAdmin.ts",
  "src/lib/server/authSecurity.ts",
  "src/lib/supabase.ts",
  "src/lib/coursesStore.ts",
  "src/lib/tracks.ts",
  "src/components/eddams/pcReferencesData.ts",
  "src/data/tracks/index.ts",
  "src/data/tracks/mp.ts",
  "src/data/tracks/psi.ts",
  "src/data/tracks/tsi.ts",
  "src/data/tracks/pc.ts",
  "src/data/tracks/pt.ts",
];

for (const rel of SOURCES) {
  const target = path.join(outDir, rel.replace(/^src\//, "").replace(/\.ts$/, ".mjs"));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  execSync(`npx esbuild "${rel}" --format=esm --platform=node --outfile="${target}"`, {
    cwd: repo,
    stdio: "pipe",
  });
}

function resolveModule(fromFile, spec) {
  const target = path.resolve(path.dirname(fromFile), spec);
  const candidates = [`${target}.mjs`, path.join(target, "index.mjs"), target];
  return candidates.find((c) => fs.existsSync(c));
}

function rewrite(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      rewrite(full);
      continue;
    }
    if (!entry.name.endsWith(".mjs")) continue;
    let code = fs.readFileSync(full, "utf8");

    // Alias "@/..." -> chemins relatifs transpilés
    code = code.replace(/(from\s+"|import\(")(@\/[^"]+)"/g, (m, prefix, spec) => {
      const resolved = resolveModule(full, path.join(outDir, spec.slice(2)));
      if (!resolved) return m;
      let rel = path.relative(path.dirname(full), resolved).replace(/\\/g, "/");
      if (!rel.startsWith(".")) rel = `./${rel}`;
      return `${prefix}${rel}"`;
    });

    // Imports relatifs sans extension -> ".mjs"
    code = code.replace(/(from\s+")(\.[^"]+)"/g, (m, prefix, spec) => {
      const resolved = resolveModule(full, spec);
      if (!resolved) return m;
      let rel = path.relative(path.dirname(full), resolved).replace(/\\/g, "/");
      if (!rel.startsWith(".")) rel = `./${rel}`;
      return `${prefix}${rel}"`;
    });

    code = code.replace(/from\s+"next\/(headers|server)"/g, 'from "next/$1.js"');
    fs.writeFileSync(full, code, "utf8");
  }
}
rewrite(outDir);

const { matchTrackDocuments } = await import(
  pathToFileURL(path.join(outDir, "lib", "server", "aiAgent.mjs")).href
);

const CASES = [
  { track: "MP", query: "Je bloque sur le TD d'électromagnétisme, où est le corrigé ?", expect: /TD|Corrigé/i, forbid: /Typographie/ },
  { track: "PSI", query: "Quelles fiches de résumé pour la thermodynamique ?", expect: /Fiche/i, forbid: /Probabilités/ },
  { track: "TSI", query: "Le TD de mécanique des fluides et son corrigé", expect: /TD|Corrigé|fluide/i, forbid: /Typographie/ },
  { track: "PC", query: "Où sont les annales des concours CNC ?", expect: /nnale|CNC/i, forbid: null },
  { track: "PT", query: "Quels livres de référence me conseilles-tu en chimie ?", expect: /Chimie|livre/i, forbid: null },
  { track: "MP", query: "Explique-moi le cours sur les séries de fonctions", expect: /série|fonction|Cours|chapitre/i, forbid: null },
  { track: "MP", query: "Tu peux m'ouvrir la page de la bibliothèque ?", expect: /ibliothèque/i, forbid: null },
];

let failures = 0;
const lines = [];

for (const c of CASES) {
  const result = await matchTrackDocuments(c.track, c.query, 4);
  const blob = result.resources.map((r) => `${r.badge} ${r.title} ${r.subtitle}`).join(" | ");
  const matches = c.expect.test(blob);
  const leaks = c.forbid ? c.forbid.test(blob) : false;
  const ok = result.resources.length > 0 && matches && !leaks;
  if (!ok) failures += 1;
  lines.push(`\n[${ok ? "OK" : "KO"}] ${c.track} — "${c.query}"`);
  for (const r of result.resources) {
    lines.push(`     • ${r.badge} | ${r.title} | open=${r.openDoc ? r.openDoc.kinds.join(",") : "-"} | href=${r.href}`);
  }
}

console.log(lines.join("\n"));
console.log(`\n${failures === 0 ? "✅ Tous les cas passent" : `❌ ${failures} cas en échec`}`);
fs.rmSync(outDir, { recursive: true, force: true });
process.exit(failures === 0 ? 0 : 1);
