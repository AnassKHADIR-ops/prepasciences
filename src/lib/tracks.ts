/**
 * Registre des filières (tracks) PrépaSciences.
 *
 * Chaque filière est un espace de contenu TOTALEMENT indépendant :
 *  - son propre catalogue statique (src/data/tracks/*.ts)
 *  - son propre cache local (localStorage préfixé par le slug)
 *  - ses propres lignes Supabase (colonne `track_id`, identifiants cloud préfixés)
 *  - sa propre méta de synchronisation (tombstones, ordre des vidéos)
 *
 * Aucune ressource n'est partagée entre deux filières : une modification
 * dans une filière ne peut pas affecter une autre filière.
 */

export type TrackId = "MP" | "MP*" | "PSI" | "TSI" | "PC" | "PT";

export type TrackPole = "maths" | "pc";

export interface TrackDef {
  id: TrackId;
  /** Slug technique : préfixe des identifiants cloud, clés de stockage, URLs. */
  slug: string;
  label: string;
  shortLabel: string;
  pole: TrackPole;
  /** Année d'étude principale (indicatif, purement éditorial). */
  annee: "sup" | "spe" | "both";
  position: number;
  active: boolean;
}

export const TRACKS: TrackDef[] = [
  {
    id: "MP",
    slug: "mp",
    label: "MP / MPSI",
    shortLabel: "MP",
    pole: "maths",
    annee: "both",
    position: 1,
    active: true,
  },
  {
    id: "MP*",
    slug: "mp-star",
    label: "MP*",
    shortLabel: "MP*",
    pole: "maths",
    annee: "spe",
    position: 2,
    active: true,
  },
  {
    id: "PSI",
    slug: "psi",
    label: "PSI",
    shortLabel: "PSI",
    pole: "pc",
    annee: "spe",
    position: 3,
    active: true,
  },
  {
    id: "TSI",
    slug: "tsi",
    label: "TSI",
    shortLabel: "TSI",
    pole: "pc",
    annee: "both",
    position: 4,
    active: true,
  },
  {
    id: "PC",
    slug: "pc",
    label: "PC / PCSI",
    shortLabel: "PC",
    pole: "pc",
    annee: "both",
    position: 5,
    active: true,
  },
  {
    id: "PT",
    slug: "pt",
    label: "PT / PTSI",
    shortLabel: "PT",
    pole: "pc",
    annee: "both",
    position: 6,
    active: true,
  },
];

export const DEFAULT_TRACK: TrackId = "MP";

export const TRACK_IDS: TrackId[] = TRACKS.map((t) => t.id);

const BY_ID = new Map<string, TrackDef>(TRACKS.map((t) => [t.id, t]));
const BY_SLUG = new Map<string, TrackDef>(TRACKS.map((t) => [t.slug, t]));

export function isTrackId(value: unknown): value is TrackId {
  return typeof value === "string" && BY_ID.has(value);
}

export function getTrack(id: TrackId): TrackDef {
  return BY_ID.get(id) || BY_ID.get(DEFAULT_TRACK)!;
}

export function trackSlug(id: TrackId): string {
  return getTrack(id).slug;
}

export function trackLabel(id: TrackId): string {
  return getTrack(id).label;
}

/** Accepte "PSI", "psi", "mp-star", "MP*", "mp". */
export function normalizeTrack(value: string | null | undefined): TrackId | null {
  if (!value) return null;
  const raw = value.trim();
  if (!raw) return null;

  const bySlug = BY_SLUG.get(raw.toLowerCase());
  if (bySlug) return bySlug.id;

  const upper = raw.toUpperCase().replace(/\s+/g, "");
  const direct = BY_ID.get(upper);
  if (direct) return direct.id;

  if (upper === "MPSI") return "MP";
  if (upper === "MP2" || upper === "MPSTAR") return "MP*";
  if (upper === "PCSI") return "PC";
  if (upper === "PTSI") return "PT";

  return null;
}

export function trackFromSlug(slug: string | null | undefined): TrackId | null {
  if (!slug) return null;
  return BY_SLUG.get(slug.toLowerCase())?.id ?? null;
}

export function activeTracks(): TrackDef[] {
  return TRACKS.filter((t) => t.active).sort((a, b) => a.position - b.position);
}
