"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DEFAULT_TRACK, normalizeTrack, type TrackId } from "@/lib/tracks";
import {
  X,
  Send,
  Camera,
  Trash2,
  Atom,
  BookOpen,
  CheckCircle2,
  ArrowUpRight,
  ArrowLeft,
  ExternalLink,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  Sparkles,
  UserCheck,
  GraduationCap,
  FileCheck2,
  HelpCircle,
  AlertTriangle,
  History,
  Plus,
  MessageSquareText,
  FileDown,
  Cloud,
  FileText,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { MathMarkdown } from "./MathMarkdown";
import { AiTutorAvatar } from "./AiTutorAvatar";
import {
  buildCompactedHistoryPayload,
  ChatMessageItem,
  DeletedThreadRecord,
  detectThreadPole,
  formatThreadDate,
  generateThreadTitle,
  loadDeletedThreads,
  loadUserThreads,
  saveDeletedThreads,
  saveUserThreads,
  SupportThread,
  ThreadPole,
} from "@/lib/aiChatHistory";
import { exportSupportToPdf } from "@/lib/exportSupportPdf";
import { SUPPORT_OPEN_EVENT, SupportOpenPayload, getDocFocusToken } from "@/lib/supportEvents";
import {
  AiChapterContext,
  AiChatResponse,
  AiChatStatusResponse,
  AiEscalateResponse,
  AiEscalationReason,
  AiEscalationSuggestion,
  AiImageAttachment,
  AiPageHit,
  AiResourceRecommendation,
  AiStudentRepliesResponse,
  ProfessorInboxItem,
} from "@/types/ai";

type DrawerView = "chat" | "history" | "professor";

const CALLOUT_STORAGE_KEY = "ps_ai_callout_dismissed_v1";

const CONFIRM_YES_REGEX =
  /^(oui+|ouais|yes|ok|okay|d ?accord|vas[- ]?y|envoie[- ]?le?|envoie|oui[,!.\s]+(envoie|transmets|svp|stp|merci|prof|au prof).*)$/i;

// Sonde paresseuse de support natif des animations de sortie top-layer (overlay + display discret)
let cachedSupportsTopLayerExit: boolean | null = null;
function supportsTopLayerExit(): boolean {
  if (cachedSupportsTopLayerExit !== null) return cachedSupportsTopLayerExit;
  if (typeof window === "undefined" || typeof CSS === "undefined" || !CSS.supports) {
    cachedSupportsTopLayerExit = false;
    return false;
  }
  if (!CSS.supports("overlay", "auto")) {
    cachedSupportsTopLayerExit = false;
    return false;
  }
  try {
    const probe = document.createElement("div");
    probe.style.cssText =
      "display:block;transition:display 1s;transition-behavior:allow-discrete;position:fixed;visibility:hidden;pointer-events:none;";
    document.body.appendChild(probe);
    probe.getBoundingClientRect();
    probe.style.display = "none";
    const ok = getComputedStyle(probe).display === "block";
    probe.remove();
    cachedSupportsTopLayerExit = ok;
    return ok;
  } catch {
    cachedSupportsTopLayerExit = false;
    return false;
  }
}

async function compressImageFile(
  file: File
): Promise<{ attachment: AiImageAttachment; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire le fichier image."));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new window.Image();
      img.onerror = () => reject(new Error("Format d'image invalide."));
      img.onload = () => {
        const maxSide = 1400;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Traitement d'image indisponible sur ce navigateur."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.84);
        const base64 = compressedDataUrl.replace(/^data:image\/jpeg;base64,/, "");
        resolve({
          attachment: { base64, mimeType: "image/jpeg" },
          previewUrl: compressedDataUrl,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function getProfessorDisplayName(pole: "maths" | "pc"): string {
  return pole === "maths" ? "Pr. Anass Khadir (Maths)" : "Pr. Hassan Eddams (PC)";
}

function mergeLocalAndCloudThreads(
  localList: SupportThread[],
  cloudList: SupportThread[]
): SupportThread[] {
  const byId = new Map<string, SupportThread>();
  for (const t of localList) {
    byId.set(t.id, t);
  }
  for (const c of cloudList) {
    const existing = byId.get(c.id);
    if (!existing) {
      byId.set(c.id, c);
    } else if ((c.updatedAt || "") > (existing.updatedAt || "")) {
      byId.set(c.id, c);
    } else if (
      (c.updatedAt || "") === (existing.updatedAt || "") &&
      c.messages.length > existing.messages.length
    ) {
      byId.set(c.id, c);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
    .slice(0, 30);
}

export interface AiTutorWidgetProps {
  initialOpen?: boolean;
  initialSupportPayload?: SupportOpenPayload | null;
}

export function AiTutorWidget({
  initialOpen = false,
  initialSupportPayload = null,
}: AiTutorWidgetProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser } = useAuth();
  const [studentTrack, setStudentTrack] = useState<TrackId>(() => {
    if (typeof window !== "undefined") {
      const fromUrl = normalizeTrack(new URLSearchParams(window.location.search).get("filiere"));
      if (fromUrl) return fromUrl;
    }
    return normalizeTrack((currentUser as { filiere?: string } | null)?.filiere) || DEFAULT_TRACK;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncTrack = () => {
      const fromUrl = normalizeTrack(new URLSearchParams(window.location.search).get("filiere"));
      const fromProfile = normalizeTrack((currentUser as { filiere?: string } | null)?.filiere);
      setStudentTrack(fromUrl || fromProfile || DEFAULT_TRACK);
    };
    syncTrack();
    const onTrackChange = (evt: Event) => {
      const next = normalizeTrack((evt as CustomEvent<{ track?: string }>).detail?.track);
      if (next) setStudentTrack(next);
    };
    window.addEventListener("prepasciences:track-change", onTrackChange);
    return () => window.removeEventListener("prepasciences:track-change", onTrackChange);
  }, [pathname, currentUser]);

  const userEmail = currentUser?.email?.trim().toLowerCase() || "";

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const profFileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const titleId = useId();
  const inputId = useId();

  const [isOpen, setIsOpen] = useState<boolean>(initialOpen || Boolean(initialSupportPayload));
  const [activeView, setActiveView] = useState<DrawerView>("chat");
  const [historyFilter, setHistoryFilter] = useState<"all" | ThreadPole>("all");
  const [showCallout, setShowCallout] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [unreadProfCount, setUnreadProfCount] = useState(0);
  const [zoomedProfImage, setZoomedProfImage] = useState<string | null>(null);
  const [status, setStatus] = useState<AiChatStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // Contexte de chapitre actif (déclenché par le bouton "Question sur ce chapitre" dans /eddams)
  const [activeChapterContext, setActiveChapterContext] =
    useState<AiChapterContext | null>(initialSupportPayload?.chapterContext ?? null);

  // Historique persistant + synchronisation Cloud Supabase (PC + Mobile)
  const [threads, setThreads] = useState<SupportThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [cloudSynced, setCloudSynced] = useState(false);

  const [inputValue, setInputValue] = useState(initialSupportPayload?.prefillPrompt ?? "");
  const [pendingImage, setPendingImage] = useState<{
    attachment: AiImageAttachment;
    previewUrl: string;
    name: string;
  } | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Vue dédiée "Contacter un Professeur"
  const [profPanelPole, setProfPanelPole] = useState<"maths" | "pc">("maths");
  const [profPanelReason, setProfPanelReason] = useState<AiEscalationReason>("essai");
  const [profPanelMessage, setProfPanelMessage] = useState("");
  const [profPanelImage, setProfPanelImage] = useState<{
    attachment: AiImageAttachment;
    previewUrl: string;
    name: string;
  } | null>(null);
  const [profPanelSending, setProfPanelSending] = useState(false);
  const [profPanelFeedback, setProfPanelFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isHiddenRoute =
    pathname === "/connexion" || pathname === "/inscription";

  const allowCalloutOnRoute = pathname === "/" || pathname.startsWith("/eddams");

  // ── Suppression définitive : marqueurs persistants + file d'opérations ──
  // deletedThreadsRef est rempli de façon SYNCHRONE dès le clic poubelle :
  // tout PUT en vol, toute fusion au rechargement et toute réinjection de
  // réponse professeur voient la conversation supprimée et l'ignorent.
  const deletedThreadsRef = useRef<Map<string, DeletedThreadRecord>>(new Map());
  // Chaîne d'opérations PAR conversation : un DELETE ne part jamais avant
  // les PUT encore en vol pour ce thread (sinon le PUT, plus lent, recrée
  // la ligne cloud après le DELETE → conversation « réapparue » au login).
  const threadOpsRef = useRef<Map<string, Promise<boolean>>>(new Map());

  const persistDeletedRecords = useCallback(() => {
    if (!userEmail) return;
    saveDeletedThreads(userEmail, [...deletedThreadsRef.current.values()]);
  }, [userEmail]);

  const deleteThreadFromCloud = useCallback(
    (threadId: string): Promise<boolean> => {
      const prior = threadOpsRef.current.get(threadId) || Promise.resolve(true);
      const next = prior.then(async (): Promise<boolean> => {
        if (deletedThreadsRef.current.get(threadId)?.cloudDeleted) return true;
        try {
          const res = await fetch(
            `/api/ai/threads?id=${encodeURIComponent(threadId)}`,
            { method: "DELETE", keepalive: true }
          );
          const data = (await res.json().catch(() => null)) as {
            success?: boolean;
          } | null;
          const ok = res.ok && data?.success === true;
          if (ok) {
            const current = deletedThreadsRef.current.get(threadId);
            deletedThreadsRef.current.set(threadId, {
              id: threadId,
              deletedAt: current?.deletedAt || new Date().toISOString(),
              cloudDeleted: true,
            });
            persistDeletedRecords();
            setCloudSynced(true);
          }
          return ok;
        } catch {
          return false;
        }
      });
      threadOpsRef.current.set(threadId, next);
      return next;
    },
    [persistDeletedRecords]
  );

  const syncThreadToCloud = useCallback((thread: SupportThread): Promise<boolean> => {
    if (!thread?.id || deletedThreadsRef.current.has(thread.id)) {
      return Promise.resolve(false);
    }
    const prior = threadOpsRef.current.get(thread.id) || Promise.resolve(true);
    const next = prior.then(async (): Promise<boolean> => {
      // La conversation a pu être supprimée pendant que ce PUT attendait.
      if (deletedThreadsRef.current.has(thread.id)) return false;
      try {
        const res = await fetch("/api/ai/threads", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ thread }),
          keepalive: true,
        });
        if (!res.ok) return false;
        const data = (await res.json().catch(() => null)) as {
          success?: boolean;
        } | null;
        if (data && data.success === false) return false;
        setCloudSynced(true);
        return true;
      } catch {
        return false;
      }
    });
    threadOpsRef.current.set(thread.id, next);
    return next;
  }, []);

  // Hydratation locale instantanée + fusion automatique avec le Cloud Supabase (PC + Mobile)
  useEffect(() => {
    if (!userEmail) {
      deletedThreadsRef.current = new Map();
      setThreads([]);
      setActiveThreadId(null);
      setMessages([]);
      setCloudSynced(false);
      return;
    }

    // Marqueurs de suppression définitive (avant tout chargement) : une
    // conversation supprimée ne doit JAMAIS revenir, même si son DELETE
    // cloud n'a pas encore été confirmé.
    const deletedRecords = loadDeletedThreads(userEmail);
    deletedThreadsRef.current = new Map(deletedRecords.map((r) => [r.id, r]));
    const isDeleted = (id: string) => deletedThreadsRef.current.has(id);

    const localLoaded = loadUserThreads(userEmail).filter((t) => !isDeleted(t.id));
    setThreads(localLoaded);

    // Retenter les suppressions cloud jamais confirmées (réseau coupé, …) :
    // la conversation reste invisible localement grâce au marqueur et finit
    // par disparaître aussi du cloud — une fois pour toutes, sur tous les appareils.
    deletedRecords
      .filter((r) => !r.cloudDeleted)
      .slice(0, 10)
      .forEach((r) => void deleteThreadFromCloud(r.id));

    let cancelled = false;
    fetch("/api/ai/threads", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.success || !Array.isArray(data.threads)) return;
        const cloudThreads = (data.threads as SupportThread[]).filter(
          (t) => !isDeleted(t.id)
        );
        // isDeleted relit la ref EN DIRECT : une suppression faite pendant
        // que ce GET était en vol est respectée, jamais « fusionnée » en retour.
        const merged = mergeLocalAndCloudThreads(
          localLoaded.filter((t) => !isDeleted(t.id)),
          cloudThreads
        );
        setThreads(merged);
        saveUserThreads(userEmail, merged);
        setCloudSynced(true);

        // Pousser vers le cloud les discussions locales pas encore synchronisées
        const cloudIds = new Set(cloudThreads.map((t) => t.id));
        localLoaded
          .filter((t) => !cloudIds.has(t.id) && !isDeleted(t.id))
          .slice(0, 5)
          .forEach((t) => void syncThreadToCloud(t));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [userEmail, syncThreadToCloud, deleteThreadFromCloud]);

  // Écouter le bouton "Question sur ce chapitre" dans /eddams
  useEffect(() => {
    const handleOpenWithChapter = (evt: Event) => {
      const customEvt = evt as CustomEvent<SupportOpenPayload>;
      const detail = customEvt.detail;
      if (!detail?.chapterContext) return;

      setActiveChapterContext(detail.chapterContext);
      setActiveView("chat");
      if (detail.prefillPrompt) {
        setInputValue(detail.prefillPrompt);
      }
      setShowCallout(false);
      setIsOpen(true);

      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 220);
    };

    window.addEventListener(SUPPORT_OPEN_EVENT, handleOpenWithChapter);
    return () => window.removeEventListener(SUPPORT_OPEN_EVENT, handleOpenWithChapter);
  }, []);

  // Sauvegarder automatiquement une discussion en local ET dans le cloud Supabase
  const persistThreadUpdate = useCallback(
    (
      nextMessages: ChatMessageItem[],
      options?: {
        threadId?: string | null;
        poleHint?: ThreadPole;
        resourcesHint?: AiResourceRecommendation[];
        firstUserText?: string;
      }
    ): string | null => {
      if (!userEmail || nextMessages.length === 0) return options?.threadId || activeThreadId;

      const targetId = options?.threadId || activeThreadId || `thr-${Date.now()}`;
      // Une conversation supprimée ne doit jamais être recréée par un flux
      // encore en vol (réponse en cours de génération au moment du clic).
      if (deletedThreadsRef.current.has(targetId)) return null;
      const nowIso = new Date().toISOString();
      const hasProf = nextMessages.some((m) => m.role === "professor");
      let threadToSync: SupportThread | null = null;

      setThreads((prev) => {
        const existing = prev.find((t) => t.id === targetId);
        const firstUser =
          options?.firstUserText ||
          nextMessages.find((m) => m.role === "user")?.text ||
          existing?.title ||
          "";

        const pole: ThreadPole =
          options?.poleHint ||
          activeChapterContext?.pole ||
          (existing
            ? detectThreadPole(
                nextMessages[nextMessages.length - 1]?.text || "",
                options?.resourcesHint,
                pathname,
                existing.pole
              )
            : detectThreadPole(
                firstUser,
                options?.resourcesHint,
                pathname,
                pathname.startsWith("/eddams") ? "pc" : "maths"
              ));

        const updatedThread: SupportThread = existing
          ? {
              ...existing,
              pole,
              messages: nextMessages,
              updatedAt: nowIso,
              hasProfessorReply: existing.hasProfessorReply || hasProf,
            }
          : {
              id: targetId,
              title: activeChapterContext?.title
                ? activeChapterContext.title.slice(0, 54)
                : generateThreadTitle(firstUser, pole),
              pole,
              messages: nextMessages,
              createdAt: nowIso,
              updatedAt: nowIso,
              hasProfessorReply: hasProf,
            };

        threadToSync = updatedThread;
        const nextList = [
          updatedThread,
          ...prev.filter((t) => t.id !== targetId),
        ];
        saveUserThreads(userEmail, nextList);
        return nextList;
      });

      if (threadToSync) {
        syncThreadToCloud(threadToSync);
      }

      if (targetId !== activeThreadId) {
        setActiveThreadId(targetId);
      }
      return targetId;
    },
    [activeChapterContext, activeThreadId, pathname, syncThreadToCloud, userEmail]
  );

  const startNewDiscussion = useCallback(() => {
    setActiveThreadId(null);
    setMessages([]);
    setPendingImage(null);
    setUploadError(null);
    setActiveView("chat");
  }, []);

  const openSavedThread = useCallback((thread: SupportThread) => {
    if (deletedThreadsRef.current.has(thread.id)) return;
    setActiveThreadId(thread.id);
    setMessages(thread.messages);
    setActiveChapterContext(null);
    setPendingImage(null);
    setUploadError(null);
    setActiveView("chat");
  }, []);

  const deleteSavedThread = useCallback(
    (threadId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (!userEmail) return;
      // 1) Marqueur DÉFINITIF synchrone et persistant — AVANT tout le reste.
      //    Dès cet instant, fusions/rechargements/Put en vol ignorent ce thread.
      deletedThreadsRef.current.set(threadId, {
        id: threadId,
        deletedAt: new Date().toISOString(),
        cloudDeleted: false,
      });
      persistDeletedRecords();
      // 2) Retrait immédiat de l'écran et du stockage local.
      setThreads((prev) => {
        const next = prev.filter((t) => t.id !== threadId);
        saveUserThreads(userEmail, next);
        return next;
      });
      if (activeThreadId === threadId) {
        setActiveThreadId(null);
        setMessages([]);
      }
      // 3) DELETE cloud ordonné après les PUT en vol et VÉRIFIÉ : en cas
      //    d'échec le marqueur retentera à la prochaine connexion (2).
      void deleteThreadFromCloud(threadId);
    },
    [activeThreadId, deleteThreadFromCloud, persistDeletedRecords, userEmail]
  );

  // Export PDF 1 clic d'un message (ou de toute la discussion en cours)
  const handleExportSingleMessagePdf = useCallback(
    (targetMsg: ChatMessageItem) => {
      const el = document.querySelector(`[data-msg-export-id="${targetMsg.id}"]`);
      if (!el) return;

      const idx = messages.findIndex((m) => m.id === targetMsg.id);
      const prevUser =
        idx > 0
          ? [...messages.slice(0, idx)].reverse().find((m) => m.role === "user")
          : undefined;

      const sections: Array<{
        author: string;
        isProfessor?: boolean;
        isUser?: boolean;
        html: string;
      }> = [];

      if (prevUser) {
        sections.push({
          author: `Question de ${status?.userName || "l'étudiant"}`,
          isUser: true,
          html: `<p>${prevUser.text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/\n/g, "<br/>")}</p>`,
        });
      }

      sections.push({
        author:
          targetMsg.role === "professor"
            ? `${targetMsg.professorName || "Professeur PrépaSciences"} (Réponse officielle)`
            : "Support PrépaSciences",
        isProfessor: targetMsg.role === "professor",
        html: el.innerHTML,
      });

      const currentThread = threads.find((t) => t.id === activeThreadId);
      const title =
        activeChapterContext?.title ||
        currentThread?.title ||
        (prevUser ? prevUser.text.slice(0, 72) : "Fiche de révision PrépaSciences");

      exportSupportToPdf({
        title,
        studentName: status?.userName,
        poleLabel:
          currentThread?.pole === "maths"
            ? "Mathématiques CPGE"
            : currentThread?.pole === "pc"
            ? "Physique-Chimie CPGE"
            : "Maths & Physique-Chimie CPGE",
        sections,
      });
    },
    [activeChapterContext, activeThreadId, messages, status?.userName, threads]
  );

  const handleExportWholeThreadPdf = useCallback(() => {
    const sections: Array<{
      author: string;
      isProfessor?: boolean;
      isUser?: boolean;
      html: string;
    }> = [];

    for (const msg of messages) {
      if (msg.isError) continue;
      if (msg.role === "user") {
        sections.push({
          author: status?.userName || "Étudiant",
          isUser: true,
          html: `<p>${msg.text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/\n/g, "<br/>")}</p>`,
        });
      } else {
        const el = document.querySelector(`[data-msg-export-id="${msg.id}"]`);
        if (el) {
          sections.push({
            author:
              msg.role === "professor"
                ? `${msg.professorName || "Professeur PrépaSciences"} (Réponse officielle)`
                : "Support PrépaSciences",
            isProfessor: msg.role === "professor",
            html: el.innerHTML,
          });
        }
      }
    }

    if (sections.length === 0) return;

    const currentThread = threads.find((t) => t.id === activeThreadId);
    exportSupportToPdf({
      title:
        activeChapterContext?.title ||
        currentThread?.title ||
        "Fiche de révision PrépaSciences",
      studentName: status?.userName,
      poleLabel:
        currentThread?.pole === "maths"
          ? "Mathématiques CPGE"
          : currentThread?.pole === "pc"
          ? "Physique-Chimie CPGE"
          : "Maths & Physique-Chimie CPGE",
      sections,
    });
  }, [activeChapterContext, activeThreadId, messages, status?.userName, threads]);

  const dismissCallout = useCallback(() => {
    setShowCallout(false);
    try {
      sessionStorage.setItem(CALLOUT_STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (isHiddenRoute || !allowCalloutOnRoute || isOpen) {
      setShowCallout(false);
      return;
    }
    try {
      if (sessionStorage.getItem(CALLOUT_STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      return;
    }

    const showTimer = window.setTimeout(() => {
      setShowCallout(true);
    }, 1800);

    return () => window.clearTimeout(showTimer);
  }, [isHiddenRoute, allowCalloutOnRoute, isOpen]);

  const fetchStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch("/api/ai/chat", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as AiChatStatusResponse;
        setStatus(data);
      }
    } catch {
      // Ignore
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const syncProfessorReplies = useCallback(
    async (markAsRead: boolean) => {
      if (!userEmail) {
        setUnreadProfCount(0);
        return;
      }
      try {
        const res = await fetch("/api/ai/replies", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as AiStudentRepliesResponse;
        if (!data.success) return;

        const items = (data.items || []) as ProfessorInboxItem[];
        if (items.length > 0) {
          let newlyInjectedThread: SupportThread | null = null;

          setThreads((prevThreads) => {
            // Une conversation supprimée définitivement ne doit jamais être
            // réinjectée par une réponse professeur encore non lue.
            const nextThreads = prevThreads
              .filter((t) => !deletedThreadsRef.current.has(t.id))
              .map((t) => ({
                ...t,
                messages: [...t.messages],
              }));
            let changed = false;

            const allExistingReplyIds = new Set<string>();
            for (const t of nextThreads) {
              for (const m of t.messages) {
                if (m.role === "professor") allExistingReplyIds.add(m.id);
              }
            }

            for (const inboxItem of items) {
              const replies = inboxItem.professorReplies || [];
              const missingReplies = replies.filter(
                (r) => !allExistingReplyIds.has(`prof-${r.id}`)
              );
              if (missingReplies.length === 0) continue;

              const pole: ThreadPole = inboxItem.pole === "maths" ? "maths" : "pc";

              let targetThread =
                nextThreads.find((t) =>
                  t.messages.some((m) => m.inboxItemId === inboxItem.id)
                ) ||
                (activeThreadId
                  ? nextThreads.find((t) => t.id === activeThreadId && t.pole === pole)
                  : undefined);

              if (targetThread && deletedThreadsRef.current.has(targetThread.id)) continue;

              if (!targetThread) {
                const newThreadId = `thr-prof-${inboxItem.id}`;
                if (deletedThreadsRef.current.has(newThreadId)) continue;
                targetThread = {
                  id: newThreadId,
                  title: generateThreadTitle(
                    inboxItem.studentMessage ||
                      `Réponse ${pole === "maths" ? "Pr. Khadir" : "Pr. Eddams"}`,
                    pole
                  ),
                  pole,
                  messages: inboxItem.studentMessage
                    ? [
                        {
                          id: `origin-${inboxItem.id}`,
                          role: "user",
                          text: inboxItem.studentMessage,
                          imagePreview: inboxItem.imageDataUrl,
                          inboxItemId: inboxItem.id,
                        },
                      ]
                    : [],
                  createdAt: inboxItem.createdAt || new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                  hasProfessorReply: true,
                };
                nextThreads.unshift(targetThread);
              }

              for (const rep of missingReplies) {
                const msgId = `prof-${rep.id}`;
                targetThread.messages.push({
                  id: msgId,
                  role: "professor",
                  text: rep.text,
                  imagePreview: rep.imageDataUrl,
                  professorName: rep.authorName,
                  professorPole: rep.pole,
                  professorTime: rep.createdAt,
                  inboxItemId: inboxItem.id,
                });
                allExistingReplyIds.add(msgId);
              }

              changed = true;
              targetThread.hasProfessorReply = true;
              targetThread.updatedAt = new Date().toISOString();
              newlyInjectedThread = targetThread;
            }

            if (!changed) return prevThreads;

            nextThreads.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
            saveUserThreads(userEmail, nextThreads);
            return nextThreads;
          });

          if (newlyInjectedThread) {
            const target: SupportThread = newlyInjectedThread;
            syncThreadToCloud(target);
            if (!activeThreadId || activeThreadId === target.id) {
              setActiveThreadId(target.id);
              setMessages(target.messages);
            }
          }
        }

        if (markAsRead && data.unreadCount > 0) {
          setUnreadProfCount(0);
          void fetch("/api/ai/replies", { method: "POST" }).catch(() => {});
        } else if (!markAsRead) {
          setUnreadProfCount(data.unreadCount || 0);
        }
      } catch {
        // Ignore
      }
    },
    [activeThreadId, syncThreadToCloud, userEmail]
  );

  useEffect(() => {
    if (isHiddenRoute || !userEmail) return;
    void syncProfessorReplies(isOpen);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncProfessorReplies(isOpen);
      }
    }, 45000);

    return () => window.clearInterval(interval);
  }, [isHiddenRoute, userEmail, isOpen, syncProfessorReplies]);

  const closeDialog = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      setIsOpen(false);
      return;
    }
    if (supportsTopLayerExit()) {
      dialog.close();
      return;
    }
    if (dialog.hasAttribute("data-closing")) return;
    dialog.setAttribute("data-closing", "");
    try {
      await Promise.allSettled(
        dialog.getAnimations({ subtree: false }).map((a) => a.finished)
      );
    } catch {
      // Ignore
    }
    if (dialog.open) {
      dialog.close();
    }
    dialog.removeAttribute("data-closing");
  }, []);

  const openDialog = useCallback(() => {
    dismissCallout();
    setIsOpen(true);
  }, [dismissCallout]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        dialog.showModal();
      }
      fetchStatus();
    } else if (dialog.open) {
      void closeDialog();
    }
  }, [isOpen, fetchStatus, closeDialog]);

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
    }
  }, [currentUser?.email, currentUser?.status, isOpen, fetchStatus]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      if (supportsTopLayerExit()) return;
      e.preventDefault();
      void closeDialog();
    };

    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [closeDialog]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (
      typeof HTMLDialogElement !== "undefined" &&
      "closedBy" in HTMLDialogElement.prototype
    ) {
      return;
    }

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
      if (pressedOutside && isOutside(e) && dialog.open) {
        void closeDialog();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [closeDialog]);

  useEffect(() => {
    if (activeView === "chat" && (messages.length > 0 || isSending)) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages.length, isSending, streamingMsgId, activeView]);

  const handleCopyMessage = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Ignore
    }
  }, []);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Choisis une image (JPG, PNG ou WebP).");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setUploadError("Image trop volumineuse (max 12 Mo avant compression).");
      return;
    }

    try {
      const compressed = await compressImageFile(file);
      setPendingImage({
        attachment: compressed.attachment,
        previewUrl: compressed.previewUrl,
        name: file.name,
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Erreur lors de la lecture de l'image."
      );
    }
  };

  const triggerMessageEscalation = useCallback(
    async (targetMsg: ChatMessageItem, poleOverride?: "maths" | "pc") => {
      if (
        !targetMsg.escalation ||
        targetMsg.escalationState === "sending" ||
        targetMsg.escalationState === "sent"
      ) {
        return;
      }

      const pole = poleOverride || targetMsg.escalationPoleOverride || targetMsg.escalation.pole;
      const reason = targetMsg.escalation.reason;

      const msgIdx = messages.findIndex((m) => m.id === targetMsg.id);
      const precedingUsers = messages
        .slice(0, msgIdx >= 0 ? msgIdx : messages.length)
        .filter((m) => m.role === "user");
      const lastUserMsg = precedingUsers[precedingUsers.length - 1];
      const recentPhotoMsg = [...precedingUsers]
        .reverse()
        .slice(0, 3)
        .find((m) => Boolean(m.imageAttachment));

      setMessages((prev) =>
        prev.map((m) =>
          m.id === targetMsg.id
            ? { ...m, escalationState: "sending", escalationFeedback: undefined }
            : m
        )
      );

      try {
        const res = await fetch("/api/ai/escalate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pole,
            reason,
            studentMessage: lastUserMsg?.text || targetMsg.escalation.summary,
            aiSummary: targetMsg.escalation.summary,
            hadPhoto: Boolean(recentPhotoMsg || lastUserMsg?.hadPhoto),
            image: recentPhotoMsg?.imageAttachment,
            currentPath: pathname,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as AiEscalateResponse;

        if (!res.ok || !data.success) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === targetMsg.id
                ? {
                    ...m,
                    escalationState: "error",
                    escalationFeedback:
                      data.error || "Échec de la transmission. Réessaie dans un instant.",
                  }
                : m
            )
          );
          return;
        }

        setMessages((prev) => {
          const updated = prev.map((m) =>
            m.id === targetMsg.id
              ? {
                  ...m,
                  inboxItemId: data.inboxId,
                  escalationState: "sent" as const,
                  escalationFeedback:
                    data.message ||
                    `Message transmis automatiquement à ${getProfessorDisplayName(pole)}.`,
                }
              : m
          );
          persistThreadUpdate(updated, { poleHint: pole });
          return updated;
        });
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === targetMsg.id
              ? {
                  ...m,
                  escalationState: "error",
                  escalationFeedback: "Erreur réseau lors de la transmission au professeur.",
                }
              : m
          )
        );
      }
    },
    [messages, pathname, persistThreadUpdate]
  );

  const handleProfImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfPanelFeedback({ type: "error", text: "Choisis une image (JPG, PNG ou WebP)." });
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setProfPanelImage({
        attachment: compressed.attachment,
        previewUrl: compressed.previewUrl,
        name: file.name,
      });
      setProfPanelFeedback(null);
    } catch {
      setProfPanelFeedback({ type: "error", text: "Impossible de lire cette image." });
    }
  };

  const handleProfPanelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profPanelSending || (!profPanelMessage.trim() && !profPanelImage)) return;
    setProfPanelSending(true);
    setProfPanelFeedback(null);

    const submittedText =
      profPanelMessage.trim() || "Photo d'essai / exercice envoyée au professeur";

    try {
      const res = await fetch("/api/ai/escalate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pole: profPanelPole,
          reason: profPanelReason,
          studentMessage: submittedText,
          hadPhoto: Boolean(profPanelImage),
          image: profPanelImage?.attachment,
          currentPath: pathname,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as AiEscalateResponse;

      if (!res.ok || !data.success) {
        setProfPanelFeedback({
          type: "error",
          text: data.error || "Impossible d'envoyer pour le moment.",
        });
        return;
      }

      if (data.inboxId) {
        const sentUserMsg: ChatMessageItem = {
          id: `u-prof-${Date.now()}`,
          role: "user",
          text: submittedText,
          imagePreview: profPanelImage?.previewUrl,
          inboxItemId: data.inboxId,
        };
        const confirmMsg: ChatMessageItem = {
          id: `sys-prof-${Date.now()}`,
          role: "assistant",
          text:
            data.message ||
            `Ton message a été transmis à ${getProfessorDisplayName(profPanelPole)}. Sa réponse apparaîtra directement ici dans cette discussion.`,
          inboxItemId: data.inboxId,
        };
        const nextMsgs =
          activeThreadId && messages.length > 0
            ? [...messages, sentUserMsg, confirmMsg]
            : [sentUserMsg, confirmMsg];
        setMessages(nextMsgs);
        persistThreadUpdate(nextMsgs, {
          poleHint: profPanelPole,
          firstUserText: submittedText,
        });
      }

      setProfPanelFeedback({
        type: "success",
        text:
          data.message ||
          `Message transmis automatiquement à ${getProfessorDisplayName(profPanelPole)}.`,
      });
      setProfPanelMessage("");
      setProfPanelImage(null);
    } catch {
      setProfPanelFeedback({
        type: "error",
        text: "Erreur réseau. Vérifie ta connexion puis réessaie.",
      });
    } finally {
      setProfPanelSending(false);
    }
  };

  // Envoi avec STREAMING SSE mot par mot (affichage instantané progressif)
  const sendMessage = useCallback(
    async (overrideText?: string) => {
      if (isSending) return;
      const text = (overrideText !== undefined ? overrideText : inputValue).trim();
      const imgToSend = overrideText !== undefined ? null : pendingImage;

      if (!text && !imgToSend) return;

      const lastMessage = messages[messages.length - 1];
      if (
        !imgToSend &&
        lastMessage?.role === "assistant" &&
        lastMessage.escalation &&
        (!lastMessage.escalationState || lastMessage.escalationState === "idle") &&
        CONFIRM_YES_REGEX.test(text)
      ) {
        const userConfirmMsg: ChatMessageItem = {
          id: `u-${Date.now()}`,
          role: "user",
          text,
        };
        const withConfirm = [...messages, userConfirmMsg];
        setMessages(withConfirm);
        persistThreadUpdate(withConfirm);
        setInputValue("");
        await triggerMessageEscalation(lastMessage);
        return;
      }

      const userMsg: ChatMessageItem = {
        id: `u-${Date.now()}`,
        role: "user",
        text: text || "Peux-tu analyser cette photo d'exercice et m'aider ?",
        imagePreview: imgToSend?.previewUrl,
        imageAttachment: imgToSend?.attachment,
        hadPhoto: Boolean(imgToSend),
      };

      const historyPayload = buildCompactedHistoryPayload(messages);
      const withUserMessages = [...messages, userMsg];
      setMessages(withUserMessages);
      const currentTid = persistThreadUpdate(withUserMessages, {
        firstUserText: userMsg.text,
      });

      setInputValue("");
      setPendingImage(null);
      setUploadError(null);
      setIsSending(true);

      const streamMsgId = `a-${Date.now()}`;

      try {
        const requestBody = JSON.stringify({
          message: text,
          subject: activeChapterContext?.pole || "auto",
          mode: "guide",
          history: historyPayload,
          image: imgToSend?.attachment,
          currentPath: pathname,
          chapterContext: activeChapterContext || undefined,
          // Seuls les documents de SA filière peuvent être recommandés
          trackId: studentTrack,
          stream: true,
        });

        let res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: requestBody,
        });

        if (res.status >= 502 && res.status <= 504) {
          await new Promise((r) => setTimeout(r, 700));
          res = await fetch("/api/ai/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: requestBody,
          });
        }

        const contentType = (res.headers.get("content-type") || "").toLowerCase();

        // Cas 1 : Flux SSE mot par mot
        if (res.ok && contentType.includes("text/event-stream") && res.body) {
          setStreamingMsgId(streamMsgId);
          setMessages([
            ...withUserMessages,
            {
              id: streamMsgId,
              role: "assistant",
              text: "",
            },
          ]);

          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let accumulatedText = "";
          let finalReply = "";
          let finalResources: AiResourceRecommendation[] | undefined;
          let finalPageHits: AiPageHit[] | undefined;
          let finalEscalation: AiEscalationSuggestion | undefined;

          try {
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });

              const blocks = buffer.split(/\r?\n\r?\n/);
              buffer = blocks.pop() || "";

              for (const rawBlock of blocks) {
                if (!rawBlock.trim()) continue;
                let eventName = "message";
                const dataLines: string[] = [];
                for (const line of rawBlock.split(/\r?\n/)) {
                  if (line.startsWith("event:")) {
                    eventName = line.slice(6).trim();
                  } else if (line.startsWith("data:")) {
                    dataLines.push(line.slice(5).trim());
                  }
                }
                const jsonStr = dataLines.join("\n");
                if (!jsonStr) continue;

                try {
                  const payload = JSON.parse(jsonStr) as Record<string, unknown>;
                  if (eventName === "meta") {
                    if (Array.isArray(payload.resources)) {
                      finalResources = payload.resources as AiResourceRecommendation[];
                    }
                    if (Array.isArray(payload.pageHits)) {
                      finalPageHits = payload.pageHits as AiPageHit[];
                    }
                  } else if (eventName === "delta") {
                    const piece = typeof payload.text === "string" ? payload.text : "";
                    if (piece) {
                      accumulatedText += piece;
                      const snapshot = accumulatedText;
                      setMessages((prev) =>
                        prev.map((m) =>
                          m.id === streamMsgId ? { ...m, text: snapshot } : m
                        )
                      );
                    }
                  } else if (eventName === "done") {
                    if (typeof payload.reply === "string") {
                      finalReply = payload.reply;
                    }
                    if (Array.isArray(payload.resources)) {
                      finalResources = payload.resources as AiResourceRecommendation[];
                    }
                    if (Array.isArray(payload.pageHits)) {
                      finalPageHits = payload.pageHits as AiPageHit[];
                    }
                    if (payload.escalation && typeof payload.escalation === "object") {
                      finalEscalation = payload.escalation as AiEscalationSuggestion;
                    }
                  }
                } catch {
                  // Ignore malformed event chunk
                }
              }
            }
          } finally {
            reader.releaseLock();
          }

          const resolvedText = (finalReply || accumulatedText).trim();
          const completedMsg: ChatMessageItem = {
            id: streamMsgId,
            role: "assistant",
            text:
              resolvedText ||
              "Le Support PrépaSciences est momentanément très sollicité. Réessaie dans quelques secondes.",
            resources: finalResources,
            pageHits: finalPageHits,
            escalation: finalEscalation,
            escalationState: finalEscalation ? "idle" : undefined,
            isError: !resolvedText,
          };

          const finalMessages = [...withUserMessages, completedMsg];
          setMessages(finalMessages);
          setStreamingMsgId(null);
          if (resolvedText) {
            persistThreadUpdate(finalMessages, {
              threadId: currentTid,
              resourcesHint: finalResources,
            });
          }
          return;
        }

        // Cas 2 : Réponse JSON classique (erreur 401/403/429/400 ou fallback sans clé)
        const data = (await res.json().catch(() => ({}))) as AiChatResponse;

        if (!res.ok || !data.success) {
          const fallbackErr =
            res.status === 401
              ? "Ta session a expiré. Reconnecte-toi pour continuer sur le Support PrépaSciences."
              : "Le Support PrépaSciences est momentanément très sollicité. Réessaie dans quelques secondes ou contacte directement ton professeur via le bouton « Professeur ».";
          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: "assistant",
              text: data.error || fallbackErr,
              resources: data.resources,
              escalation: data.escalation,
              escalationState: data.escalation ? "idle" : undefined,
              isError: true,
            },
          ]);
          return;
        }

        const assistantMsg: ChatMessageItem = {
          id: streamMsgId,
          role: "assistant",
          text: data.reply || "",
          resources: data.resources,
          pageHits: data.pageHits,
          escalation: data.escalation,
          escalationState: data.escalation ? "idle" : undefined,
        };

        const finalMessages = [...withUserMessages, assistantMsg];
        setMessages(finalMessages);
        persistThreadUpdate(finalMessages, {
          threadId: currentTid,
          resourcesHint: data.resources,
        });
      } catch {
        setStreamingMsgId(null);
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== streamMsgId || m.text.length > 0),
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            text: "Erreur réseau. Vérifie ta connexion Internet puis réessaie.",
            isError: true,
          },
        ]);
      } finally {
        setIsSending(false);
        setStreamingMsgId(null);
      }
    },
    [
      activeChapterContext,
      inputValue,
      isSending,
      messages,
      pathname,
      pendingImage,
      persistThreadUpdate,
      triggerMessageEscalation,
    ]
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (e.nativeEvent.isComposing || e.keyCode === 229) {
        return;
      }
      formRef.current?.requestSubmit();
    }
  };

  /**
   * Ouvre l'écran recommandé ET, si la ressource désigne un document précis
   * (TD, corrigé, fiche, séance), le PDF s'ouvre directement dans la page
   * concernée via la visionneuse intégrée (lecture seule).
   */
  const handleResourceClick = (res: AiResourceRecommendation, page?: number) => {
    void closeDialog();
    const separator = res.href.includes("?") ? "&" : "?";
    const targetPage = page ?? res.openDoc?.page;
    const docParams = `${res.openDoc
      ? `&doc=${res.openDoc.kinds[0]}${res.openDoc.targetId ? `&docId=${encodeURIComponent(res.openDoc.targetId)}` : ""}`
      : ""}${targetPage ? `&page=${targetPage}` : ""}`;
    // Jeton de focus : rejoue la mise en évidence + l'ouverture du document
    const docToken = getDocFocusToken();
    router.push(`${res.href}${separator}focus=${docToken}${docParams}`);
  };

  const mathsThreadsCount = useMemo(
    () => threads.filter((t) => t.pole === "maths").length,
    [threads]
  );
  const pcThreadsCount = useMemo(
    () => threads.filter((t) => t.pole === "pc").length,
    [threads]
  );
  const filteredThreads = useMemo(
    () =>
      historyFilter === "all"
        ? threads
        : threads.filter((t) => t.pole === historyFilter),
    [threads, historyFilter]
  );

  if (isHiddenRoute) return null;

  const isAuthorized = Boolean(status?.authorized);
  const isPendingStudent =
    status?.authenticated && status?.userStatus === "pending";
  const isStaff = status?.userRole === "admin" || status?.userRole === "teacher";
  const closedByProps = { closedby: "any" } as Record<string, string>;

  return (
    <>
      {/* ── DOCK FLOTTANT BAS-DROITE ── */}
      <div className="ps-ai-dock flex flex-col items-end pointer-events-none">
        {showCallout && !isOpen && (
          <div className="hidden lg:flex items-start gap-2.5 mb-3 max-w-[248px] rounded-2xl rounded-br-sm bg-white/95 dark:bg-[#10172A]/95 backdrop-blur-xl border border-indigo-200/70 dark:border-purple-500/30 shadow-[0_14px_36px_rgba(22,42,74,0.16)] px-3.5 py-2.5 pointer-events-auto ps-ai-callout-enter">
            <button
              type="button"
              onClick={openDialog}
              className="text-left flex-1 min-w-0 cursor-pointer group"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5B21B6] dark:text-[#E3C789]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Support PrépaSciences</span>
              </div>
              <p className="text-[12px] font-semibold text-slate-800 dark:text-slate-100 leading-snug mt-0.5 group-hover:text-[#5B21B6] dark:group-hover:text-purple-300 transition-colors">
                Une question en Maths ou PC ?
              </p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                Écris ou envoie une photo d&apos;exercice
              </p>
            </button>
            <button
              type="button"
              onClick={dismissCallout}
              aria-label="Masquer ce message"
              className="p-1 -mr-1 -mt-0.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="relative flex items-center group pointer-events-auto">
          {!showCallout && (
            <div
              aria-hidden="true"
              className="hidden sm:flex items-center gap-2 absolute bottom-full right-0 mb-2.5 px-3.5 py-2 rounded-full bg-[#162A4A]/95 dark:bg-[#0E1525]/95 text-white border border-white/15 shadow-[0_10px_28px_rgba(22,42,74,0.32)] backdrop-blur-md whitespace-nowrap pointer-events-none opacity-0 translate-y-1.5 scale-95 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:translate-y-0 group-focus-within:scale-100 transition-all duration-200"
            >
              <span className="font-display font-bold text-xs tracking-tight text-white">
                Support PrépaSciences
              </span>
              <span className="h-3 w-px bg-white/20" />
              <span className="text-[11px] font-medium text-[#E3C789]">
                Maths &amp; PC
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={openDialog}
            aria-label="Ouvrir le Support PrépaSciences (Maths & Physique-Chimie)"
            aria-expanded={isOpen}
            className="ps-ai-orb-float relative w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-full flex items-center justify-center bg-gradient-to-br from-[#162A4A] via-[#341D74] to-[#5B21B6] border border-[#E3C789]/45 shadow-[0_12px_32px_rgba(22,42,74,0.42),0_0_0_4px_rgba(91,33,182,0.12)] hover:shadow-[0_16px_40px_rgba(91,33,182,0.52),0_0_0_5px_rgba(227,199,137,0.28)] hover:scale-[1.06] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#5B21B6] transition-all duration-200 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="ps-ai-halo pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-tr from-[#5B21B6]/35 via-[#E3C789]/25 to-[#162A4A]/30 blur-md -z-10"
            />

            <AiTutorAvatar
              size="lg"
              className="w-[42px] h-[42px] sm:w-[46px] sm:h-[46px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
            />

            {unreadProfCount > 0 ? (
              <span
                aria-label={`${unreadProfCount} nouvelle réponse du professeur`}
                className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[10.5px] font-black flex items-center justify-center ring-2 ring-white dark:ring-[#162A4A] shadow-md animate-bounce"
              >
                {unreadProfCount}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="absolute top-0.5 right-0.5 flex h-3.5 w-3.5 items-center justify-center"
              >
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-2 ring-[#162A4A]" />
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── TIROIR NATIF <dialog> — Ambiance apaisante, épurée et harmonique ── */}
      <dialog
        ref={dialogRef}
        {...closedByProps}
        aria-labelledby={titleId}
        onClose={() => {
          if (dialogRef.current) {
            dialogRef.current.returnValue = "";
            dialogRef.current.removeAttribute("data-closing");
          }
          if (isOpen) {
            setIsOpen(false);
          }
        }}
        className="ps-ai-dialog"
      >
        <div className="relative flex flex-col h-full w-full bg-gradient-to-b from-[#F2EFFA] via-[#F6F4FB] to-[#ECE7F8] dark:from-[#0A0F1F] dark:via-[#0E1428] dark:to-[#13142C] text-slate-900 dark:text-slate-100 shadow-2xl border-l border-indigo-200/70 dark:border-indigo-500/20 overflow-hidden">
          {/* Halos doux d'ambiance */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#5B21B6]/10 dark:bg-[#5B21B6]/18 blur-3xl" />
            <div className="absolute bottom-16 -left-24 w-64 h-64 rounded-full bg-[#C6A15B]/12 dark:bg-[#C6A15B]/10 blur-3xl" />
          </div>

          {/* ── EN-TÊTE ÉPURÉ ── */}
          <header className="relative z-10 shrink-0 px-3.5 sm:px-4 py-3.5 bg-gradient-to-r from-[#162A4A] via-[#2B1F63] to-[#4C1D95] text-white border-b border-white/10 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative w-9 h-9 rounded-2xl bg-white/10 border border-[#E3C789]/35 flex items-center justify-center shrink-0 shadow-inner">
                  <AiTutorAvatar size="md" thinking={isSending} className="w-8 h-8" />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#162A4A]"
                  />
                </div>
                <div className="min-w-0">
                  <h1
                    id={titleId}
                    className="font-display text-[14.5px] sm:text-[15.5px] font-extrabold tracking-tight truncate"
                  >
                    Support PrépaSciences
                  </h1>
                  <p className="text-[10.5px] text-purple-100/80 truncate">
                    Maths &amp; Physique-Chimie · CPGE
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {isAuthorized && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveView((v) => (v === "history" ? "chat" : "history"))
                      }
                      aria-expanded={activeView === "history"}
                      title="Historique des discussions (Maths & PC · synchronisé PC & mobile)"
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                        activeView === "history"
                          ? "bg-white text-[#162A4A] border-white shadow-xs"
                          : "bg-white/10 hover:bg-white/20 text-white border-white/18"
                      }`}
                    >
                      <History className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden sm:inline">Discussions</span>
                      {threads.length > 0 && (
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[9.5px] font-extrabold tabular-nums ${
                            activeView === "history"
                              ? "bg-[#5B21B6] text-white"
                              : "bg-white/20 text-[#E3C789]"
                          }`}
                        >
                          {threads.length}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfPanelPole(
                          activeChapterContext?.pole ||
                            (pathname.startsWith("/eddams") ? "pc" : "maths")
                        );
                        setProfPanelFeedback(null);
                        setActiveView((v) => (v === "professor" ? "chat" : "professor"));
                      }}
                      aria-expanded={activeView === "professor"}
                      title="Écrire ou envoyer une photo directement à un professeur"
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                        activeView === "professor"
                          ? "bg-[#E3C789] text-[#162A4A] border-[#E3C789] shadow-xs"
                          : "bg-white/10 hover:bg-white/20 text-white border-white/18"
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden sm:inline">Professeur</span>
                      <span className="sm:hidden">Prof</span>
                    </button>

                    {messages.length > 0 && (
                      <button
                        type="button"
                        onClick={startNewDiscussion}
                        title="Nouvelle discussion (la précédente reste sauvegardée)"
                        aria-label="Nouvelle discussion"
                        className="p-1.5 rounded-xl text-purple-100/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={() => void closeDialog()}
                  aria-label="Fermer le Support PrépaSciences"
                  className="p-1.5 rounded-xl text-purple-100/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          </header>

          {isStaff && status && !status.providers.anyConfigured && (
            <div className="relative z-10 shrink-0 px-4 py-2.5 bg-amber-50/90 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-500/30 text-[11.5px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>Configuration requise :</strong> ajoute{" "}
                <code className="font-mono font-bold">GEMINI_API_KEY</code> et/ou{" "}
                <code className="font-mono font-bold">GROQ_API_KEY</code> dans Vercel.
              </div>
            </div>
          )}

          {/* ── ZONE PRINCIPALE ── */}
          <div className="ps-ai-scroll relative z-10 flex-1 overflow-y-auto px-4 sm:px-5 py-5 space-y-4">
            {statusLoading && !status ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 gap-3 text-sm">
                <AiTutorAvatar size="lg" thinking />
                <span>Chargement du Support PrépaSciences...</span>
              </div>
            ) : !isAuthorized ? (
              /* Vue Invité ou Compte en attente */
              <div className="h-full flex flex-col justify-center items-center text-center max-w-sm mx-auto space-y-5 py-6">
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#162A4A] via-[#341D74] to-[#5B21B6] border border-[#E3C789]/40 flex items-center justify-center shadow-lg">
                  <AiTutorAvatar size="lg" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    {isPendingStudent
                      ? "Compte en attente de validation"
                      : "Support PrépaSciences réservé aux inscrits"}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isPendingStudent
                      ? "Dès que ton professeur aura validé ton compte, tu pourras poser tes questions (texte ou photo) et échanger directement avec l'équipe PrépaSciences."
                      : "Connecte-toi avec ton compte PrépaSciences (Offre Maths, Offre PC ou Pack Intégral) pour accéder au support continu en Mathématiques et Physique-Chimie."}
                  </p>
                </div>

                <div className="w-full space-y-2.5">
                  {!status?.authenticated ? (
                    <>
                      <Link
                        href="/connexion"
                        onClick={() => void closeDialog()}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#162A4A] hover:bg-[#223E6B] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
                      >
                        <span>Se connecter</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href="/inscription"
                        onClick={() => void closeDialog()}
                        className="w-full py-2.5 px-4 rounded-xl bg-white/85 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-indigo-200/70 dark:border-slate-700 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>Créer un compte étudiant</span>
                      </Link>
                    </>
                  ) : (
                    <a
                      href="https://wa.me/212721729799?text=Bonjour%20Professeur,%20je%20souhaite%20activer%20mon%20compte%20Pr%C3%A9paSciences."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Activer mon compte sur WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <div className="w-full pt-4 border-t border-indigo-200/60 dark:border-slate-800 grid grid-cols-2 gap-2.5 text-left">
                  <button
                    type="button"
                    onClick={() => handleResourceClick({ href: "/eddams?rubrique=cours" } as AiResourceRecommendation)}
                    className="p-3 rounded-xl bg-white/80 dark:bg-[#0E1525]/85 backdrop-blur-sm border border-indigo-200/60 dark:border-slate-800 hover:border-[#5B21B6] transition-colors cursor-pointer"
                  >
                    <Atom className="w-4 h-4 text-[#5B21B6] dark:text-purple-400 mb-1" />
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Pôle PC
                    </div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                      Cours, TDs &amp; Concours
                    </div>
                  </button>
                  <a
                    href="https://quiz.anasskhadir.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-white/80 dark:bg-[#0E1525]/85 backdrop-blur-sm border border-indigo-200/60 dark:border-slate-800 hover:border-[#C6A15B] transition-colors"
                  >
                    <BookOpen className="w-4 h-4 text-[#9A7828] dark:text-[#E3C789] mb-1" />
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Pôle Maths
                    </div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                      quiz.anasskhadir.com
                    </div>
                  </a>
                </div>
              </div>
            ) : activeView === "history" ? (
              /* ── VUE HISTORIQUE DES DISCUSSIONS (SÉPARÉE MATHS & PC + SYNC CLOUD) ── */
              <div className="space-y-4 animate-fadeIn pb-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveView("chat")}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4C1D95] dark:text-purple-300 hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Retour à la discussion</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {cloudSynced && (
                      <span
                        title="Tes discussions sont synchronisées sur tous tes appareils (PC & mobile)"
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-500/30 px-2 py-0.5 rounded-full"
                      >
                        <Cloud className="w-3 h-3" />
                        <span>PC &amp; mobile</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={startNewDiscussion}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#162A4A] hover:bg-[#223E6B] text-white text-[11px] font-bold shadow-2xs transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Nouvelle</span>
                    </button>
                  </div>
                </div>

                {/* Onglets Maths / Physique-Chimie */}
                <div
                  role="tablist"
                  aria-label="Filtrer l'historique par matière"
                  className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white/75 dark:bg-[#11182C]/80 backdrop-blur-md border border-indigo-200/60 dark:border-slate-800 shadow-2xs"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={historyFilter === "all"}
                    onClick={() => setHistoryFilter("all")}
                    className={`py-2 px-2 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer ${
                      historyFilter === "all"
                        ? "bg-[#162A4A] text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-300 hover:bg-indigo-50/70 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    Toutes ({threads.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={historyFilter === "maths"}
                    onClick={() => setHistoryFilter("maths")}
                    className={`py-2 px-2 rounded-xl text-[11.5px] font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      historyFilter === "maths"
                        ? "bg-[#C6A15B] text-[#162A4A] shadow-xs"
                        : "text-[#7D601E] dark:text-[#E3C789] hover:bg-[#F8F3E6]/80 dark:hover:bg-amber-950/40"
                    }`}
                  >
                    <BookOpen className="w-3 h-3 shrink-0" />
                    <span>Maths ({mathsThreadsCount})</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={historyFilter === "pc"}
                    onClick={() => setHistoryFilter("pc")}
                    className={`py-2 px-2 rounded-xl text-[11.5px] font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      historyFilter === "pc"
                        ? "bg-[#5B21B6] text-white shadow-xs"
                        : "text-[#5B21B6] dark:text-purple-300 hover:bg-[#F3EEFD]/80 dark:hover:bg-purple-950/40"
                    }`}
                  >
                    <Atom className="w-3 h-3 shrink-0" />
                    <span>PC ({pcThreadsCount})</span>
                  </button>
                </div>

                {filteredThreads.length === 0 ? (
                  <div className="rounded-2xl p-8 bg-white/75 dark:bg-[#11182C]/75 border border-dashed border-indigo-200/80 dark:border-slate-800 text-center space-y-2">
                    <MessageSquareText className="w-7 h-7 text-slate-400 mx-auto" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {historyFilter === "maths"
                        ? "Aucune discussion de Mathématiques enregistrée"
                        : historyFilter === "pc"
                        ? "Aucune discussion de Physique-Chimie enregistrée"
                        : "Aucune discussion enregistrée pour le moment"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tes échanges (et les réponses de tes professeurs) sont automatiquement synchronisés sur PC et mobile.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredThreads.map((thread) => {
                      const isCurrent = thread.id === activeThreadId;
                      const isMaths = thread.pole === "maths";
                      const lastMsg = thread.messages[thread.messages.length - 1];
                      const preview = (lastMsg?.text || "")
                        .replace(/\s+/g, " ")
                        .slice(0, 95);

                      return (
                        <div
                          key={thread.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => openSavedThread(thread)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              openSavedThread(thread);
                            }
                          }}
                          className={`group rounded-2xl p-3.5 transition-all cursor-pointer border backdrop-blur-md ${
                            isCurrent
                              ? "bg-white/95 dark:bg-[#161E35] border-[#5B21B6] ring-2 ring-[#5B21B6]/20 shadow-sm"
                              : "bg-white/78 dark:bg-[#11182C]/78 border-indigo-200/60 dark:border-slate-800 hover:border-[#5B21B6]/55 hover:bg-white/95 dark:hover:bg-[#141D33]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isMaths
                                    ? "bg-[#F8F3E6] text-[#7D601E] dark:bg-amber-950/60 dark:text-[#E3C789]"
                                    : "bg-[#F3EEFD] text-[#5B21B6] dark:bg-purple-950/60 dark:text-purple-200"
                                }`}
                              >
                                {isMaths ? (
                                  <BookOpen className="w-2.5 h-2.5" />
                                ) : (
                                  <Atom className="w-2.5 h-2.5" />
                                )}
                                <span>{isMaths ? "Maths" : "PC"}</span>
                              </span>

                              {thread.hasProfessorReply && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#162A4A] text-[#E3C789] text-[9.5px] font-bold">
                                  <GraduationCap className="w-2.5 h-2.5" />
                                  <span>Réponse Prof</span>
                                </span>
                              )}

                              {isCurrent && (
                                <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-bold">
                                  Ouverte
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <span className="text-[10px] font-mono text-slate-400">
                                {formatThreadDate(thread.updatedAt)}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => deleteSavedThread(thread.id, e)}
                                aria-label="Supprimer cette discussion"
                                title="Supprimer cette discussion"
                                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <h3 className="mt-1.5 font-display text-[13px] font-bold text-[#162A4A] dark:text-white line-clamp-1 group-hover:text-[#5B21B6] dark:group-hover:text-purple-300 transition-colors">
                            {thread.title}
                          </h3>

                          {preview && (
                            <p className="mt-0.5 text-[11.5px] text-slate-500 dark:text-slate-400 line-clamp-1">
                              {preview}
                              {(lastMsg?.text || "").length > 95 ? "…" : ""}
                            </p>
                          )}

                          <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                            <span>
                              {thread.messages.length} message
                              {thread.messages.length > 1 ? "s" : ""}
                            </span>
                            <span className="text-[#5B21B6] dark:text-[#E3C789] font-sans font-semibold">
                              Continuer →
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : activeView === "professor" ? (
              /* ── VUE DÉDIÉE "CONTACTER UN PROFESSEUR" ── */
              <form
                onSubmit={handleProfPanelSubmit}
                className="space-y-4 animate-fadeIn pb-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveView("chat")}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4C1D95] dark:text-purple-300 hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Retour à la discussion</span>
                  </button>
                  <span className="text-[10.5px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                    Lien direct Professeurs
                  </span>
                </div>

                <div className="rounded-2xl p-4 bg-gradient-to-br from-[#162A4A] via-[#2B205E] to-[#4C1D95] text-white shadow-md border border-white/10">
                  <div className="flex items-center gap-2 text-[#E3C789] text-[11px] font-bold uppercase tracking-wider">
                    <GraduationCap className="w-4 h-4" />
                    <span>Échange direct avec vos enseignants</span>
                  </div>
                  <p className="text-xs text-purple-100/90 leading-relaxed mt-1.5">
                    Envoie ton essai, une photo de ta copie ou signale un souci. Ton professeur te répondra directement ici dans ta discussion.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 px-1">
                    1. Choisis ton professeur
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setProfPanelPole("maths")}
                      className={`group relative rounded-2xl p-3.5 text-left transition-all cursor-pointer border backdrop-blur-md ${
                        profPanelPole === "maths"
                          ? "bg-gradient-to-br from-[#FFFDF7] to-[#F7EEDB] dark:from-[#1D1B2E] dark:to-[#272038] border-[#C6A15B] ring-2 ring-[#C6A15B]/35 shadow-md"
                          : "bg-white/75 dark:bg-[#11182C]/75 border-indigo-200/60 dark:border-slate-800 hover:border-[#C6A15B]/60"
                      }`}
                    >
                      <div className="flex flex-col items-center text-center gap-2">
                        <div
                          className={`relative w-14 h-14 rounded-2xl overflow-hidden border-2 shadow-sm transition-transform group-hover:scale-105 ${
                            profPanelPole === "maths"
                              ? "border-[#C6A15B]"
                              : "border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/anas-khadir.webp"
                            alt="Pr. Anass Khadir"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div>
                          <div className="font-display text-[13px] font-extrabold text-[#162A4A] dark:text-white leading-tight">
                            Pr. Anass Khadir
                          </div>
                          <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-[#F8F3E6] dark:bg-amber-950/60 text-[#7D601E] dark:text-[#E3C789] text-[10px] font-bold">
                            <BookOpen className="w-2.5 h-2.5" />
                            <span>Mathématiques</span>
                          </div>
                        </div>
                      </div>
                      {profPanelPole === "maths" && (
                        <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#C6A15B] text-white flex items-center justify-center shadow-xs">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setProfPanelPole("pc")}
                      className={`group relative rounded-2xl p-3.5 text-left transition-all cursor-pointer border backdrop-blur-md ${
                        profPanelPole === "pc"
                          ? "bg-gradient-to-br from-[#FDFBFF] to-[#EFE8FD] dark:from-[#171630] dark:to-[#221942] border-[#5B21B6] ring-2 ring-[#5B21B6]/30 shadow-md"
                          : "bg-white/75 dark:bg-[#11182C]/75 border-indigo-200/60 dark:border-slate-800 hover:border-[#5B21B6]/60"
                      }`}
                    >
                      <div className="flex flex-col items-center text-center gap-2">
                        <div
                          className={`relative w-14 h-14 rounded-2xl overflow-hidden border-2 shadow-sm transition-transform group-hover:scale-105 ${
                            profPanelPole === "pc"
                              ? "border-[#5B21B6]"
                              : "border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/hassan-eddams.webp"
                            alt="Pr. Hassan Eddams"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div>
                          <div className="font-display text-[13px] font-extrabold text-[#162A4A] dark:text-white leading-tight">
                            Pr. Hassan Eddams
                          </div>
                          <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-[#F3EEFD] dark:bg-purple-950/60 text-[#5B21B6] dark:text-purple-200 text-[10px] font-bold">
                            <Atom className="w-2.5 h-2.5" />
                            <span>Physique-Chimie</span>
                          </div>
                        </div>
                      </div>
                      {profPanelPole === "pc" && (
                        <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#5B21B6] text-white flex items-center justify-center shadow-xs">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 px-1">
                    2. Objet de ton message
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "essai", label: "Mon essai", icon: FileCheck2 },
                        { id: "blocage", label: "Blocage exo", icon: HelpCircle },
                        { id: "probleme", label: "Problème", icon: AlertTriangle },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const active = profPanelReason === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setProfPanelReason(opt.id)}
                          className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                            active
                              ? "bg-[#162A4A] text-white border-[#162A4A] shadow-sm"
                              : "bg-white/75 dark:bg-[#11182C]/75 text-slate-600 dark:text-slate-300 border-indigo-200/60 dark:border-slate-800 hover:border-[#5B21B6]/50"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 px-1">
                    3. Ton message ou photo d&apos;exercice
                  </span>

                  <div className="rounded-2xl p-3 bg-white/80 dark:bg-[#11182C]/85 backdrop-blur-md border border-indigo-200/70 dark:border-slate-800 space-y-2.5 shadow-2xs">
                    {profPanelImage && (
                      <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#F4F1FA] dark:bg-slate-900 border border-indigo-200/70 dark:border-slate-700">
                        <div className="flex items-center gap-2 min-w-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={profPanelImage.previewUrl}
                            alt="Photo de ton essai"
                            className="w-10 h-10 rounded-lg object-cover border border-indigo-200/60 shrink-0"
                          />
                          <span className="text-xs text-slate-700 dark:text-slate-200 truncate">
                            {profPanelImage.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProfPanelImage(null)}
                          aria-label="Retirer la photo"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <textarea
                      value={profPanelMessage}
                      onChange={(e) => setProfPanelMessage(e.target.value)}
                      rows={4}
                      placeholder={
                        profPanelReason === "probleme"
                          ? "Décris le problème rencontré (PDF, chapitre, accès...) pour qu'on le règle rapidement..."
                          : "Explique où tu bloques ou décris ton essai (tu peux aussi joindre une photo de ton brouillon)..."
                      }
                      className="w-full rounded-xl border border-indigo-100 dark:border-slate-800 bg-[#FAF8FF]/80 dark:bg-[#0B1120] px-3.5 py-2.5 text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#5B21B6] resize-none leading-relaxed"
                    />

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <input
                        ref={profFileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleProfImagePick}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => profFileInputRef.current?.click()}
                        disabled={profPanelSending}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200/80 dark:border-slate-700 bg-[#F5F2FB] dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#5B21B6] hover:text-[#5B21B6] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Joindre une photo</span>
                      </button>

                      <button
                        type="submit"
                        disabled={
                          profPanelSending ||
                          (!profPanelMessage.trim() && !profPanelImage)
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#162A4A] to-[#5B21B6] hover:from-[#1E3760] hover:to-[#4C1D95] text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50"
                      >
                        {profPanelSending ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Envoi...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Envoyer au professeur</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {profPanelFeedback && (
                  <div
                    className={`rounded-xl p-3 text-xs font-medium flex items-start gap-2 border ${
                      profPanelFeedback.type === "success"
                        ? "bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-200"
                        : "bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-200"
                    }`}
                  >
                    {profPanelFeedback.type === "success" ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                    )}
                    <span>{profPanelFeedback.text}</span>
                  </div>
                )}
              </form>
            ) : messages.length === 0 ? (
              /* ── ÉCRAN D'ACCUEIL ÉPURÉ & RELAXANT ── */
              <div className="h-full flex flex-col items-center justify-center text-center max-w-xs mx-auto space-y-5 py-6">
                <div className="relative w-16 h-16 rounded-3xl bg-gradient-to-br from-[#162A4A] via-[#341D74] to-[#5B21B6] border border-[#E3C789]/45 flex items-center justify-center shadow-[0_14px_34px_rgba(91,33,182,0.22)]">
                  <AiTutorAvatar size="lg" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-lg font-extrabold text-[#162A4A] dark:text-white tracking-tight">
                    Bonjour {status?.userName || "Étudiant"}
                  </h2>
                  <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeChapterContext ? (
                      <>
                        Je suis prêt à t&apos;aider sur le chapitre{" "}
                        <strong className="text-[#4C1D95] dark:text-[#E3C789]">
                          {activeChapterContext.title}
                        </strong>
                        . Pose ta question ci-dessous.
                      </>
                    ) : (
                      <>
                        Pose une question de cours, colle un énoncé ou envoie la{" "}
                        <strong className="text-[#4C1D95] dark:text-[#E3C789]">
                          photo d&apos;un exercice
                        </strong>{" "}
                        en Mathématiques ou Physique-Chimie.
                      </>
                    )}
                  </p>
                </div>

                {threads.length > 0 && !activeChapterContext && (
                  <button
                    type="button"
                    onClick={() => setActiveView("history")}
                    className="w-full rounded-2xl px-3.5 py-2.5 bg-white/80 dark:bg-[#11182C]/80 backdrop-blur-md border border-indigo-200/70 dark:border-indigo-500/25 hover:border-[#5B21B6] flex items-center justify-between gap-2 text-left transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-[#F3EEFD] dark:bg-purple-950/60 text-[#5B21B6] dark:text-[#E3C789] flex items-center justify-center shrink-0">
                        <History className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#162A4A] dark:text-white truncate">
                          Reprendre une discussion
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                          {mathsThreadsCount} Maths · {pcThreadsCount} Physique-Chimie
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#5B21B6] dark:text-[#E3C789] shrink-0" />
                  </button>
                )}

                <div className="w-full rounded-2xl p-3.5 bg-white/75 dark:bg-[#11182C]/75 backdrop-blur-md border border-indigo-200/60 dark:border-indigo-500/20 text-left space-y-2 shadow-2xs">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#162A4A] dark:text-white">
                    <GraduationCap className="w-4 h-4 text-[#5B21B6] dark:text-[#E3C789] shrink-0" />
                    <span>Besoin d&apos;un professeur directement ?</span>
                  </div>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    Tu peux transmettre ton essai ou signaler un souci à Pr. Anass Khadir ou Pr. Hassan Eddams et recevoir leur réponse ici.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setProfPanelPole(
                        activeChapterContext?.pole ||
                          (pathname.startsWith("/eddams") ? "pc" : "maths")
                      );
                      setProfPanelFeedback(null);
                      setActiveView("professor");
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6] dark:text-[#E3C789] hover:underline cursor-pointer pt-0.5"
                  >
                    <span>Contacter un professeur</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              /* ── FIL DE CONVERSATION HYBRIDE (Streaming + Professeurs + Export PDF) ── */
              <div className="space-y-4">
                {/* Petite barre discrète pour exporter toute la discussion en Fiche PDF */}
                {messages.length >= 2 && !isSending && (
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={handleExportWholeThreadPdf}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 dark:bg-[#11182C]/85 border border-indigo-200/70 dark:border-slate-700 hover:border-[#5B21B6] text-[10.5px] font-semibold text-[#162A4A] dark:text-slate-200 hover:text-[#5B21B6] dark:hover:text-[#E3C789] transition-colors cursor-pointer shadow-2xs"
                    >
                      <FileDown className="w-3 h-3" />
                      <span>PDF journal compact</span>
                    </button>
                  </div>
                )}

                {messages.map((msg) => {
                  const activeEscalationPole =
                    msg.escalationPoleOverride || msg.escalation?.pole || "maths";
                  const isCurrentlyStreaming = msg.id === streamingMsgId;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.role === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`flex items-end gap-2 max-w-[96%] ${
                          msg.role === "user" ? "flex-row-reverse" : "flex-row"
                        }`}
                      >
                        {msg.role === "assistant" && (
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#162A4A] to-[#5B21B6] border border-[#E3C789]/35 flex items-center justify-center shrink-0 mb-0.5 shadow-2xs">
                            <AiTutorAvatar
                              size="sm"
                              thinking={isCurrentlyStreaming}
                              className="w-6 h-6"
                            />
                          </div>
                        )}

                        {msg.role === "professor" && (
                          <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#C6A15B] shrink-0 mb-0.5 shadow-sm bg-slate-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={
                                msg.professorPole === "maths"
                                  ? "/anas-khadir.webp"
                                  : "/hassan-eddams.webp"
                              }
                              alt={msg.professorName || "Professeur PrépaSciences"}
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                        )}

                        <div
                          className={`rounded-2xl px-3.5 py-3 shadow-2xs min-w-0 ${
                            msg.role === "user"
                              ? "bg-gradient-to-br from-[#162A4A] to-[#2B1F63] text-white rounded-br-md shadow-sm"
                              : msg.role === "professor"
                              ? "bg-gradient-to-br from-[#FFFDF7] to-[#F8F3E6]/95 dark:from-[#161C2E] dark:to-[#1E1A2E] border-2 border-[#C6A15B]/75 dark:border-[#E3C789]/50 rounded-bl-md shadow-sm"
                              : msg.isError
                              ? "bg-rose-50/95 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/35 text-rose-900 dark:text-rose-200 rounded-bl-md"
                              : "bg-white/88 dark:bg-[#11182C]/90 backdrop-blur-md border border-indigo-200/55 dark:border-indigo-500/20 rounded-bl-md"
                          }`}
                        >
                          {msg.role === "professor" && (
                            <div className="mb-2 pb-1.5 border-b border-[#C6A15B]/30 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#7D601E] dark:text-[#E3C789]">
                                <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                                <span>{msg.professorName || "Professeur PrépaSciences"}</span>
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-[#162A4A] text-[#E3C789] text-[9.5px] font-bold uppercase tracking-wide shrink-0">
                                Professeur · {msg.professorPole === "maths" ? "Maths" : "PC"}
                              </span>
                            </div>
                          )}

                          {msg.imagePreview &&
                            (msg.role === "professor" ? (
                              <button
                                type="button"
                                onClick={() => setZoomedProfImage(msg.imagePreview!)}
                                className="mb-2 block rounded-lg overflow-hidden border border-[#C6A15B]/45 cursor-zoom-in"
                                title="Agrandir la photo du professeur"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={msg.imagePreview}
                                  alt="Photo de correction du professeur"
                                  className="max-h-52 object-contain bg-white dark:bg-slate-900"
                                />
                              </button>
                            ) : (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={msg.imagePreview}
                                alt="Photo d'exercice envoyée"
                                className="mb-2 max-h-48 rounded-lg border border-white/20 object-contain bg-black/10"
                              />
                            ))}

                          {msg.role === "user" ? (
                            <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
                              {msg.text}
                            </p>
                          ) : isCurrentlyStreaming && !msg.text ? (
                            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 py-0.5">
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5B21B6] dark:text-purple-400" />
                              <span>Rédaction en cours...</span>
                            </div>
                          ) : (
                            <div data-msg-export-id={msg.id}>
                              <MathMarkdown content={msg.text} />
                              {isCurrentlyStreaming && (
                                <span
                                  aria-hidden="true"
                                  className="inline-block w-1.5 h-4 ml-1 align-middle bg-[#5B21B6] dark:bg-[#E3C789] rounded-xs animate-pulse"
                                />
                              )}
                            </div>
                          )}

                          {(msg.role === "assistant" || msg.role === "professor") &&
                            !msg.isError &&
                            !isCurrentlyStreaming && (
                              <div className="mt-2 pt-1.5 border-t border-indigo-100/80 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                                <span>
                                  {msg.role === "professor"
                                    ? "Réponse officielle du professeur"
                                    : "Support PrépaSciences"}
                                </span>
                                <div className="flex items-center gap-1">
                                  {msg.role === "professor" && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProfPanelPole(
                                          msg.professorPole === "maths" ? "maths" : "pc"
                                        );
                                        setProfPanelReason("essai");
                                        setProfPanelFeedback(null);
                                        setActiveView("professor");
                                      }}
                                      className="px-1.5 py-0.5 rounded-md bg-[#F8F3E6] dark:bg-amber-950/60 text-[#7D601E] dark:text-[#E3C789] hover:underline font-sans font-semibold cursor-pointer"
                                    >
                                      Répondre
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleExportSingleMessagePdf(msg)}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md hover:bg-indigo-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-[#5B21B6] dark:hover:text-[#E3C789] transition-colors cursor-pointer"
                                    title="Exporter en PDF journal compact (impression économique)"
                                    aria-label="Exporter cette réponse en PDF journal compact"
                                  >
                                    <FileDown className="w-3 h-3" />
                                    <span>PDF</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleCopyMessage(msg.id, msg.text)}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md hover:bg-indigo-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-[#5B21B6] dark:hover:text-purple-300 transition-colors cursor-pointer"
                                    aria-label="Copier la réponse"
                                  >
                                    {copiedId === msg.id ? (
                                      <>
                                        <Check className="w-3 h-3 text-emerald-500" />
                                        <span className="text-emerald-600 dark:text-emerald-400">
                                          Copié
                                        </span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" />
                                        <span>Copier</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            )}
                        </div>
                      </div>

                      {/* Carte interactive d'envoi automatique au professeur */}
                      {msg.role === "assistant" && msg.escalation && !isCurrentlyStreaming && (
                        <div className="mt-2 pl-9 w-full max-w-[96%]">
                          <div className="rounded-xl p-3 bg-white/80 dark:bg-[#11182C]/85 backdrop-blur-md border border-indigo-200/80 dark:border-purple-500/30 space-y-2.5 shadow-2xs">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#162A4A] dark:text-white">
                              <UserCheck className="w-4 h-4 text-[#5B21B6] dark:text-[#E3C789] shrink-0" />
                              <span>
                                {msg.escalation.reason === "probleme"
                                  ? "Signaler directement au professeur"
                                  : "Transmettre ton essai au professeur"}
                              </span>
                            </div>

                            {msg.escalationState === "sent" ? (
                              <div className="flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-500/30 rounded-lg px-3 py-2">
                                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                                <span>{msg.escalationFeedback}</span>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center gap-1.5 text-[11px]">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMessages((prev) =>
                                        prev.map((m) =>
                                          m.id === msg.id
                                            ? { ...m, escalationPoleOverride: "maths" }
                                            : m
                                        )
                                      )
                                    }
                                    className={`px-2.5 py-1 rounded-full font-semibold border cursor-pointer transition-colors ${
                                      activeEscalationPole === "maths"
                                        ? "bg-[#162A4A] text-white border-[#162A4A]"
                                        : "bg-white/80 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                                    }`}
                                  >
                                    Pr. Anass Khadir (Maths)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMessages((prev) =>
                                        prev.map((m) =>
                                          m.id === msg.id
                                            ? { ...m, escalationPoleOverride: "pc" }
                                            : m
                                        )
                                      )
                                    }
                                    className={`px-2.5 py-1 rounded-full font-semibold border cursor-pointer transition-colors ${
                                      activeEscalationPole === "pc"
                                        ? "bg-[#5B21B6] text-white border-[#5B21B6]"
                                        : "bg-white/80 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                                    }`}
                                  >
                                    Pr. Hassan Eddams (PC)
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  disabled={msg.escalationState === "sending"}
                                  onClick={() => void triggerMessageEscalation(msg)}
                                  className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                                >
                                  {msg.escalationState === "sending" ? (
                                    <>
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      <span>Transmission en cours...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Send className="w-3.5 h-3.5" />
                                      <span>
                                        Oui, envoyer automatiquement à{" "}
                                        {getProfessorDisplayName(activeEscalationPole)}
                                      </span>
                                    </>
                                  )}
                                </button>

                                {msg.escalationState === "error" && msg.escalationFeedback && (
                                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                                    {msg.escalationFeedback}
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Cartes de ressources recommandées */}
                      {msg.role === "assistant" &&
                        !isCurrentlyStreaming &&
                        msg.resources &&
                        msg.resources.length > 0 && (
                          <div className="mt-2 pl-9 w-full max-w-[96%] space-y-1.5">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1 block">
                              Ouvrir directement sur PrépaSciences
                            </span>
                            <div className="grid grid-cols-1 gap-1.5">
                              {msg.resources.map((res: AiResourceRecommendation) => {
                                const isMaths = res.pole === "maths";
                                const isRef = res.kind === "reference";
                                const cardClass =
                                  "flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white/85 dark:bg-[#11182C]/85 backdrop-blur-sm border border-indigo-200/60 dark:border-slate-800 hover:border-[#5B21B6] dark:hover:border-purple-500/60 transition-colors text-left w-full cursor-pointer";

                                const inner = (
                                  <>
                                    <div className="flex items-start gap-2.5 min-w-0">
                                      <span
                                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                          isMaths || isRef
                                            ? "bg-[#F8F3E6] dark:bg-amber-950/60 text-[#9A7828] dark:text-[#E3C789]"
                                            : "bg-[#F3EEFD] dark:bg-purple-950/60 text-[#5B21B6] dark:text-purple-300"
                                        }`}
                                      >
                                        {isMaths || isRef ? (
                                          <BookOpen className="w-3.5 h-3.5" />
                                        ) : (
                                          <Atom className="w-3.5 h-3.5" />
                                        )}
                                      </span>
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                                            {res.title}
                                          </span>
                                          {res.badge && (
                                            <span
                                              className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold shrink-0 ${
                                                isMaths || isRef
                                                  ? "bg-[#F8F3E6] dark:bg-amber-950/60 text-[#7D601E] dark:text-[#E3C789]"
                                                  : "bg-[#F3EEFD] dark:bg-purple-950/60 text-[#5B21B6] dark:text-purple-200"
                                              }`}
                                            >
                                              {res.badge}
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                          {res.subtitle}
                                        </p>
                                      </div>
                                    </div>
                                    {res.isExternal ? (
                                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    ) : (
                                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    )}
                                  </>
                                );

                                if (res.isExternal) {
                                  return (
                                    <a
                                      key={res.id}
                                      href={res.href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={cardClass}
                                    >
                                      {inner}
                                    </a>
                                  );
                                }

                                return (
                                  <button
                                    key={res.id}
                                    type="button"
                                    onClick={() => handleResourceClick(res)}
                                    className={cardClass}
                                  >
                                    {inner}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                      {/* Pages précises contenant la notion (recherche dans le PDF) */}
                      {msg.role === "assistant" &&
                        !isCurrentlyStreaming &&
                        msg.pageHits &&
                        msg.pageHits.length > 0 && (
                          <div className="mt-2 pl-9 w-full max-w-[96%] space-y-1.5">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1 block">
                              La notion est à ces pages — clic pour ouvrir à la page
                            </span>
                            <div className="grid grid-cols-1 gap-1.5">
                              {msg.pageHits.map((hit: AiPageHit) => (
                                <button
                                  key={hit.id}
                                  type="button"
                                  onClick={() => {
                                    if (hit.resource) handleResourceClick(hit.resource, hit.page);
                                  }}
                                  className="flex items-start justify-between gap-2.5 p-2.5 rounded-xl bg-white/85 dark:bg-[#11182C]/85 backdrop-blur-sm border border-indigo-200/60 dark:border-slate-800 hover:border-[#5B21B6] dark:hover:border-purple-500/60 transition-colors text-left w-full cursor-pointer"
                                >
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 bg-[#F3EEFD] dark:bg-purple-950/60 text-[#5B21B6] dark:text-purple-300">
                                      <FileText className="w-3.5 h-3.5" />
                                    </span>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-[12px] font-semibold text-slate-800 dark:text-slate-100 line-clamp-1">
                                          {hit.docTitle}
                                        </span>
                                        <span className="px-1.5 py-0.5 rounded-md bg-[#5B21B6] text-white text-[10px] font-bold shrink-0">
                                          p. {hit.page}/{hit.totalPages}
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                        {hit.chapterTitle}
                                      </p>
                                      {hit.excerpt && (
                                        <p className="text-[11px] italic text-slate-500 dark:text-slate-400 line-clamp-3 mt-0.5">
                                          « {hit.excerpt} »
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-1" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                  );
                })}

                {isSending && !streamingMsgId && (
                  <div className="flex items-end gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#162A4A] to-[#5B21B6] border border-[#E3C789]/35 flex items-center justify-center shrink-0 mb-0.5 shadow-2xs">
                      <AiTutorAvatar size="sm" thinking className="w-6 h-6" />
                    </div>
                    <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white/85 dark:bg-[#11182C]/90 backdrop-blur-md border border-indigo-200/55 dark:border-indigo-500/20 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5B21B6] dark:text-purple-400" />
                      <span>Réflexion en cours...</span>
                    </div>
                  </div>
                )}

                <div ref={scrollEndRef} />
              </div>
            )}
          </div>

          {/* ── ZONE DE SAISIE (uniquement sur la vue Chat) ── */}
          {isAuthorized && activeView === "chat" && (
            <div className="relative z-10 shrink-0 p-3 sm:p-4 bg-[#F5F2FB]/90 dark:bg-[#0D1326]/92 backdrop-blur-xl border-t border-indigo-200/60 dark:border-indigo-500/20 space-y-2">
              {/* Pastille de chapitre ciblé (quand ouvert depuis un chapitre de /eddams) */}
              {activeChapterContext && (
                <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#162A4A]/10 to-[#5B21B6]/12 dark:from-purple-950/60 dark:to-indigo-950/60 border border-[#5B21B6]/25 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Atom className="w-3.5 h-3.5 text-[#5B21B6] dark:text-[#E3C789] shrink-0" />
                    <span className="font-semibold text-[#162A4A] dark:text-purple-100 truncate">
                      Chapitre : {activeChapterContext.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveChapterContext(null)}
                    aria-label="Retirer le contexte du chapitre"
                    className="p-0.5 rounded-md text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {uploadError && (
                <div className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5 px-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {pendingImage && (
                <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/85 dark:bg-slate-900 border border-indigo-200/70 dark:border-slate-700">
                  <div className="flex items-center gap-2 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pendingImage.previewUrl}
                      alt="Aperçu de l'exercice"
                      className="w-10 h-10 rounded-lg object-cover border border-indigo-200/60 dark:border-slate-700 shrink-0"
                    />
                    <span className="text-xs text-slate-700 dark:text-slate-200 truncate">
                      {pendingImage.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingImage(null)}
                    aria-label="Retirer l'image"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              <form
                ref={formRef}
                onSubmit={handleFormSubmit}
                className="flex items-end gap-2"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImagePick}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSending}
                  title="Joindre une photo d'exercice (JPG, PNG, WebP)"
                  aria-label="Joindre une photo d'exercice"
                  className="shrink-0 w-10 h-10 rounded-xl border border-indigo-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-900 hover:border-[#5B21B6] text-slate-600 dark:text-slate-300 hover:text-[#5B21B6] dark:hover:text-purple-300 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
                >
                  <Camera className="w-4 h-4" />
                </button>

                <div className="flex-1 min-w-0">
                  <label htmlFor={inputId} className="sr-only">
                    Pose ta question de Maths ou Physique-Chimie
                  </label>
                  <textarea
                    ref={textareaRef}
                    id={inputId}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleTextareaKeyDown}
                    rows={1}
                    placeholder={
                      activeChapterContext
                        ? `Pose ta question sur « ${activeChapterContext.title} »...`
                        : "Écris ta question ou colle un énoncé..."
                    }
                    disabled={isSending}
                    className="ps-ai-textarea rounded-xl border border-indigo-200/80 dark:border-slate-700 bg-white/88 dark:bg-slate-900/90 px-3.5 py-2.5 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#5B21B6] dark:focus:border-purple-400 transition-colors resize-none shadow-2xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSending || (!inputValue.trim() && !pendingImage)}
                  aria-label="Envoyer la question"
                  className="shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-[#162A4A] to-[#5B21B6] hover:from-[#1E3760] hover:to-[#4C1D95] text-white flex items-center justify-center shadow-sm transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>

              <p className="text-[10px] text-slate-500/80 dark:text-slate-400 text-center">
                Entrée pour envoyer · Maj+Entrée pour sauter une ligne
              </p>
            </div>
          )}
        </div>

        {/* Aperçu agrandi d'une photo de corrigé envoyée par le professeur */}
        {zoomedProfImage && (
          <div
            onClick={() => setZoomedProfImage(null)}
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setZoomedProfImage(null)}
              aria-label="Fermer l'image"
              className="fixed top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={zoomedProfImage}
              alt="Photo de correction du professeur"
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[88vh] rounded-2xl shadow-2xl border border-white/15 object-contain bg-slate-900"
            />
          </div>
        )}
      </dialog>
    </>
  );
}
