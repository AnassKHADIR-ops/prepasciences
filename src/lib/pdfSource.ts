/**
 * Adresse lisible par notre lecteur pdf.js (et clé de suivi), ou null si le
 * document doit rester dans une iframe (lien externe, Google Docs…).
 */
export function pdfSource(url: string): { src: string; key: string } | null {
  const clean = url.trim().split("#")[0];
  const drive = clean.match(
    /^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/
  );
  if (drive) return { src: `/api/pdf/drive/${drive[1]}`, key: `drive:${drive[1]}` };
  if (/^\/(?!\/)[\w\-./]+\.pdf$/i.test(clean)) return { src: clean, key: clean };
  return null;
}
