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
 * Exporte une réponse ou une discussion entière en Fiche de Révision PDF A4
 * avec formules LaTeX vectorielles (KaTeX) et tableaux impeccables, sans bloquer les popups.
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
        ? "section-box section-prof"
        : sec.isUser
        ? "section-box section-user"
        : "section-box section-support";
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
  <title>${escapeHtml(options.title)} — Fiche PrépaSciences</title>
  ${katexStyles}
  <style>
    @page {
      size: A4 portrait;
      margin: 16mm 15mm 18mm 15mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      font-size: 11pt;
      line-height: 1.55;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .doc-header {
      border-bottom: 2.5px solid #162A4A;
      padding-bottom: 10px;
      margin-bottom: 18px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
    }
    .brand {
      font-weight: 800;
      font-size: 14pt;
      letter-spacing: -0.02em;
      color: #162A4A;
    }
    .brand span { color: #5B21B6; }
    .subtitle {
      font-size: 8.5pt;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-top: 2px;
    }
    .meta {
      text-align: right;
      font-size: 8.5pt;
      color: #475569;
    }
    .doc-title {
      font-size: 13.5pt;
      font-weight: 800;
      color: #162A4A;
      margin: 0 0 14px 0;
    }
    .section-box {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px 14px;
      margin-bottom: 12px;
      background: #ffffff;
      break-inside: avoid-page;
    }
    .section-user {
      background: #f8fafc;
      border-left: 4px solid #162A4A;
    }
    .section-prof {
      background: #fffdf7;
      border: 1.5px solid #C6A15B;
      border-left: 4px solid #C6A15B;
    }
    .section-support {
      background: #ffffff;
      border-left: 4px solid #5B21B6;
    }
    .section-author {
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #5B21B6;
      margin-bottom: 6px;
    }
    .section-user .section-author { color: #162A4A; }
    .section-prof .section-author { color: #8A691F; }
    .section-body p { margin: 0 0 8px 0; }
    .section-body ul, .section-body ol { margin: 4px 0 8px 0; padding-left: 20px; }
    .section-body li { margin-bottom: 4px; }
    .section-body table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
      font-size: 9.5pt;
      break-inside: avoid;
    }
    .section-body th {
      background: #162A4A !important;
      color: #ffffff !important;
      font-weight: 700;
      padding: 6px 8px;
      border: 1px solid #162A4A;
      text-align: left;
    }
    .section-body td {
      padding: 6px 8px;
      border: 1px solid #cbd5e1;
      vertical-align: top;
    }
    .section-body tr:nth-child(even) td {
      background: #f8f6fc !important;
    }
    .section-body .katex-display {
      margin: 8px 0 !important;
      overflow: visible !important;
    }
    .section-body pre {
      background: #0f172a !important;
      color: #f8fafc !important;
      padding: 8px 10px;
      border-radius: 6px;
      font-size: 8.5pt;
      white-space: pre-wrap;
    }
    .section-body blockquote {
      border-left: 3px solid #C6A15B;
      background: #f8f3e6;
      padding: 6px 10px;
      margin: 8px 0;
      border-radius: 0 6px 6px 0;
    }
    .doc-footer {
      margin-top: 18px;
      padding-top: 8px;
      border-top: 1px solid #e2e8f0;
      font-size: 8pt;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <header class="doc-header">
    <div>
      <div class="brand">PRÉPA<span>SCIENCES</span></div>
      <div class="subtitle">Fiche de Révision CPGE · ${escapeHtml(options.poleLabel || "Maths & Physique-Chimie")}</div>
    </div>
    <div class="meta">
      ${options.studentName ? `<div><strong>${escapeHtml(options.studentName)}</strong></div>` : ""}
      <div>${escapeHtml(dateStr)}</div>
    </div>
  </header>
  <h1 class="doc-title">${escapeHtml(options.title)}</h1>
  ${sectionsHtml}
  <footer class="doc-footer">
    <span>PrépaSciences CPGE — Pr. Anass Khadir &amp; Pr. Hassan Eddams</span>
    <span>www.prepasciences.com</span>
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
