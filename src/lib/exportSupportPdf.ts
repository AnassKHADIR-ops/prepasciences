"use client";

export interface ExportPdfOptions {
  title: string;
  studentName?: string;
  poleLabel?: string;
  /** HTML déjà rendu (KaTeX + tableaux + mise en page) issu du DOM */
  sections: Array<{
    author: string;
    isProfessor?: boolean;
    isUser?: boolean;
    html: string;
  }>;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function collectKatexStyles(): string {
  const parts: string[] = [];
  if (typeof document === "undefined") return "";

  // 1. Copier les feuilles de style externes ou Next.js contenant KaTeX
  document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
    const href = (link as HTMLLinkElement).href;
    if (href) {
      parts.push(`<link rel="stylesheet" href="${escapeHtml(href)}" />`);
    }
  });

  // 2. Copier les balises <style> inline contenant les règles .katex
  document.querySelectorAll("style").forEach((styleEl) => {
    const txt = styleEl.textContent || "";
    if (txt.includes(".katex") || txt.includes("KaTeX")) {
      parts.push(`<style>${txt}</style>`);
    }
  });

  return parts.join("\n");
}

/**
 * Exporte une réponse ou une discussion entière en PDF A4 « style journal » :
 * manchette typographique, texte en DEUX COLONNES serrées (Georgia 9 pt),
 * filets fins, aucun fond coloré ni grand titre consommateur d'encre.
 * Résultat : nettement moins de pages et une impression bon marché, avec
 * les formules LaTeX vectorielles (KaTeX) et les tableaux intacts.
 * Le dialogue d'impression du navigateur permet d'« Enregistrer au format PDF ».
 */
export function exportSupportToPdf(options: ExportPdfOptions): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!options.sections || options.sections.length === 0) return;

  const dateStr = new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const katexStyles = collectKatexStyles();

  const sectionsHtml = options.sections
    .map((sec) => {
      const boxClass = sec.isProfessor
        ? "section section-prof"
        : sec.isUser
        ? "section section-user"
        : "section section-support";
      return `
        <section class="${boxClass}">
          <div class="section-author">${escapeHtml(sec.author)}</div>
          <div class="section-body">${sec.html}</div>
        </section>
      `;
    })
    .join("\n");

  const fullDoc = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(options.title)} — PDF journal PrépaSciences</title>
  ${katexStyles}
  <style>
    /* ── Page : marges serrées « journal », pagination dans la marge ── */
    @page {
      size: A4 portrait;
      margin: 11mm 12mm 13mm 12mm;
      @bottom-left {
        content: "PrépaSciences · Édition compacte";
        font-family: Georgia, "Times New Roman", serif;
        font-size: 7pt;
        color: #555;
      }
      @bottom-right {
        content: "Page " counter(page) " / " counter(pages);
        font-family: Georgia, "Times New Roman", serif;
        font-size: 7pt;
        color: #555;
      }
    }
    * { box-sizing: border-box; }

    /* ── Corps : serif compact, justification et césures comme un journal ── */
    body {
      margin: 0;
      padding: 0;
      font-family: Georgia, "Times New Roman", Times, serif;
      color: #111111;
      background: #ffffff;
      font-size: 9pt;
      line-height: 1.42;
    }

    /* ── Manchette ── */
    .masthead { text-align: center; margin-bottom: 10pt; }
    .masthead-rule-top {
      border-top: 2.5pt solid #111111;
      border-bottom: 0.5pt solid #111111;
      height: 2.2pt;
      margin-bottom: 7pt;
    }
    .brand {
      font-family: Georgia, "Times New Roman", serif;
      font-weight: 700;
      font-size: 21pt;
      letter-spacing: 0.14em;
      color: #111111;
    }
    .brand span { font-weight: 400; }
    .masthead-meta {
      display: flex;
      justify-content: space-between;
      gap: 10pt;
      border-top: 0.75pt solid #111111;
      border-bottom: 2.5pt solid #111111;
      padding: 2.5pt 0;
      margin-top: 6pt;
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #222222;
    }

    /* ── Titre de l'article ── */
    .doc-title {
      font-size: 15pt;
      line-height: 1.18;
      font-weight: 700;
      text-align: center;
      margin: 2pt 14pt 9pt 14pt;
      break-after: avoid;
    }

    /* ── Deux colonnes façon journal ── */
    .columns {
      column-count: 2;
      column-gap: 17pt;
      column-rule: 0.5pt solid #a8a8a8;
      text-align: justify;
      hyphens: auto;
    }

    /* ── Sections : filet + chapeau en capitales, aucun fond (économie d'encre) ── */
    .section { margin: 0 0 10pt 0; }
    .section-author {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #111111;
      border-bottom: 0.75pt solid #111111;
      padding-bottom: 2pt;
      margin-bottom: 5pt;
      break-after: avoid;
    }
    .section-user .section-author { border-bottom-style: dotted; }
    .section-prof .section-author {
      border-top: 2.5pt solid #111111;
      padding-top: 3pt;
    }
    .section-user .section-body { font-style: italic; }

    .section-body p { margin: 0 0 5pt 0; }
    .section-body ul, .section-body ol { margin: 0 0 5pt 0; padding-left: 14pt; }
    .section-body li { margin-bottom: 2pt; }
    .section-body h2 {
      font-size: 10.5pt;
      line-height: 1.25;
      margin: 7pt 0 3pt 0;
      break-after: avoid;
    }
    .section-body h3 {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin: 6pt 0 3pt 0;
      break-after: avoid;
    }
    .section-body h4 { font-size: 9pt; font-style: italic; margin: 5pt 0 2pt 0; }
    .section-body hr { border: none; border-top: 0.5pt solid #111111; margin: 7pt 0; }
    .section-body img { max-width: 100%; }
    .section-body a { color: #111111; text-decoration: underline dotted; }
    .section-body code {
      font-family: "Courier New", monospace;
      font-size: 8pt;
      border: 0.5pt solid #999999;
      padding: 0 2pt;
    }

    /* ── Tableaux : en-tête à double filet, zéro fond ── */
    .section-body table {
      width: 100%;
      border-collapse: collapse;
      margin: 5pt 0;
      font-size: 8pt;
      line-height: 1.3;
      break-inside: avoid;
    }
    .section-body th {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      text-align: left;
      border-bottom: 1.75pt double #111111;
      padding: 2pt 3pt;
    }
    .section-body td {
      padding: 2pt 3pt;
      border-bottom: 0.5pt solid #bdbdbd;
      vertical-align: top;
    }

    /* ── Maths & blocs ── */
    .section-body .katex { font-size: 0.96em; }
    .section-body .katex-display { margin: 5pt 0 !important; overflow: visible !important; }
    .section-body pre {
      border: 0.5pt solid #111111;
      background: #ffffff;
      color: #111111;
      padding: 5pt 6pt;
      font-size: 7.5pt;
      line-height: 1.35;
      white-space: pre-wrap;
      break-inside: avoid;
    }
    .section-body blockquote {
      border-left: 2pt solid #111111;
      margin: 5pt 0;
      padding: 1pt 0 1pt 8pt;
      font-style: italic;
    }

    /* ── Pied : filet double, en capitales fines ── */
    .doc-footer {
      margin-top: 12pt;
      border-top: 2.5pt solid #111111;
      padding-top: 4pt;
      display: flex;
      justify-content: space-between;
      gap: 10pt;
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #333333;
    }
  </style>
</head>
<body>
  <header class="masthead">
    <div class="masthead-rule-top"></div>
    <div class="brand">PRÉPA<span>SCIENCES</span></div>
    <div class="masthead-meta">
      <span>${escapeHtml(dateStr)}</span>
      <span>${escapeHtml(options.poleLabel || "Maths & Physique-Chimie CPGE")} · Édition compacte</span>
      <span>${options.studentName ? escapeHtml(options.studentName) : "www.prepasciences.com"}</span>
    </div>
  </header>
  <h1 class="doc-title">${escapeHtml(options.title)}</h1>
  <main class="columns">
    ${sectionsHtml}
  </main>
  <footer class="doc-footer">
    <span>PrépaSciences CPGE — Pr. Anass Khadir &amp; Pr. Hassan Eddams</span>
    <span>Impression économique · www.prepasciences.com</span>
  </footer>
</body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!iframeDoc || !iframe.contentWindow) {
    iframe.remove();
    return;
  }

  iframeDoc.open();
  iframeDoc.write(fullDoc);
  iframeDoc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // Ignore print cancel errors
    } finally {
      window.setTimeout(() => {
        iframe.remove();
      }, 1500);
    }
  };

  // Laisser le temps aux feuilles KaTeX de se charger dans l'iframe avant d'imprimer
  window.setTimeout(triggerPrint, 380);
}
