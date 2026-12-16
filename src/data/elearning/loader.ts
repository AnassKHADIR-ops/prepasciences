/* eslint-disable */
// Fichier GÉNÉRÉ par scripts/split-heavy-data.mjs — chargement dynamique des mini-fichiers vidéos.
import type { ElearningVideoItem } from "@/data/elearningPhysiqueData";

export const ELEARNING_MODULE_KEYS = ["chimie","concours","elec","em","fluides","meca","methodes","ondes","optique","quantique","thermo"] as const;
export type ElearningModuleKey = (typeof ELEARNING_MODULE_KEYS)[number];

const moduleCache = new Map<string, ElearningVideoItem[]>();
let allCache: ElearningVideoItem[] | null = null;
let allInflight: Promise<ElearningVideoItem[]> | null = null;

async function importModuleChunk(key: string): Promise<ElearningVideoItem[]> {
  switch (key) {
    case "chimie":
      return (await import("./chimie.json")).default as ElearningVideoItem[];
    case "concours":
      return (await import("./concours.json")).default as ElearningVideoItem[];
    case "elec":
      return (await import("./elec.json")).default as ElearningVideoItem[];
    case "em":
      return (await import("./em.json")).default as ElearningVideoItem[];
    case "fluides":
      return (await import("./fluides.json")).default as ElearningVideoItem[];
    case "meca":
      return (await import("./meca.json")).default as ElearningVideoItem[];
    case "methodes":
      return (await import("./methodes.json")).default as ElearningVideoItem[];
    case "ondes":
      return (await import("./ondes.json")).default as ElearningVideoItem[];
    case "optique":
      return (await import("./optique.json")).default as ElearningVideoItem[];
    case "quantique":
      return (await import("./quantique.json")).default as ElearningVideoItem[];
    case "thermo":
      return (await import("./thermo.json")).default as ElearningVideoItem[];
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
