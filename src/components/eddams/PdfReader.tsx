"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from "pdfjs-dist";

interface PdfReaderProps {
  src: string;
  docKey: string;
  title: string;
  initialPage?: number;
  onReady: () => void;
  onFail: () => void;
}

const API = "/api/student/pdf-progress";

/** Lecteur maison : défilement clavier + barre tactile, avancement enregistré par étudiant. */
export default function PdfReader({ src, docKey, title, initialPage, onReady, onFail }: PdfReaderProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const scrollerId = useId();
  const [pages, setPages] = useState<PDFPageProxy[]>([]);
  const [view, setView] = useState({ position: 0, page: 1, scrollable: false });
  const restore = useRef({ position: 0, maxPosition: 0 });
  // Appelés depuis des effets : une ref évite de recharger le document à chaque rendu du parent.
  const callbacks = useRef({ onReady, onFail });
  useEffect(() => {
    callbacks.current = { onReady, onFail };
  });

  // Chargement du document et de la dernière position connue
  useEffect(() => {
    let cancelled = false;
    let doc: PDFDocumentProxy | undefined;
    (async () => {
      try {
        // Build « legacy » : fonctionne aussi sur les téléphones un peu anciens.
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();
        const [loaded, saved] = await Promise.all([
          pdfjs.getDocument({ url: src, isEvalSupported: false }).promise,
          fetch(`${API}?doc=${encodeURIComponent(docKey)}`)
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ]);
        doc = loaded;
        const list = await Promise.all(
          Array.from({ length: loaded.numPages }, (_, i) => loaded.getPage(i + 1))
        );
        if (cancelled) return;
        restore.current = {
          position: saved?.progress?.position ?? 0,
          maxPosition: saved?.progress?.max_position ?? 0,
        };
        setPages(list);
      } catch (error) {
        console.warn("[PdfReader]", error);
        if (!cancelled) callbacks.current.onFail();
      }
    })();
    return () => {
      cancelled = true;
      void doc?.loadingTask.destroy();
    };
  }, [src, docKey]);

  // Reprise, rendu des pages visibles, clavier et enregistrement
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || pages.length === 0) return;
    const holders = Array.from(el.querySelectorAll<HTMLElement>("[data-page]"));
    const range = () => el.scrollHeight - el.clientHeight;

    const target = initialPage ? holders[initialPage - 1] : undefined;
    el.scrollTop = target ? target.offsetTop : restore.current.position * range();
    el.focus({ preventScroll: true });
    callbacks.current.onReady();

    let position = 0;
    let page = 1;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let dirty = false;

    const save = () => {
      clearTimeout(timer);
      if (!dirty) return;
      dirty = false;
      void fetch(API, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          docKey,
          title,
          position,
          maxPosition: restore.current.maxPosition,
          page,
          pages: pages.length,
        }),
      }).catch(() => {});
    };

    const update = () => {
      const max = range();
      position = max > 0 ? Math.min(1, el.scrollTop / max) : 0;
      restore.current.position = position;
      // « Atteint » = bas de l'écran : 100 % une fois la dernière ligne visible.
      const reached = Math.min(1, (el.scrollTop + el.clientHeight) / el.scrollHeight);
      restore.current.maxPosition = Math.max(restore.current.maxPosition, reached);
      const middle = el.scrollTop + el.clientHeight / 2;
      page = Math.max(1, holders.filter((h) => h.offsetTop <= middle).length);
      setView({ position, page, scrollable: max > 1 });
      dirty = true;
      clearTimeout(timer);
      timer = setTimeout(save, 2000);
    };

    const tasks = new Map<HTMLElement, RenderTask>();
    const release = (holder: HTMLElement) => {
      tasks.get(holder)?.cancel();
      tasks.delete(holder);
      holder.replaceChildren();
    };
    const draw = (holder: HTMLElement) => {
      release(holder);
      const pdfPage = pages[Number(holder.dataset.page) - 1];
      const base = pdfPage.getViewport({ scale: 1 });
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = pdfPage.getViewport({ scale: (holder.clientWidth / base.width) * ratio });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      holder.append(canvas);
      const task = pdfPage.render({ canvasContext: canvas.getContext("2d")!, viewport });
      task.promise.catch(() => {});
      tasks.set(holder, task);
    };

    // Seules les pages proches de l'écran gardent un canvas (mémoire des téléphones).
    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            const holder = e.target as HTMLElement;
            if (!e.isIntersecting) release(holder);
            else if (!tasks.has(holder)) draw(holder);
          }),
        { root: el, rootMargin: "100% 0px" }
      );
      holders.forEach((h) => observer!.observe(h));
    };

    // Élargir / pivoter le téléphone : on redessine et on garde l'endroit lu.
    let width = el.clientWidth;
    const resize = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      el.scrollTop = restore.current.position * range();
      holders.forEach(release);
      observe();
    });

    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if ((event.target as HTMLElement).closest("input, textarea, select")) return;
      const screen = el.clientHeight * 0.9;
      const delta: Record<string, number> = {
        ArrowDown: 80,
        ArrowUp: -80,
        PageDown: screen,
        PageUp: -screen,
        Home: -el.scrollHeight,
        End: el.scrollHeight,
      };
      if (!(event.key in delta)) return;
      event.preventDefault();
      el.scrollBy({ top: delta[event.key] });
    };

    const onHide = () => {
      if (document.visibilityState === "hidden") save();
    };

    observe();
    resize.observe(el);
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      save();
      observer?.disconnect();
      resize.disconnect();
      holders.forEach(release);
      el.removeEventListener("scroll", update);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [pages, docKey, title, initialPage]);

  const drag = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollerRef.current;
    if (!el) return;
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientY - box.top - 24) / (box.height - 48)));
    el.scrollTop = ratio * (el.scrollHeight - el.clientHeight);
  };

  const percent = Math.round(view.position * 100);

  return (
    <div className="ps-pdf-reader">
      <div id={scrollerId} ref={scrollerRef} className="ps-pdf-scroll" tabIndex={0} aria-label={title}>
        {pages.map((p) => {
          const { width, height } = p.getViewport({ scale: 1 });
          return (
            <div
              key={p.pageNumber}
              data-page={p.pageNumber}
              className="ps-pdf-page"
              style={{ aspectRatio: `${width} / ${height}` }}
            />
          );
        })}
      </div>
      {view.scrollable && (
        <div
          className="ps-pdf-bar"
          role="scrollbar"
          aria-label="Défiler dans le document"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-controls={scrollerId}
          onPointerDown={drag}
          onPointerMove={drag}
        >
          <span style={{ top: `calc((100% - 48px) * ${view.position})` }} />
        </div>
      )}
      {pages.length > 0 && (
        <div className="ps-pdf-progress">
          Page {view.page} / {pages.length} · {percent} %
        </div>
      )}
    </div>
  );
}
