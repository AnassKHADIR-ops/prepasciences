/* eslint-disable */
// Fichier GÉNÉRÉ par scripts/split-tracks.mjs : ne pas éditer à la main.
import type { ModuleCoursBlock } from "@/types/courses";
import type { TrackId } from "@/lib/tracks";

import { TRACK_MODULES as MP } from "./mp";
import { TRACK_MODULES as MPSTAR } from "./mp-star";
import { TRACK_MODULES as PSI } from "./psi";
import { TRACK_MODULES as TSI } from "./tsi";
import { TRACK_MODULES as PC } from "./pc";
import { TRACK_MODULES as PT } from "./pt";

export const STATIC_TRACK_MODULES: Record<TrackId, ModuleCoursBlock[]> = {
  "MP": MP,
  "MP*": MPSTAR,
  "PSI": PSI,
  "TSI": TSI,
  "PC": PC,
  "PT": PT,
};

export function getStaticModules(track: TrackId): ModuleCoursBlock[] {
  return STATIC_TRACK_MODULES[track] || [];
}
