"use client";

import React, { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

interface MathMarkdownProps {
  content: string;
  className?: string;
}

function renderKatex(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return tex;
  }
}

/**
 * Découpe une ligne de tableau Markdown GFM en cellules tout en ignorant les `|`
 * situés à l'intérieur des formules LaTeX (`$|x|$`, `$\|u\|$`) ou du code inline.
 */
function splitMarkdownTableRow(rawLine: string): string[] {
  let line = rawLine.trim();
  if (line.startsWith("|")) line = line.slice(1);
  if (line.endsWith("|") && !line.endsWith("\\|")) line = line.slice(0, -1);

  const cells: string[] = [];
  let current = "";
  let inMath = false;
  let inCode = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const prev = i > 0 ? line[i - 1] : "";

    if (ch === "\\" && i + 1 < line.length && line[i + 1] === "|") {
      current += "|";
      i++;
      continue;
    }

    if (ch === "`" && prev !== "\\") {
      inCode = !inCode;
      current += ch;
      continue;
    }

    if (ch === "$" && !inCode && prev !== "\\") {
      inMath = !inMath;
      current += ch;
      continue;
    }

    if (ch === "|" && !inMath && !inCode) {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += ch;
  }

  cells.push(current.trim());
  return cells;
}

function parseTableSeparator(
  rawLine: string
): Array<"left" | "center" | "right"> | null {
  const trimmed = rawLine.trim();
  if (!trimmed.includes("-") || !trimmed.includes("|")) return null;
  const cells = splitMarkdownTableRow(trimmed);
  if (cells.length < 1) return null;

  const alignments: Array<"left" | "center" | "right"> = [];
  for (const cell of cells) {
    const c = cell.replace(/\s+/g, "");
    if (!/^:?-{2,}:?$/.test(c)) return null;
    if (c.startsWith(":") && c.endsWith(":")) alignments.push("center");
    else if (c.endsWith(":")) alignments.push("right");
    else alignments.push("left");
  }
  return alignments;
}

/**
 * Rend le texte inline (formules $...$ et \(...\), **gras**, *italique*, `code`, [lien](url))
 * sans jamais injecter de HTML arbitraire (seul KaTeX avec trust: false génère du HTML mathématique).
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /(\$(?!\$)(?:\\.|[^$\n])+?\$|\\\((?:\\.|[^)\n])+?\\\)|`[^`\n]+`|\[[^\]]+\]\((?:https?:\/\/|\/)[^)\s]+\)|\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith("$") && token.endsWith("$")) {
      const tex = token.slice(1, -1);
      nodes.push(
        <span
          key={key}
          className="inline align-baseline mx-0.5"
          dangerouslySetInnerHTML={{ __html: renderKatex(tex, false) }}
        />
      );
    } else if (token.startsWith("\\(") && token.endsWith("\\)")) {
      const tex = token.slice(2, -2);
      nodes.push(
        <span
          key={key}
          className="inline align-baseline mx-0.5"
          dangerouslySetInnerHTML={{ __html: renderKatex(tex, false) }}
        />
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 text-[#4C1D95] dark:text-purple-200 font-mono text-[0.85em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isExt = href.startsWith("http");
        nodes.push(
          <a
            key={key}
            href={href}
            target={isExt ? "_blank" : undefined}
            rel={isExt ? "noopener noreferrer" : undefined}
            className="text-[#5B21B6] dark:text-purple-300 underline underline-offset-2 font-semibold hover:text-[#162A4A] dark:hover:text-white transition-colors"
          >
            {label}
          </a>
        );
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-bold text-slate-900 dark:text-white">
          {renderInline(token.slice(2, -2), `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), `${key}-i`)}
        </em>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

type BlockNode =
  | { type: "math"; tex: string }
  | { type: "code"; lang: string; code: string }
  | {
      type: "table";
      headers: string[];
      alignments: Array<"left" | "center" | "right">;
      rows: string[][];
    }
  | { type: "heading"; level: number; text: string }
  | { type: "quote"; lines: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "hr" }
  | { type: "p"; lines: string[] };

function isTableStart(lines: string[], idx: number): boolean {
  if (idx + 1 >= lines.length) return false;
  const headerLine = lines[idx].trim();
  if (!headerLine.includes("|")) return false;
  const sep = parseTableSeparator(lines[idx + 1]);
  if (!sep) return false;
  const headers = splitMarkdownTableRow(headerLine);
  return headers.length >= 2;
}

function parseMarkdownBlocks(raw: string): BlockNode[] {
  const blocks: BlockNode[] = [];
  const normalized = raw.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Bloc code ```
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: "code", lang, code: codeLines.join("\n") });
      continue;
    }

    // Bloc math display $$...$$
    if (trimmed.startsWith("$$")) {
      if (trimmed.length > 4 && trimmed.endsWith("$$")) {
        blocks.push({ type: "math", tex: trimmed.slice(2, -2) });
        i++;
        continue;
      }
      const mathLines: string[] = [];
      const firstRest = trimmed.slice(2).trim();
      if (firstRest) mathLines.push(firstRest);
      i++;
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (cur.endsWith("$$")) {
          const before = cur.slice(0, -2).trim();
          if (before) mathLines.push(before);
          i++;
          break;
        }
        mathLines.push(lines[i]);
        i++;
      }
      blocks.push({ type: "math", tex: mathLines.join("\n") });
      continue;
    }

    // Bloc math display \[...\]
    if (trimmed.startsWith("\\[")) {
      if (trimmed.endsWith("\\]") && trimmed.length > 4) {
        blocks.push({ type: "math", tex: trimmed.slice(2, -2) });
        i++;
        continue;
      }
      const mathLines: string[] = [];
      const firstRest = trimmed.slice(2).trim();
      if (firstRest) mathLines.push(firstRest);
      i++;
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (cur.endsWith("\\]")) {
          const before = cur.slice(0, -2).trim();
          if (before) mathLines.push(before);
          i++;
          break;
        }
        mathLines.push(lines[i]);
        i++;
      }
      blocks.push({ type: "math", tex: mathLines.join("\n") });
      continue;
    }

    // Tableau Markdown GFM (| Col 1 | Col 2 | \n |---|---|)
    if (isTableStart(lines, i)) {
      const headers = splitMarkdownTableRow(lines[i]);
      const alignments = parseTableSeparator(lines[i + 1]) || headers.map(() => "left" as const);
      const colCount = headers.length;
      const rows: string[][] = [];
      i += 2;

      while (i < lines.length) {
        const rowLine = lines[i].trim();
        if (
          !rowLine ||
          !rowLine.includes("|") ||
          rowLine.startsWith("#") ||
          rowLine.startsWith("```") ||
          rowLine.startsWith("$$")
        ) {
          break;
        }
        const rawCells = splitMarkdownTableRow(rowLine);
        const normalizedRow = Array.from({ length: colCount }, (_, cIdx) => rawCells[cIdx] ?? "");
        rows.push(normalizedRow);
        i++;
      }

      blocks.push({
        type: "table",
        headers,
        alignments: Array.from({ length: colCount }, (_, cIdx) => alignments[cIdx] || "left"),
        rows,
      });
      continue;
    }

    // Séparateur horizontal
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Titres # / ## / ###
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
      i++;
      continue;
    }

    // Citation >
    if (trimmed.startsWith(">")) {
      const qLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", lines: qLines });
      continue;
    }

    // Liste non ordonnée
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Liste ordonnée
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Paragraphe standard
    const pLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("$$") &&
      !lines[i].trim().startsWith("\\[") &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith(">") &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+[.)]\s+/.test(lines[i].trim()) &&
      !isTableStart(lines, i)
    ) {
      pLines.push(lines[i]);
      i++;
    }
    if (pLines.length > 0) {
      blocks.push({ type: "p", lines: pLines });
    } else {
      i++;
    }
  }

  return blocks;
}

const ALIGN_CLASS: Record<"left" | "center" | "right", string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export function MathMarkdown({ content, className = "" }: MathMarkdownProps) {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  return (
    <div
      className={`space-y-2.5 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200 ${className}`}
    >
      {blocks.map((block, bIdx) => {
        const key = `blk-${bIdx}`;
        switch (block.type) {
          case "math":
            return (
              <div
                key={key}
                className="ps-ai-math-block my-2 px-3 py-2.5 rounded-xl bg-slate-50/95 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-center"
                dangerouslySetInnerHTML={{ __html: renderKatex(block.tex, true) }}
              />
            );
          case "code":
            return (
              <pre
                key={key}
                className="ps-ai-math-block p-3 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono border border-slate-800"
              >
                <code>{block.code}</code>
              </pre>
            );
          case "table":
            return (
              <div
                key={key}
                className="ps-ai-math-block my-2.5 rounded-xl border border-indigo-200/75 dark:border-slate-700/80 bg-white/80 dark:bg-[#0D1426] shadow-2xs"
              >
                <table className="w-full border-collapse text-[12.5px] leading-snug">
                  <thead>
                    <tr className="bg-gradient-to-r from-[#162A4A] to-[#3B1F7A] text-white">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={`${key}-th-${hIdx}`}
                          className={`px-3 py-2 font-display font-bold text-[12px] tracking-tight border-b border-indigo-200/40 dark:border-slate-700 ${
                            ALIGN_CLASS[block.alignments[hIdx] || "left"]
                          }`}
                        >
                          {renderInline(header, `${key}-th-${hIdx}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-100/80 dark:divide-slate-800">
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={`${key}-tr-${rIdx}`}
                        className="odd:bg-white/70 even:bg-[#F5F2FB]/65 dark:odd:bg-[#0D1426] dark:even:bg-slate-800/35"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={`${key}-td-${rIdx}-${cIdx}`}
                            className={`px-3 py-2 align-top text-slate-700 dark:text-slate-200 break-words ${
                              ALIGN_CLASS[block.alignments[cIdx] || "left"]
                            } ${cIdx === 0 ? "font-semibold text-[#162A4A] dark:text-white" : ""}`}
                          >
                            {renderInline(cell, `${key}-td-${rIdx}-${cIdx}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "heading":
            return (
              <div
                key={key}
                className={`font-display font-bold text-slate-900 dark:text-white pt-1 ${
                  block.level <= 2 ? "text-[14.5px]" : "text-[13.5px]"
                }`}
              >
                {renderInline(block.text, key)}
              </div>
            );
          case "quote":
            return (
              <blockquote
                key={key}
                className="pl-3 py-1.5 border-l-3 border-[#C6A15B] bg-[#F8F3E6]/60 dark:bg-amber-950/25 rounded-r-lg text-xs text-slate-700 dark:text-amber-100/90 space-y-1"
              >
                {block.lines.map((l, lIdx) => (
                  <p key={`${key}-q-${lIdx}`}>{renderInline(l, `${key}-q-${lIdx}`)}</p>
                ))}
              </blockquote>
            );
          case "ul":
            return (
              <ul key={key} className="list-disc pl-5 space-y-1">
                {block.items.map((item, iIdx) => (
                  <li key={`${key}-li-${iIdx}`}>{renderInline(item, `${key}-li-${iIdx}`)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={key} className="list-decimal pl-5 space-y-1">
                {block.items.map((item, iIdx) => (
                  <li key={`${key}-oli-${iIdx}`}>{renderInline(item, `${key}-oli-${iIdx}`)}</li>
                ))}
              </ol>
            );
          case "hr":
            return <hr key={key} className="border-slate-200 dark:border-slate-800 my-2" />;
          case "p":
          default:
            return (
              <p key={key} className="whitespace-pre-wrap break-words">
                {block.lines.map((l, lIdx) => (
                  <React.Fragment key={`${key}-l-${lIdx}`}>
                    {lIdx > 0 && <br />}
                    {renderInline(l, `${key}-l-${lIdx}`)}
                  </React.Fragment>
                ))}
              </p>
            );
        }
      })}
    </div>
  );
}
