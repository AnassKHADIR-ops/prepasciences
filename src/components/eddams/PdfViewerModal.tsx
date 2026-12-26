"use client";

import dynamic from "next/dynamic";
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { X, Loader2, AlertCircle, Lock, ChevronLeft, ChevronRight, Maximize2, Minimize2 } from "lucide-react";
import { getEmbedUrl } from "@/lib/driveUtils";
import { pdfSource } from "@/lib/pdfSource";

// Navigateur uniquement : pdf.js ne doit pas entrer dans le rendu serveur.
const PdfReader = dynamic(() => import("./PdfReader"), { ssr: false });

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
  /** Page PDF (1-indexée) à ouvrir directement (notion localisée par l'agent IA). */
  initialPage?: number;
}

/**
 * Visionneuse documentaire PrepaSciences.
 *
 * Principes :
 * - Modale native `<dialog>` (top-layer, Esc, focus piege, light-dismiss).
 * - Aucune barre d'outils : un seul bandeau (logo + titre + fermeture).
 *   Le document occupe tout l'espace restant.
 * - Zoom applique par le LECTEUR lui-meme (parametre `zoom` de l'apercu
 *   Google Drive), jamais par une transformation CSS : le bouton Google reste
 *   donc toujours dans le coin masque, quel que soit le niveau de zoom.
 * - Le fichier n'est jamais telechargeable ni ouvrable : apercu integre
 *   `rm=minimal`, aucune URL Drive exposee, aucun lien sortant.
 */

/** Zoom de confort par defaut : 200 % — jamais reductible sous 100 %. */
const DEFAULT_ZOOM = 2;

/**
 * Ancre `#page=N` : honorée par les lecteurs PDF natifs ; l'aperçu Google
 * Drive l'ignore silencieusement (l'étudiant arrive alors sur la page 1 et
 * l'extrait montré par l'agent reste sa preuve de localisation). Toujours
 * tentée : les URLs non-Drive ouvrent directement à la bonne page.
 */
function withPdfPage(embedUrl: string, page?: number): string {
  if (!embedUrl || !page || page < 1) return embedUrl;
  const base = embedUrl.split("#")[0];
  return `${base}#page=${Math.floor(page)}`;
}

/** Zoom lu par l'apercu Google Drive (`zoom=w<valeur>`), borne a 100 % min. */
function withDriveZoom(embedUrl: string, zoom: number): string {
  if (!embedUrl || !embedUrl.includes("drive.google.com/file/")) return embedUrl;
  const safe = Math.max(1, Math.min(3, zoom));
  const base = embedUrl.split("&zoom=")[0];
  return `${base}&zoom=w${Math.round(safe * 100)}`;
}

export function PdfViewerModal({
  isOpen,
  onClose,
  url,
  title,
  docs,
  initialIndex = 0,
  initialPage,
}: PdfViewerModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  /**
   * Mode « élargi » : la visionneuse prend tout l'écran et le document est lu
   * sans marges (ni bandeau, ni onglets, ni navigation). La croix et le bouton
   * « Réduire » restent en surimpression, et Échap fonctionne toujours.
   */
  const [wide, setWide] = useState(false);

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
  const docSessionKey = `${isOpen ? "1" : "0"}|${url ?? ""}|${clampedInitial}|${normalizedDocs.length}|${initialPage || ""}`;
  const [selection, setSelection] = useState<{ key: string; index: number }>({
    key: docSessionKey,
    index: clampedInitial,
  });

  const activeIndex = selection.key === docSessionKey ? selection.index : clampedInitial;
  const safeIndex = activeIndex >= 0 && activeIndex < normalizedDocs.length ? activeIndex : 0;
  const activeDoc = normalizedDocs[safeIndex] ?? (url ? { label: title, url } : null);
  const activeUrl = activeDoc?.url || url || "";

  const embedUrlRaw = activeUrl ? withDriveZoom(getEmbedUrl(activeUrl), DEFAULT_ZOOM) : "";
  const embedUrl =
    safeIndex === clampedInitial ? withPdfPage(embedUrlRaw, initialPage) : embedUrlRaw;
  // Notre lecteur (clavier, barre, avancement) ; l'aperçu intégré reste le repli.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const source = pdfSource(activeUrl);
  const reader = source && source.src !== failedSrc ? source : null;
  const shownUrl = reader ? reader.src : embedUrl;
  const isLoading = Boolean(shownUrl && loadedUrl !== shownUrl);
  const hashPage = Number(/#page=(\d+)/.exec(activeUrl)?.[1]) || undefined;
  const readerPage = (safeIndex === clampedInitial && initialPage) || hashPage;

  // Ouverture / fermeture via l'API native <dialog>.showModal()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && activeUrl) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          // Deja ouvert en modal
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, activeUrl]);

  // Ecoute de l'evenement natif `close` + fallback Safari pour `closedby="any"`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      setLoadedUrl(null);
      setWide(false);
      onClose();
    };
    dialog.addEventListener("close", handleClose);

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

  const goTo = useCallback(
    (index: number) => {
      if (normalizedDocs.length === 0) return;
      const next = Math.min(Math.max(index, 0), normalizedDocs.length - 1);
      setSelection({ key: docSessionKey, index: next });
      setLoadedUrl(null);
    },
    [docSessionKey, normalizedDocs.length]
  );

  // Navigation clavier entre documents (aucun controle de zoom expose)
  useEffect(() => {
    if (!isOpen || normalizedDocs.length < 2) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA)$/.test(target.tagName)) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(safeIndex + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(safeIndex - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, goTo, safeIndex, normalizedDocs.length]);

  const displayTitle =
    normalizedDocs.length > 1 && activeDoc?.label
      ? `${title || "Document CPGE"} — ${activeDoc.label}`
      : title || "Document CPGE";
  const isCorrige =
    displayTitle.toLowerCase().includes("corrigé") ||
    displayTitle.toLowerCase().includes("correction");

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={titleId}
      className={`ps-pdf-dialog ps-pdf-dialog--light${wide ? " ps-pdf-dialog--wide" : ""}`}
    >
      {isOpen && activeUrl ? (
        <div className="ps-pdf-shell">
          {/* Bandeau : logo + titre + fermeture (masqué en mode élargi) */}
          <header className="ps-pdf-header">
            <div className="ps-pdf-identity">
              <img className="ps-pdf-logo" src="/logo-icon.png" alt="PrepaSciences" />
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
              <button
                type="button"
                onClick={() => setWide((w) => !w)}
                className="ps-pdf-expand"
                aria-pressed={wide}
                aria-label={wide ? "Réduire la visionneuse" : "Élargir la visionneuse"}
                title={wide ? "Réduire (Échap reste disponible)" : "Élargir : lecture sans marges"}
              >
                {wide ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="ps-pdf-hide-sm">{wide ? "Réduire" : "Élargir"}</span>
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

          {/* Onglets multi-documents */}
          {normalizedDocs.length > 1 && (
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
                    <span className="ps-pdf-tab__label">{doc.label || `Document ${idx + 1}`}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Zone documentaire */}
          <div className="ps-pdf-stage">
            {isLoading && (
              <div className="ps-pdf-loading">
                <div className="ps-pdf-loading__ring">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
                <span className="ps-pdf-loading__text">Chargement du document…</span>
              </div>
            )}

            {!activeUrl || embedUrl === "about:blank" ? (
              <div className="ps-pdf-error">
                <AlertCircle className="w-6 h-6" />
                <p>Ce document n&apos;est pas disponible pour le moment.</p>
                <p className="ps-pdf-error__hint">
                  Signale-le à ton professeur depuis le tuteur PrepaSciences.
                </p>
              </div>
            ) : reader ? (
              <PdfReader
                key={reader.src}
                src={reader.src}
                docKey={reader.key}
                title={displayTitle}
                initialPage={readerPage}
                onReady={() => setLoadedUrl(reader.src)}
                onFail={() => setFailedSrc(reader.src)}
              />
            ) : (
              <>
                <iframe
                  key={embedUrl}
                  src={embedUrl}
                  className="ps-pdf-frame"
                  title={displayTitle}
                  allow="autoplay"
                  onLoad={() => setLoadedUrl(embedUrl)}
                />

                {/*
                  Le lecteur Google Drive dessine son bouton "ouvrir dans un
                  nouvel onglet" dans l'iframe (cross-origin) : impossible de le
                  retirer du dom. On couvre uniquement le coin haut-droit
                  (methode quizz.anasskhadir.com). Le zoom etant applique par le
                  lecteur lui-meme, ce bouton reste toujours dans cette zone,
                  quel que soit le niveau de zoom.
                */}
                <div
                  className="ps-pdf-drivecover"
                  aria-hidden="true"
                  title="Document réservé à la lecture sur la plateforme"
                >
                  <Lock className="w-3.5 h-3.5" />
                </div>
              </>
            )}
          </div>

          {/* Navigation multi-documents */}
          {normalizedDocs.length > 1 && (
            <div className="ps-pdf-nav">
              <button
                type="button"
                onClick={() => goTo(safeIndex - 1)}
                disabled={safeIndex <= 0}
                aria-label="Document précédent"
              >
                <ChevronLeft className="w-4 h-4" />
                Précédent
              </button>
              <button
                type="button"
                onClick={() => goTo(safeIndex + 1)}
                disabled={safeIndex >= normalizedDocs.length - 1}
                aria-label="Document suivant"
              >
                Suivant
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : null}
    </dialog>
  );
}
