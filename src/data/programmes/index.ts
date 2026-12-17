import type { TrackId } from "@/lib/tracks";
import type { ChapterProgrammeOfficiel, TrackProgrammeMap } from "./types";

export type {
  ChapterProgrammeOfficiel,
  ProgrammeNotionItem,
  ProgrammeSectionBlock,
  ProgrammeStatus,
  TrackProgrammeMap,
} from "./types";

const cache = new Map<TrackId, TrackProgrammeMap>();
const inflight = new Map<TrackId, Promise<TrackProgrammeMap>>();

async function importTrackProgramme(track: TrackId): Promise<TrackProgrammeMap> {
  switch (track) {
    case "MP":
      return (await import("./mp")).MP_PROGRAMMES;
    case "PSI":
      return (await import("./psi")).PSI_PROGRAMMES;
    case "TSI":
      return (await import("./tsi")).TSI_PROGRAMMES;
    case "PC":
      return (await import("./pc")).PC_PROGRAMMES;
    case "PT":
      return (await import("./pt")).PT_PROGRAMMES;
    default:
      return (await import("./mp")).MP_PROGRAMMES;
  }
}

/** Charge dynamiquement le référentiel du programme officiel de la seule filière active. */
export async function loadTrackProgrammes(track: TrackId): Promise<TrackProgrammeMap> {
  const existing = cache.get(track);
  if (existing) return existing;

  const pending = inflight.get(track);
  if (pending) return pending;

  const promise = importTrackProgramme(track)
    .then((map) => {
      cache.set(track, map);
      inflight.delete(track);
      return map;
    })
    .catch((err) => {
      inflight.delete(track);
      throw err;
    });

  inflight.set(track, promise);
  return promise;
}

export function getLoadedTrackProgrammes(track: TrackId): TrackProgrammeMap | null {
  return cache.get(track) ?? null;
}

export function getChapterProgramme(
  track: TrackId,
  chapterId: string
): ChapterProgrammeOfficiel | null {
  const map = cache.get(track);
  if (!map) return null;
  return map[chapterId] ?? null;
}
