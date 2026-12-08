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
 * Rend le texte inline (formules $...$ et \(...\), **gras**, *italique*, `code`, [lien](url))
 * sans jamais injecter de HTML arbitraire (seul KaTeX avec trust: false génère du HTML mathématique).
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Ordre : inline math ($...$ ou \(...\)), code inline, liens markdown, gras, italique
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
          className="inline-block align-baseline mx-0.5 max-w-full overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: renderKatex(tex, false) }}
        />
      );
    } else if (token.startsWith("\\(") && token.endsWith("\\)")) {
      const tex = token.slice(2, -2);
      nodes.push(
        <span
          key={key}
          className="inline-block align-baseline mx-0.5 max-w-full overflow-x-auto"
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
          {token.slice(1, -1)}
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
  | { type: "heading"; level: number; text: string }
  | { type: "quote"; lines: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "hr" }
  | { type: "p"; lines: string[] };

function parseMarkdownBlocks(raw: string): BlockNode[] {
  const blocks: BlockNode[] = [];
  // Extraire d'abord les blocs de code ```...``` et les blocs math $$...$$ ou \[...\]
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

    // Bloc math display $$...$$ (une ligne ou multilignes)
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
      !/^\d+[.)]\s+/.test(lines[i].trim())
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

export function MathMarkdown({ content, className = "" }: MathMarkdownProps) {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  return (
    <div className={`space-y-2.5 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200 ${className}`}>
      {blocks.map((block, bIdx) => {
        const key = `blk-${bIdx}`;
        switch (block.type) {
          case "math":
            return (
              <div
                key={key}
                className="my-2 px-3 py-2.5 rounded-xl bg-slate-50/95 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 overflow-x-auto text-center"
                dangerouslySetInnerHTML={{ __html: renderKatex(block.tex, true) }}
              />
            );
          case "code":
            return (
              <pre
                key={key}
                className="p-3 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto border border-slate-800"
              >
                <code>{block.code}</code>
              </pre>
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
