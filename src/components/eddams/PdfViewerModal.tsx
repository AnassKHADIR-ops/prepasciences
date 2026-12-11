"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  X,
  ShieldCheck,
  Loader2,
  AlertCircle,
  FileText,
  Lock,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sun,
  Moon,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Layers,
} from "lucide-react";
import { getEmbedUrl } from "@/lib/driveUtils";

export interface PdfDocOption {
  label: string;
  url: string;
}

interface PdfViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string | null;
  title: string;
  docs?: PdfDocOption[];
  initialIndex?: number;
}

type Tone = "light" | "night";

const ZOOM_STEPS = [0.75, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2] as const;

/**
 * Visionneuse documentaire PrépaSciences.
 *
 * - Modale native `<dialog>` (top-layer, Esc, focus piégé, light-dismiss).
 * - Zoom calibré, densité « confort / compacte », thème jour / nuit.
 * - Plein écran natif, navigation clavier (← / →, + / −, 0, F, N, Échap).
 * - Aucun téléchargement ni lien Drive : contenu servi par l'aperçu intégré
 *   en lecture seule.
 */
export function PdfViewerModal({
  isOpen,
  onClose,
  url,
  title,
  docs,
  initialIndex = 0,
}: PdfViewerModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [tone, setTone] = useState<Tone>("light");
  const [compact, setCompact] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const normalizedDocs: PdfDocOption[] = useMemo(
    () =>
      docs && docs.length > 0
        ? docs.filter((d) => Boolean(d.url && d.url.trim()))
        : url
        ? [{ label: title || "Document PDF", url }]
        : [],
    [docs, url, title]
  );

  const clampedInitial =
    initialIndex >= 0 && initialIndex < normalizedDocs.length ? initialIndex : 0;
  const docSessionKey = `${isOpen ? "1" : "0"}|${url ?? ""}|${clampedInitial}|${normalizedDocs.length}`;
  const [selection, setSelection] = useState<{ key: string; index: number }>({
    key: docSessionKey,
    index: clampedInitial,
  });

  const activeIndex =
    selection.key === docSessionKey ? selection.index : clampedInitial;
  const safeIndex =
    activeIndex >= 0 && activeIndex < normalizedDocs.length ? activeIndex : 0;
  const activeDoc = normalizedDocs[safeIndex] ?? (url ? { label: title, url } : null);
  const activeUrl = activeDoc?.url || url || "";

  // Ouverture / fermeture via l'API native <dialog>.showModal() (top-layer, Esc, inert auto)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && activeUrl) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          // Déjà ouvert en modal
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, activeUrl]);

  // Écoute de l'événement natif `close` + fallback Safari pour `closedby="any"`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    // Fallback light-dismiss uniquement si `closedBy` n'est pas nativement supporté (Safari)
    let cleanupFallback: (() => void) | undefined;
    if (
      typeof HTMLDialogElement !== "undefined" &&
      !("closedBy" in HTMLDialogElement.prototype)
    ) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [onClose]);

  const embedUrl = activeUrl ? getEmbedUrl(activeUrl) : "";
  const isLoading = Boolean(embedUrl && loadedUrl !== embedUrl);

  const goTo = useCallback(
    (index: number) => {
      if (normalizedDocs.length === 0) return;
      const next = Math.min(Math.max(index, 0), normalizedDocs.length - 1);
      setSelection({ key: docSessionKey, index: next });
      setLoadedUrl(null);
    },
    [docSessionKey, normalizedDocs.length]
  );

  const zoomBy = useCallback((direction: 1 | -1) => {
    setZoom((current) => {
      const idx = ZOOM_STEPS.indexOf(current as (typeof ZOOM_STEPS)[number]);
      const from = idx === -1 ? ZOOM_STEPS.indexOf(1) : idx;
      return ZOOM_STEPS[Math.min(Math.max(from + direction, 0), ZOOM_STEPS.length - 1)];
    });
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = shellRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Navigateur sans API plein écran : la modale reste agrandie
    }
  }, []);

  // Suivi de l'état plein écran
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Raccourcis clavier
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA)$/.test(target.tagName)) return;
      const key = event.key.toLowerCase();
      if (key === "+" || key === "=") {
        event.preventDefault();
        zoomBy(1);
      } else if (key === "-") {
        event.preventDefault();
        zoomBy(-1);
      } else if (key === "0") {
        event.preventDefault();
        setZoom(1);
      } else if (key === "f") {
        event.preventDefault();
        void toggleFullscreen();
      } else if (key === "n") {
        event.preventDefault();
        setTone((t) => (t === "light" ? "night" : "light"));
      } else if (event.key === "ArrowRight" && normalizedDocs.length > 1) {
        event.preventDefault();
        goTo(safeIndex + 1);
      } else if (event.key === "ArrowLeft" && normalizedDocs.length > 1) {
        event.preventDefault();
        goTo(safeIndex - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, zoomBy, toggleFullscreen, goTo, safeIndex, normalizedDocs.length]);

  const displayTitle =
    normalizedDocs.length > 1 && activeDoc?.label
      ? `${title || "Document CPGE"} — ${activeDoc.label}`
      : title || "Document CPGE";
  const isCorrige =
    displayTitle.toLowerCase().includes("corrigé") ||
    displayTitle.toLowerCase().includes("correction");
  const toneIsNight = tone === "night";

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={titleId}
      className={`ps-pdf-dialog ps-pdf-dialog--${tone}${compact ? " ps-pdf-dialog--compact" : ""}`}
    >
      {isOpen && activeUrl ? (
        <div ref={shellRef} className="ps-pdf-shell">
          {/* ── Barre supérieure : identité du document ──────────────── */}
          <header className="ps-pdf-header">
            <div className="ps-pdf-identity">
              <div className="ps-pdf-logo">
                <img src="/logo-icon.png" alt="PrepaSciences" />
              </div>
              <div className="ps-pdf-heading">
                <div className="ps-pdf-meta">
                  <span className={`ps-pdf-badge${isCorrige ? " ps-pdf-badge--corrige" : ""}`}>
                    {isCorrige ? "Corrigé" : "Document"}
                  </span>
                  <span className="ps-pdf-brand">prepasciences.com</span>
                  {normalizedDocs.length > 1 && (
                    <span className="ps-pdf-count">
                      {safeIndex + 1} / {normalizedDocs.length}
                    </span>
                  )}
                </div>
                <h1 id={titleId} className="ps-pdf-title" title={displayTitle}>
                  {displayTitle}
                </h1>
              </div>
            </div>

            <div className="ps-pdf-actions">
              <span
                className="ps-pdf-secure"
                title="Document protégé : consultation en ligne uniquement"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="ps-pdf-hide-sm">Lecture seule</span>
              </span>
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                className="ps-pdf-tool"
                aria-label={isFullscreen ? "Quitter le plein écran" : "Passer en plein écran"}
                title={isFullscreen ? "Quitter le plein écran (F)" : "Plein écran (F)"}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="ps-pdf-close"
                aria-label="Fermer la visionneuse"
                title="Fermer (Échap)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* ── Barre d'outils : zoom, confort, navigation ───────────── */}
          <div className="ps-pdf-toolbar" role="toolbar" aria-label="Outils de lecture">
            <div className="ps-pdf-toolgroup">
              <button
                type="button"
                onClick={() => zoomBy(-1)}
                disabled={zoom === ZOOM_STEPS[0]}
                className="ps-pdf-tool"
                aria-label="Réduire le zoom"
                title="Zoom arrière (−)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="ps-pdf-tool ps-pdf-zoom"
                aria-label="Réinitialiser le zoom à 100 %"
                title="Taille réelle (0)"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => zoomBy(1)}
                disabled={zoom === ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                className="ps-pdf-tool"
                aria-label="Augmenter le zoom"
                title="Zoom avant (+)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="ps-pdf-tool"
                aria-label="Réinitialiser l'affichage"
                title="Réinitialiser la vue"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="ps-pdf-divider" aria-hidden="true" />

            <div className="ps-pdf-toolgroup">
              <button
                type="button"
                onClick={() => setTone((t) => (t === "light" ? "night" : "light"))}
                className="ps-pdf-tool ps-pdf-tool--label"
                aria-pressed={toneIsNight}
                aria-label="Basculer le confort visuel jour / nuit"
                title="Confort visuel : jour / nuit (N)"
              >
                {toneIsNight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                <span className="ps-pdf-hide-md">{toneIsNight ? "Nuit" : "Jour"}</span>
              </button>
              <button
                type="button"
                onClick={() => setCompact((c) => !c)}
                className="ps-pdf-tool ps-pdf-tool--label"
                aria-pressed={compact}
                aria-label="Basculer la densité des barres"
                title="Donner plus de place au document"
              >
                {compact ? (
                  <ChevronsUpDown className="w-3.5 h-3.5" />
                ) : (
                  <Layers className="w-3.5 h-3.5" />
                )}
                <span className="ps-pdf-hide-md">{compact ? "Compacte" : "Confort"}</span>
              </button>
            </div>

            {normalizedDocs.length > 1 && (
              <>
                <span className="ps-pdf-divider" aria-hidden="true" />
                <div className="ps-pdf-toolgroup">
                  <button
                    type="button"
                    onClick={() => goTo(safeIndex - 1)}
                    disabled={safeIndex <= 0}
                    className="ps-pdf-tool"
                    aria-label="Document précédent"
                    title="Document précédent (←)"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(safeIndex + 1)}
                    disabled={safeIndex >= normalizedDocs.length - 1}
                    className="ps-pdf-tool"
                    aria-label="Document suivant"
                    title="Document suivant (→)"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
          {/* ── Onglets multi-documents ──────────────────────────────── */}
          {normalizedDocs.length > 1 && !compact && (
            <div
              className="ps-pdf-tabs ps-h-scroll"
              role="tablist"
              aria-label="Documents disponibles"
            >
              {normalizedDocs.map((doc, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={`${doc.url}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => goTo(idx)}
                    className={`ps-pdf-tab${isSelected ? " ps-pdf-tab--active" : ""}`}
                  >
                    <FileText className="w-3 h-3 shrink-0" />
                    <span className="ps-pdf-tab__label">{doc.label || `Document ${idx + 1}`}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* ── Zone documentaire ────────────────────────────────────── */}
          <div className="ps-pdf-stage">
            {isLoading && (
              <div className="ps-pdf-loading">
                <div className="ps-pdf-loading__ring">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
                <span className="ps-pdf-loading__text">Chargement sécurisé du document…</span>
                <span className="ps-pdf-loading__hint">
                  <Lock className="w-3 h-3" /> Consultation en ligne · aucun téléchargement
                </span>
              </div>
            )}

            {!activeUrl || embedUrl === "about:blank" ? (
              <div className="ps-pdf-error">
                <AlertCircle className="w-6 h-6" />
                <p>Ce document n&apos;est pas disponible pour le moment.</p>
                <p className="ps-pdf-error__hint">
                  Signale-le à ton professeur depuis le tuteur PrépaSciences.
                </p>
              </div>
            ) : (
              <iframe
                key={`${embedUrl}|${zoom}`}
                src={embedUrl}
                className="ps-pdf-frame"
                style={{ transform: `scale(${zoom})` }}
                title={displayTitle}
                allow="autoplay"
                onLoad={() => setLoadedUrl(embedUrl)}
              />
            )}
          </div>

          {/* ── Pied de page : protection + raccourcis ───────────────── */}
          <footer className="ps-pdf-footer">
            <div className="ps-pdf-footer__left">
              <img src="/logo-icon.png" alt="" aria-hidden="true" />
              <span className="ps-pdf-footer__brand">prepasciences.com</span>
              <span className="ps-pdf-footer__dot" aria-hidden="true">
                •
              </span>
              <Lock className="w-3 h-3" />
              <span className="ps-pdf-footer__note">
                Ressource protégée — consultation en ligne uniquement.
              </span>
            </div>
            <div className="ps-pdf-footer__right">
              <span
                className="ps-pdf-kbd"
                title="Raccourcis : + / − zoom, 0 taille réelle, F plein écran, N nuit"
              >
                <kbd>+</kbd>
                <kbd>−</kbd>
                <kbd>F</kbd>
                <kbd>N</kbd>
              </span>
              <span className="ps-pdf-footer__shield">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Sécurisé</span>
              </span>
            </div>
          </footer>
        </div>
      ) : null}
    </dialog>
  );
}
