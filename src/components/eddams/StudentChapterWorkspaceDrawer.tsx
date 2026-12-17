"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  X,
  Plus,
  CheckCircle2,
  Circle,
  Clock3,
  Trash2,
  Edit2,
  Cloud,
  CloudOff,
  Loader2,
  NotebookPen,
  Gauge,
  Flag,
  Lock,
  Save,
  Sparkles,
  FilePenLine,
} from "lucide-react";
import type { TrackId } from "@/lib/tracks";
import {
  WORKSPACE_CATEGORY_META,
  WORKSPACE_STATUS_META,
  type MasteryLevel,
  type StudentChapterWorkspace,
  type StudentWorkspaceItem,
  type WorkspaceItemCategory,
  type WorkspaceItemPriority,
  type WorkspaceItemStatus,
  type WorkspaceStorageBackend,
} from "@/types/studentWorkspace";
import type { WorkspaceSyncState } from "@/hooks/useStudentWorkspace";
import { MasteryNeedleDial } from "./MasteryGauge";

interface StudentChapterWorkspaceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  trackId: TrackId;
  chapterId: string;
  chapterTitle: string;
  moduleTitle?: string;
  workspace: StudentChapterWorkspace;
  isAuthenticated: boolean;
  studentName?: string;
  syncState: WorkspaceSyncState;
  storageBackend: WorkspaceStorageBackend;
  onUpdateWorkspace: (
    chapterId: string,
    updater: (current: StudentChapterWorkspace) => StudentChapterWorkspace,
    options?: { debounceMs?: number }
  ) => void;
}

let cachedTopLayerSupport: boolean | undefined;
function supportsTopLayerExit(): boolean {
  if (typeof window === "undefined" || !document.body) return false;
  if (!window.CSS?.supports?.("overlay", "auto")) return false;
  if (cachedTopLayerSupport !== undefined) return cachedTopLayerSupport;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete")) {
    cachedTopLayerSupport = false;
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedTopLayerSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedTopLayerSupport;
}

const NEXT_STATUS: Record<WorkspaceItemStatus, WorkspaceItemStatus> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};

const PRIORITY_META: Record<
  WorkspaceItemPriority,
  { label: string; dotClass: string; textClass: string }
> = {
  haute: {
    label: "Prioritaire",
    dotClass: "bg-red-500",
    textClass: "text-red-700 dark:text-red-300",
  },
  normale: {
    label: "Normale",
    dotClass: "bg-indigo-500",
    textClass: "text-slate-600 dark:text-slate-300",
  },
  basse: {
    label: "Basse",
    dotClass: "bg-slate-400",
    textClass: "text-slate-500 dark:text-slate-400",
  },
};

export function StudentChapterWorkspaceDrawer({
  isOpen,
  onClose,
  trackId,
  chapterId,
  chapterTitle,
  moduleTitle,
  workspace,
  isAuthenticated,
  studentName,
  syncState,
  storageBackend,
  onUpdateWorkspace,
}: StudentChapterWorkspaceDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const closingRef = useRef(false);

  // Filtre & formulaire d'ajout / édition
  const [statusFilter, setStatusFilter] = useState<"all" | WorkspaceItemStatus>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [category, setCategory] = useState<WorkspaceItemCategory>("exercice");
  const [priority, setPriority] = useState<WorkspaceItemPriority>("normale");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Réinitialiser le formulaire quand on change de chapitre
  useEffect(() => {
    const t = setTimeout(() => {
      setStatusFilter("all");
      setIsFormOpen(false);
      setEditingItemId(null);
      setCategory("exercice");
      setPriority("normale");
      setTitle("");
      setContent("");
      setFormError(null);
    }, 0);
    return () => clearTimeout(t);
  }, [chapterId, trackId]);

  const requestSmoothClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }
    if (closingRef.current) return;
    closingRef.current = true;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 420)),
        ]);
      }
      dialog.removeAttribute("data-closing");
    }

    if (dialog.open) {
      dialog.close();
    }
    closingRef.current = false;
    onClose();
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      closingRef.current = false;
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          // Déjà ouvert
        }
      }
    } else if (dialog.open && !closingRef.current) {
      dialog.close();
    }
  }, [isOpen]);

  // Esc (`cancel`) + fallback light-dismiss pour Safari (Modern Web Guidance)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      void requestSmoothClose();
    };

    const handleNativeClose = () => {
      if (!closingRef.current) onClose();
    };

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        void requestSmoothClose();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", handleNativeClose);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", handleNativeClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [onClose, requestSmoothClose]);

  const counts = useMemo(() => {
    let todo = 0;
    let inProgress = 0;
    let done = 0;
    for (const item of workspace.items) {
      if (item.status === "done") done += 1;
      else if (item.status === "in_progress") inProgress += 1;
      else todo += 1;
    }
    return { total: workspace.items.length, todo, inProgress, done };
  }, [workspace.items]);

  const visibleItems = useMemo(() => {
    if (statusFilter === "all") return workspace.items;
    return workspace.items.filter((i) => i.status === statusFilter);
  }, [workspace.items, statusFilter]);

  const handleMasteryChange = (nextLevel: MasteryLevel) => {
    if (!isAuthenticated || !chapterId) return;
    onUpdateWorkspace(chapterId, (cur) => ({
      ...cur,
      masteryLevel: nextLevel,
    }));
  };

  const openCreateForm = (presetCategory: WorkspaceItemCategory = "exercice") => {
    setEditingItemId(null);
    setCategory(presetCategory);
    setPriority("normale");
    setTitle("");
    setContent("");
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (item: StudentWorkspaceItem) => {
    setEditingItemId(item.id);
    setCategory(item.category);
    setPriority(item.priority);
    setTitle(item.title);
    setContent(item.content);
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !chapterId) return;
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    if (!trimmedTitle && !trimmedContent) {
      setFormError("Saisissez au moins un titre ou un contenu à enregistrer.");
      return;
    }
    const nowIso = new Date().toISOString();
    const finalTitle = trimmedTitle || WORKSPACE_CATEGORY_META[category].label;

    onUpdateWorkspace(chapterId, (cur) => {
      if (editingItemId) {
        return {
          ...cur,
          items: cur.items.map((it) =>
            it.id === editingItemId
              ? {
                  ...it,
                  category,
                  priority,
                  title: finalTitle,
                  content: trimmedContent,
                  updatedAt: nowIso,
                }
              : it
          ),
        };
      }
      const newItem: StudentWorkspaceItem = {
        id:
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `ws_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        category,
        priority,
        title: finalTitle,
        content: trimmedContent,
        status: "todo",
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      return {
        ...cur,
        items: [newItem, ...cur.items],
      };
    });

    setIsFormOpen(false);
    setEditingItemId(null);
    setTitle("");
    setContent("");
    setFormError(null);
  };

  const handleCycleStatus = (itemId: string) => {
    if (!isAuthenticated || !chapterId) return;
    const nowIso = new Date().toISOString();
    onUpdateWorkspace(chapterId, (cur) => ({
      ...cur,
      items: cur.items.map((it) =>
        it.id === itemId
          ? { ...it, status: NEXT_STATUS[it.status], updatedAt: nowIso }
          : it
      ),
    }));
  };

  const handleDeleteItem = (itemId: string) => {
    if (!isAuthenticated || !chapterId) return;
    onUpdateWorkspace(chapterId, (cur) => ({
      ...cur,
      items: cur.items.filter((it) => it.id !== itemId),
    }));
  };

  const handleFreeNotesChange = (value: string) => {
    if (!isAuthenticated || !chapterId) return;
    onUpdateWorkspace(
      chapterId,
      (cur) => ({
        ...cur,
        freeNotes: value,
      }),
      { debounceMs: 550 }
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="ps-prog-dialog"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="flex flex-col w-full h-full bg-[#FAFBFD] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100 shadow-[-24px_0_60px_rgba(12,26,36,0.22)] border-l border-slate-200/80 dark:border-slate-800">
        {/* ── EN-TÊTE DÉDIÉ : ESPACE PERSONNEL SÉPARÉ DU PROGRAMME ── */}
        <header className="relative shrink-0 px-5 sm:px-6 pt-5 pb-4 bg-gradient-to-br from-[#162A4A] via-[#272063] to-[#4C1D95] text-white overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[#E3C789]/15 blur-2xl"
          />

          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider bg-white/15 border border-white/20 text-[#F6E2B3]">
                  <NotebookPen className="w-3 h-3" />
                  <span>Mon espace personnel · Hors programme</span>
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10.5px] font-mono font-bold bg-white/10 text-white/90 border border-white/15">
                  {trackId}
                </span>
              </div>

              <h2
                id={titleId}
                className="font-display text-base sm:text-lg font-extrabold leading-snug text-white"
              >
                {chapterTitle || "Carnet de travail du chapitre"}
              </h2>

              <div className="flex items-center gap-2 flex-wrap text-[11px] text-white/80">
                {moduleTitle && <span>{moduleTitle}</span>}
                {studentName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-white/95">{studentName}</span>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void requestSmoothClose()}
              aria-label="Fermer mon espace personnel du chapitre"
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Barre de statut de synchronisation Supabase */}
          <div className="relative mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between gap-2 text-[11px]">
            {isAuthenticated ? (
              <div className="inline-flex items-center gap-1.5 text-white/90">
                {syncState === "saving" || syncState === "loading" ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E3C789]" />
                    <span>Synchronisation Supabase…</span>
                  </>
                ) : syncState === "synced" ? (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Base personnelle synchronisée sur Supabase</span>
                  </>
                ) : storageBackend === "table_missing" ? (
                  <>
                    <CloudOff className="w-3.5 h-3.5 text-amber-300" />
                    <span>Sauvegarde locale active (exécutez la migration SQL Supabase)</span>
                  </>
                ) : syncState === "error" ? (
                  <>
                    <CloudOff className="w-3.5 h-3.5 text-rose-300" />
                    <span>Sauvegardé localement — reconnexion cloud en attente</span>
                  </>
                ) : (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Base personnelle privée active</span>
                  </>
                )}
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-[#F6E2B3]">
                <Lock className="w-3.5 h-3.5" />
                <span>Connectez-vous pour enregistrer sur votre base Supabase</span>
              </div>
            )}

            <span className="text-[10.5px] text-white/70 hidden sm:inline">
              Strictement privé
            </span>
          </div>
        </header>

        {/* ── CORPS DÉFILANT STRUCTURÉ ── */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {/* Bandeau invité si non connecté */}
          {!isAuthenticated && (
            <div className="rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-200/90 dark:border-indigo-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300" />
                  Votre base de données personnelle PrépaSciences
                </p>
                <p className="text-[11.5px] text-indigo-900/80 dark:text-indigo-200/80 leading-relaxed">
                  Chaque étudiant inscrit dispose de son propre carnet de travail par chapitre et de ses aiguilles de maîtrise sauvegardés sur Supabase.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/connexion"
                  className="px-3.5 py-1.5 rounded-xl bg-[#162A4A] hover:bg-[#1E3760] text-white text-xs font-bold transition-colors"
                >
                  Se connecter
                </Link>
                <Link
                  href="/inscription"
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-500/40 text-indigo-800 dark:text-indigo-200 text-xs font-semibold hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-colors"
                >
                  S&apos;inscrire
                </Link>
              </div>
            </div>
          )}

          {/* ── BLOC 1 : AIGUILLE DE MAÎTRISE ── */}
          <section aria-label="Auto-évaluation de maîtrise du chapitre" className="space-y-2.5 ps-prog-stagger">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#162A4A] dark:text-indigo-200 flex items-center gap-2">
                <Gauge className="w-4 h-4 text-[#5B21B6] dark:text-purple-400" />
                <span>1. Aiguille de maîtrise du chapitre</span>
              </h3>
            </div>

            <MasteryNeedleDial
              level={workspace.masteryLevel}
              onChange={handleMasteryChange}
              disabled={!isAuthenticated}
              chapterTitle={chapterTitle}
            />
          </section>

          {/* ── BLOC 2 : CARNET STRUCTURÉ (EXERCICES À TRAITER, POINTS À REVOIR, MÉTHODES) ── */}
          <section aria-label="Carnet structuré du chapitre" className="space-y-3 ps-prog-stagger">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#162A4A] dark:text-indigo-200 flex items-center gap-2">
                  <FilePenLine className="w-4 h-4 text-[#5B21B6] dark:text-purple-400" />
                  <span>2. Carnet d&apos;amélioration &amp; Exercices à traiter</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Organisez librement vos exercices à refaire, points à éclaircir et méthodes clés.
                </p>
              </div>

              <button
                type="button"
                disabled={!isAuthenticated}
                onClick={() => (isFormOpen && !editingItemId ? setIsFormOpen(false) : openCreateForm("exercice"))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#162A4A] to-[#5B21B6] hover:from-[#1E3760] hover:to-[#4C1D95] text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter</span>
              </button>
            </div>

            {/* Formulaire structuré d'ajout / édition */}
            {isFormOpen && isAuthenticated && (
              <form
                onSubmit={handleSubmitForm}
                className="rounded-2xl bg-white dark:bg-[#0E1627] border border-indigo-200 dark:border-purple-500/40 p-4 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#162A4A] dark:text-white">
                    {editingItemId ? "Modifier cette entrée" : "Nouvelle entrée dans ce chapitre"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsFormOpen(false);
                      setEditingItemId(null);
                      setFormError(null);
                    }}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>

                {/* Type structuré */}
                <div className="space-y-1">
                  <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Catégorie
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(Object.keys(WORKSPACE_CATEGORY_META) as WorkspaceItemCategory[]).map((cat) => {
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCategory(cat)}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                            active
                              ? "bg-[#162A4A] dark:bg-purple-600 text-white border-[#162A4A] dark:border-purple-600 shadow-2xs"
                              : "bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {WORKSPACE_CATEGORY_META[cat].shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Titre + Priorité */}
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5">
                  <div>
                    <label
                      htmlFor="ws-item-title"
                      className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Titre / Référence
                    </label>
                    <input
                      id="ws-item-title"
                      type="text"
                      maxLength={180}
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder={WORKSPACE_CATEGORY_META[category].placeholder}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#5B21B6] focus:ring-2 focus:ring-[#5B21B6]/15 outline-hidden"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ws-item-priority"
                      className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Priorité
                    </label>
                    <select
                      id="ws-item-priority"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as WorkspaceItemPriority)}
                      className="w-full sm:w-32 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:border-[#5B21B6] focus:ring-2 focus:ring-[#5B21B6]/15 outline-hidden"
                    >
                      <option value="haute">Prioritaire</option>
                      <option value="normale">Normale</option>
                      <option value="basse">Basse</option>
                    </select>
                  </div>
                </div>

                {/* Contenu libre détaillé */}
                <div>
                  <label
                    htmlFor="ws-item-content"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Détails, énoncé, pistes ou erreurs à éviter (facultatif)
                  </label>
                  <textarea
                    id="ws-item-content"
                    rows={3}
                    maxLength={4000}
                    value={content}
                    onChange={(e) => {
                      setContent(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="Écrivez librement ce que vous voulez travailler, vos questions, l'étape où vous bloquez..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#5B21B6] focus:ring-2 focus:ring-[#5B21B6]/15 outline-hidden resize-y"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-[11.5px] font-semibold text-red-600 dark:text-red-400">
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#162A4A] hover:bg-[#1E3760] dark:bg-purple-600 dark:hover:bg-purple-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{editingItemId ? "Mettre à jour" : "Enregistrer"}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Filtres de statut */}
            {counts.total > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: "all", label: `Tous (${counts.total})` },
                    { id: "todo", label: `À traiter (${counts.todo})` },
                    { id: "in_progress", label: `En cours (${counts.inProgress})` },
                    { id: "done", label: `Traités (${counts.done})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={statusFilter === tab.id}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      statusFilter === tab.id
                        ? "bg-[#162A4A] dark:bg-purple-600 text-white border-transparent"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {/* Liste des entrées structurées */}
            {visibleItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300/90 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 p-5 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {counts.total === 0
                    ? "Aucune entrée personnelle dans ce chapitre pour le moment."
                    : "Aucune entrée dans ce filtre."}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Ajoutez un exercice à traiter, une démonstration à revoir ou un objectif personnel pour progresser de façon structurée.
                </p>
                {counts.total === 0 && isAuthenticated && !isFormOpen && (
                  <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => openCreateForm("exercice")}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-500/30 text-[11px] font-bold hover:bg-indigo-100 transition-colors cursor-pointer"
                    >
                      + Exercice à traiter
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreateForm("notion")}
                      className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-200/80 dark:border-amber-500/30 text-[11px] font-bold hover:bg-amber-100 transition-colors cursor-pointer"
                    >
                      + Point à revoir
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <ul className="space-y-2.5">
                {visibleItems.map((item) => {
                  const catMeta = WORKSPACE_CATEGORY_META[item.category];
                  const stMeta = WORKSPACE_STATUS_META[item.status];
                  const prioMeta = PRIORITY_META[item.priority];
                  const isDone = item.status === "done";

                  return (
                    <li
                      key={item.id}
                      className={`rounded-2xl border p-3.5 transition-all ${
                        isDone
                          ? "bg-emerald-50/35 dark:bg-emerald-950/15 border-emerald-200/70 dark:border-emerald-800/40"
                          : "bg-white dark:bg-[#0E1627] border-slate-200/90 dark:border-slate-800 shadow-2xs"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {/* Bouton cycle statut : À traiter → En cours → Traité */}
                        <button
                          type="button"
                          disabled={!isAuthenticated}
                          onClick={() => handleCycleStatus(item.id)}
                          title={`Statut : ${stMeta.label} (cliquer pour changer)`}
                          aria-label={`Changer le statut de "${item.title}" (actuellement ${stMeta.label})`}
                          className="mt-0.5 shrink-0 cursor-pointer transition-transform hover:scale-110 disabled:opacity-50"
                        >
                          {item.status === "done" ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          ) : item.status === "in_progress" ? (
                            <Clock3 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400 hover:text-indigo-600 dark:hover:text-purple-400" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${catMeta.badgeClass}`}
                            >
                              {catMeta.label}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${stMeta.badgeClass}`}
                            >
                              {stMeta.label}
                            </span>
                            {item.priority === "haute" && (
                              <span
                                className={`inline-flex items-center gap-1 text-[10px] font-bold ${prioMeta.textClass}`}
                              >
                                <Flag className="w-2.5 h-2.5" />
                                {prioMeta.label}
                              </span>
                            )}
                          </div>

                          <p
                            className={`text-xs sm:text-[13px] font-bold leading-snug ${
                              isDone
                                ? "line-through text-slate-500 dark:text-slate-400"
                                : "text-slate-900 dark:text-white"
                            }`}
                          >
                            {item.title}
                          </p>

                          {item.content && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                              {item.content}
                            </p>
                          )}
                        </div>

                        {isAuthenticated && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditForm(item)}
                              aria-label={`Modifier "${item.title}"`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-purple-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label={`Supprimer "${item.title}"`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* ── BLOC 3 : NOTES LIBRES DU CHAPITRE ── */}
          <section aria-label="Notes libres du chapitre" className="space-y-2 ps-prog-stagger">
            <label
              htmlFor="ws-free-notes"
              className="block text-xs font-extrabold uppercase tracking-wider text-[#162A4A] dark:text-indigo-200"
            >
              3. Bilan &amp; notes libres du chapitre
            </label>
            <textarea
              id="ws-free-notes"
              rows={4}
              maxLength={8000}
              disabled={!isAuthenticated}
              value={workspace.freeNotes}
              onChange={(e) => handleFreeNotesChange(e.target.value)}
              placeholder="Notez librement vos impressions, pièges classiques rencontrés en DS, formules à retenir ou questions à poser au professeur..."
              className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1627] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#5B21B6] focus:ring-2 focus:ring-[#5B21B6]/15 outline-hidden resize-y disabled:opacity-55 disabled:cursor-not-allowed"
            />
          </section>
        </div>
      </div>
    </dialog>
  );
}
