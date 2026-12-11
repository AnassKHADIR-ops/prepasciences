/**
 * Utilitaires pour l'extraction et l'intégration Google Drive et YouTube
 * Adapté de l'architecture React éprouvée (Quiz-supabase/React-Aps)
 */

// Extrait l'ID de fichier Google Drive depuis divers formats d'URL
export function extractDriveFileId(urlOrId: string | null | undefined): string | null {
  if (!urlOrId) return null;
  const str = String(urlOrId).trim();

  // Motif 1: /d/{FILE_ID}
  const matchD = str.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (matchD) return matchD[1];

  // Motif 2: ?id={FILE_ID} ou &id={FILE_ID}
  const matchId = str.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (matchId) return matchId[1];

  // Motif 3: ID brut
  if (/^[a-zA-Z0-9_-]{20,}$/.test(str)) {
    return str;
  }

  return null;
}

// Génère les URLs d'images de couverture / vignettes directes depuis Google Drive
export function getDriveImageUrls(driveUrlOrId: string | null | undefined): string[] {
  if (!driveUrlOrId) return [];

  const fileId = extractDriveFileId(driveUrlOrId);
  if (!fileId) {
    return typeof driveUrlOrId === "string" && (driveUrlOrId.startsWith("http") || driveUrlOrId.startsWith("/"))
      ? [driveUrlOrId]
      : [];
  }

  return [
    `https://lh3.googleusercontent.com/d/${fileId}=w600`,
    `https://drive.google.com/thumbnail?id=${fileId}&sz=w600`,
    `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`,
    `https://drive.google.com/uc?export=view&id=${fileId}`,
    `https://drive.google.com/uc?id=${fileId}`,
  ];
}

// Extrait l'ID YouTube d'une URL, balise iframe ou chaîne
export function extractYouTubeId(urlOrId: string | null | undefined): string {
  if (!urlOrId) return "";
  const str = String(urlOrId).trim();

  // Déjà un ID à 11 caractères
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;

  // Iframe src
  const iframeMatch = str.match(/src=["']([^"']+)["']/i);
  const target = iframeMatch ? iframeMatch[1] : str;

  // Formats d'URL YouTube usuels
  const match = target.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([a-zA-Z0-9_-]{11})/i
  );
  return match ? match[1] : "";
}

// Génère la vignette YouTube officielle HD
export function getYoutubeThumbnail(url: string | null | undefined): string | null {
  const ytId = extractYouTubeId(url);
  if (ytId) return `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`;
  return null;
}

// Génère les URLs des vignettes YouTube ordonnées par qualité (avec repli automatique sur hqdefault)
export function getYoutubeThumbnailCandidates(url: string | null | undefined): string[] {
  const ytId = extractYouTubeId(url);
  if (!ytId) return [];
  return [
    `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`,
    `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
    `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`,
  ];
}

/**
 * Aperçu LECTURE SEULE : aucun téléchargement, aucune barre d'outils.
 * `rm=minimal` masque le bandeau Drive, la prévisualisation intégrée ne propose
 * ni « Télécharger » ni « Imprimer ».
 */
export function getEmbedUrl(url: string | null | undefined): string {
  if (!url) return "about:blank";
  const str = String(url).trim();

  // Si c'est une vidéo YouTube
  const ytId = extractYouTubeId(str);
  if (ytId) {
    return `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1&controls=1&playsinline=1`;
  }

  // Si c'est un PDF Google Drive → aperçu protégé (pas de téléchargement)
  const driveId = extractDriveFileId(str);
  if (driveId) {
    return `https://drive.google.com/file/d/${driveId}/preview?rm=minimal&embedded=true`;
  }

  // PDF hébergé ailleurs : le visualiseur natif du navigateur est ouvert sans
  // barre d'outils (`#toolbar=0`), donc sans bouton d'enregistrement.
  if (/\.pdf($|\?)/i.test(str)) {
    return `${str.split("#")[0]}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`;
  }

  return str;
}

/**
 * @deprecated Le téléchargement des ressources est DÉSACTIVÉ (contenu protégé).
 * Conservé uniquement pour compatibilité : renvoie le lien d'aperçu.
 */
export function getDownloadUrl(url: string | null | undefined): string {
  return getEmbedUrl(url);
}
