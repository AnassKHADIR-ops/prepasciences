/* eslint-disable */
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
