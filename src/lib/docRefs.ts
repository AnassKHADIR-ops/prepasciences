/**
 * Références documentaires OP AQUES (utilisable côté client ET serveur).
 *
 * Le navigateur ne reçoit qu'un jeton (`doc_<hash>`), jamais l'identifiant
 * Google Drive. Le serveur retrouve le fichier à partir justement de cet
 * identifiant, puis le relaie via `/api/doc/<ref>` (jamais d'URL Drive exposée).
 *
 * Le hachage est volontairement non réversible et déterministe : un même
 * fichier garde la même référence d'une session à l'autre.
 */

const PREFIX = "doc_";

/** Empreinte courte et stable (FNV-1a + mélange), non réversible en pratique. */
export function hashDriveId(driveId: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  const seed = "prepasciences:document";
  for (let i = 0; i < seed.length; i += 1) {
    h1 = ((h1 ^ seed.charCodeAt(i)) * 0x01000193) >>> 0;
    h2 = ((h2 + seed.charCodeAt(i) * 31) * 16777619) >>> 0;
  }
  for (let i = 0; i < driveId.length; i += 1) {
    const c = driveId.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + c, 0x5bd1e995) >>> 0;
    h2 = (h2 ^ (h2 >>> 13)) >>> 0;
  }
  return (h1 >>> 0).toString(36).padStart(7, "0") + (h2 >>> 0).toString(36).padStart(7, "0");
}

/** Référence opaque d'un identifiant Drive. */
export function getDriveRef(driveId: string): string {
  if (!driveId) return "";
  return `${PREFIX}${hashDriveId(driveId)}`;
}
