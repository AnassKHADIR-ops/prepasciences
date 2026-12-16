/* eslint-disable */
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
