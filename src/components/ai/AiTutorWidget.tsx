"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  X,
  Send,
  Camera,
  Trash2,
  Atom,
  BookOpen,
  Lightbulb,
  CheckCircle2,
  ArrowUpRight,
  ExternalLink,
  Loader2,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  Copy,
  Check,
  Sparkles,
  UserCheck,
  GraduationCap,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { MathMarkdown } from "./MathMarkdown";
import { AiTutorAvatar } from "./AiTutorAvatar";
import {
  AiChatResponse,
  AiChatStatusResponse,
  AiEscalateResponse,
  AiEscalationReason,
  AiEscalationSuggestion,
  AiImageAttachment,
  AiMode,
  AiResourceRecommendation,
  AiStudentRepliesResponse,
  AiSubject,
  ProfessorInboxItem,
} from "@/types/ai";

interface ChatMessageItem {
  id: string;
  role: "user" | "assistant" | "professor";
  text: string;
  imagePreview?: string;
  imageAttachment?: AiImageAttachment;
  hadPhoto?: boolean;
  resources?: AiResourceRecommendation[];
  escalation?: AiEscalationSuggestion;
  escalationPoleOverride?: "maths" | "pc";
  escalationState?: "idle" | "sending" | "sent" | "error";
  escalationFeedback?: string;
  professorName?: string;
  professorPole?: "maths" | "pc";
  professorTime?: string;
  isError?: boolean;
}

const CALLOUT_STORAGE_KEY = "ps_ai_callout_dismissed_v1";

const CONFIRM_YES_REGEX =
  /^(oui+|ouais|yes|ok|okay|d ?accord|vas[- ]?y|envoie[- ]?le?|envoie|oui[,!.\s]+(envoie|transmets|svp|stp|merci|prof|au prof).*)$/i;

const STARTER_PROMPTS: Array<{
  label: string;
  subject: AiSubject;
  prompt: string;
}> = [
  {
    label: "Théorème de Gauss (PC)",
    subject: "pc",
    prompt:
      "Explique-moi la méthode complète pour appliquer le théorème de Gauss en symétrie cylindrique et quels TDs faire sur la plateforme.",
  },
  {
    label: "Diagonalisation d'une matrice (Maths)",
    subject: "maths",
    prompt:
      "Quelle est la méthode rigoureuse pour savoir si une matrice est diagonalisable en CPGE ?",
  },
  {
    label: "Interféromètre de Michelson (Spé PC)",
    subject: "pc",
    prompt:
      "Quelle est la différence entre la configuration en lame d'air et en coin d'air au Michelson, et quels TDs d'optique ondulatoire dois-je réviser ?",
  },
  {
    label: "Intégrales généralisées (Maths)",
    subject: "maths",
    prompt:
      "Quels sont les critères essentiels pour montrer la convergence d'une intégrale généralisée en concours CPGE ?",
  },
];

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

export function AiTutorWidget() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser } = useAuth();

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const titleId = useId();
  const inputId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [showCallout, setShowCallout] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [unreadProfCount, setUnreadProfCount] = useState(0);
  const [zoomedProfImage, setZoomedProfImage] = useState<string | null>(null);
  const [status, setStatus] = useState<AiChatStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const [subject, setSubject] = useState<AiSubject>("auto");
  const [mode, setMode] = useState<AiMode>("guide");
  const [inputValue, setInputValue] = useState("");
  const [pendingImage, setPendingImage] = useState<{
    attachment: AiImageAttachment;
    previewUrl: string;
    name: string;
  } | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Panneau rapide "Contacter un professeur / Signaler un problème"
  const profFileInputRef = useRef<HTMLInputElement | null>(null);
  const [showProfPanel, setShowProfPanel] = useState(false);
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

  // Masquer sur les écrans d'authentification plein écran
  const isHiddenRoute =
    pathname === "/connexion" || pathname === "/inscription";

  // Sur /espace-candidats, on garde la bulle d'accroche masquée pour ne jamais couvrir les deux grandes cartes
  const allowCalloutOnRoute = pathname === "/" || pathname.startsWith("/eddams");

  const dismissCallout = useCallback(() => {
    setShowCallout(false);
    try {
      sessionStorage.setItem(CALLOUT_STORAGE_KEY, "1");
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  // Afficher la petite bulle d'accueil une seule fois par session (desktop uniquement, non intrusive)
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
      // Ignore transient offline error
    } finally {
      setStatusLoading(false);
    }
  }, []);

  // Fusionne les réponses officielles des professeurs directement dans le fil de conversation IA
  const syncProfessorReplies = useCallback(
    async (markAsRead: boolean) => {
      if (!currentUser) {
        setUnreadProfCount(0);
        return;
      }
      try {
        const res = await fetch("/api/ai/replies", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as AiStudentRepliesResponse;
        if (!data.success) return;

        const items = data.items || [];
        if (items.length > 0) {
          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const additions: ChatMessageItem[] = [];

            for (const inboxItem of items as ProfessorInboxItem[]) {
              const replies = inboxItem.professorReplies || [];
              const hasNewReply = replies.some((r) => !existingIds.has(`prof-${r.id}`));
              if (!hasNewReply) continue;

              // Si le fil ne contient pas encore la question d'origine, on l'insère proprement avant la réponse du prof
              const originId = `origin-${inboxItem.id}`;
              if (
                prev.length === 0 &&
                !existingIds.has(originId) &&
                inboxItem.studentMessage
              ) {
                additions.push({
                  id: originId,
                  role: "user",
                  text: inboxItem.studentMessage,
                  imagePreview: inboxItem.imageDataUrl,
                });
                existingIds.add(originId);
              }

              for (const rep of replies) {
                const msgId = `prof-${rep.id}`;
                if (existingIds.has(msgId)) continue;
                additions.push({
                  id: msgId,
                  role: "professor",
                  text: rep.text,
                  imagePreview: rep.imageDataUrl,
                  professorName: rep.authorName,
                  professorPole: rep.pole,
                  professorTime: rep.createdAt,
                });
                existingIds.add(msgId);
              }
            }

            return additions.length > 0 ? [...prev, ...additions] : prev;
          });
        }

        if (markAsRead && data.unreadCount > 0) {
          setUnreadProfCount(0);
          void fetch("/api/ai/replies", { method: "POST" }).catch(() => {});
        } else if (!markAsRead) {
          setUnreadProfCount(data.unreadCount || 0);
        }
      } catch {
        // Ignore transient offline error
      }
    },
    [currentUser]
  );

  // Vérification légère des réponses professeurs (au montage + toutes les 45s si onglet actif)
  useEffect(() => {
    if (isHiddenRoute || !currentUser) return;
    void syncProfessorReplies(isOpen);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncProfessorReplies(isOpen);
      }
    }, 45000);

    return () => window.clearInterval(interval);
  }, [isHiddenRoute, currentUser, isOpen, syncProfessorReplies]);

  // Fermeture fluide du tiroir (top-layer natif sur Chrome/Edge + fallback data-closing sur Firefox/Safari)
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
      // Ignore if animations API is unavailable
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

  // Synchroniser l'ouverture native du <dialog>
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

  // Recharger le statut quand l'utilisateur connecté change
  useEffect(() => {
    if (isOpen) {
      fetchStatus();
    }
  }, [currentUser?.email, currentUser?.status, isOpen, fetchStatus]);

  // Intercepter la touche Échap (cancel) pour animer la sortie sur Firefox/Safari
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

  // Fallback light-dismiss pour Safari (absence de closedBy natif)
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

  // Défilement fluide vers le dernier message
  useEffect(() => {
    if (messages.length > 0 || isSending) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages.length, isSending]);

  const handleCopyMessage = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard permission errors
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

  // Envoi automatique côté serveur vers le WhatsApp du professeur (sans quitter le site)
  const triggerMessageEscalation = useCallback(
    async (targetMsg: ChatMessageItem, poleOverride?: "maths" | "pc") => {
      if (!targetMsg.escalation || targetMsg.escalationState === "sending" || targetMsg.escalationState === "sent") {
        return;
      }

      const pole = poleOverride || targetMsg.escalationPoleOverride || targetMsg.escalation.pole;
      const reason = targetMsg.escalation.reason;

      // Récupérer le dernier message (et l'éventuelle photo récente) de l'étudiant avant cette réponse IA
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
                      data.error || "Échec de la transmission automatique. Réessaie.",
                  }
                : m
            )
          );
          return;
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === targetMsg.id
              ? {
                  ...m,
                  escalationState: "sent",
                  escalationFeedback:
                    data.message ||
                    `Message transmis automatiquement à ${getProfessorDisplayName(pole)}.`,
                }
              : m
          )
        );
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
    [messages, pathname]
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

  // Envoi manuel depuis le panneau rapide "Contacter un professeur / Signaler un problème"
  const handleProfPanelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profPanelSending || (!profPanelMessage.trim() && !profPanelImage)) return;
    setProfPanelSending(true);
    setProfPanelFeedback(null);

    try {
      const res = await fetch("/api/ai/escalate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pole: profPanelPole,
          reason: profPanelReason,
          studentMessage:
            profPanelMessage.trim() || "Photo d'essai / exercice envoyée au professeur",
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

  const sendMessage = useCallback(
    async (overrideText?: string, overrideSubject?: AiSubject) => {
      if (isSending) return;
      const text = (overrideText !== undefined ? overrideText : inputValue).trim();
      const imgToSend = overrideText !== undefined ? null : pendingImage;

      if (!text && !imgToSend) return;

      // Raccourci naturel : si l'étudiant répond "oui" juste après une proposition d'envoi au professeur,
      // on déclenche automatiquement la transmission WhatsApp sans qu'il quitte la conversation !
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
        setMessages((prev) => [...prev, userConfirmMsg]);
        setInputValue("");
        await triggerMessageEscalation(lastMessage);
        return;
      }

      const activeSubject = overrideSubject || subject;
      if (overrideSubject) setSubject(overrideSubject);

      const userMsg: ChatMessageItem = {
        id: `u-${Date.now()}`,
        role: "user",
        text: text || "Peux-tu analyser cette photo d'exercice et m'aider ?",
        imagePreview: imgToSend?.previewUrl,
        imageAttachment: imgToSend?.attachment,
        hadPhoto: Boolean(imgToSend),
      };

      const historyPayload = messages
        .filter((m) => !m.isError)
        .slice(-8)
        .map((m) => ({
          role: m.role === "user" ? ("user" as const) : ("assistant" as const),
          text:
            m.role === "professor"
              ? `[Réponse officielle de ${m.professorName || "Professeur PrépaSciences"}] : ${m.text}`
              : m.text,
        }));

      setMessages((prev) => [...prev, userMsg]);
      setInputValue("");
      setPendingImage(null);
      setUploadError(null);
      setIsSending(true);

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            subject: activeSubject,
            mode,
            history: historyPayload,
            image: imgToSend?.attachment,
            currentPath: pathname,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as AiChatResponse;

        if (!res.ok || !data.success) {
          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: "assistant",
              text:
                data.error ||
                "Impossible de contacter le Tuteur IA pour le moment. Réessaie dans quelques secondes.",
              resources: data.resources,
              escalation: data.escalation,
              escalationState: data.escalation ? "idle" : undefined,
              isError: true,
            },
          ]);
          return;
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: data.reply || "",
            resources: data.resources,
            escalation: data.escalation,
            escalationState: data.escalation ? "idle" : undefined,
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            text: "Erreur réseau. Vérifie ta connexion Internet puis réessaie.",
            isError: true,
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [inputValue, isSending, messages, mode, pathname, pendingImage, subject, triggerMessageEscalation]
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  // IME-safe Enter-to-submit
  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (e.nativeEvent.isComposing || e.keyCode === 229) {
        return;
      }
      formRef.current?.requestSubmit();
    }
  };

  // Navigation profonde : ouvre exactement le chapitre / TD / annale devant l'étudiant et le signale
  const handleNavigateInternal = (href: string) => {
    void closeDialog();
    const separator = href.includes("?") ? "&" : "?";
    router.push(`${href}${separator}focus=${Date.now()}`);
  };

  if (isHiddenRoute) return null;

  const isAuthorized = Boolean(status?.authorized);
  const isPendingStudent =
    status?.authenticated && status?.userStatus === "pending";
  const isStaff = status?.userRole === "admin" || status?.userRole === "teacher";
  const closedByProps = { closedby: "any" } as Record<string, string>;

  return (
    <>
      {/* ── DOCK FLOTTANT BAS-DROITE (Orbe animé compact + Info-bulle + Accroche discrète) ── */}
      <div className="ps-ai-dock flex flex-col items-end pointer-events-none">
        {/* Bulle d'accueil discrète (1 seule fois par session, desktop uniquement) */}
        {showCallout && !isOpen && (
          <div className="hidden lg:flex items-start gap-2.5 mb-3 max-w-[248px] rounded-2xl rounded-br-sm bg-white/96 dark:bg-[#0E1525]/96 backdrop-blur-xl border border-slate-200/90 dark:border-purple-500/30 shadow-[0_14px_36px_rgba(22,42,74,0.18)] px-3.5 py-2.5 pointer-events-auto ps-ai-callout-enter">
            <button
              type="button"
              onClick={openDialog}
              className="text-left flex-1 min-w-0 cursor-pointer group"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5B21B6] dark:text-[#E3C789]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Tuteur IA · 24/7</span>
              </div>
              <p className="text-[12px] font-semibold text-slate-800 dark:text-slate-100 leading-snug mt-0.5 group-hover:text-[#5B21B6] dark:group-hover:text-purple-300 transition-colors">
                Bloqué sur un exo de Maths ou PC ?
              </p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                Envoie une question ou une photo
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

        {/* Orbe animé compact + étiquette glissante au-dessus au survol */}
        <div className="relative flex items-center group pointer-events-auto">
          {!showCallout && (
            <div
              aria-hidden="true"
              className="hidden sm:flex items-center gap-2 absolute bottom-full right-0 mb-2.5 px-3.5 py-2 rounded-full bg-[#162A4A]/95 dark:bg-[#0E1525]/95 text-white border border-white/15 shadow-[0_10px_28px_rgba(22,42,74,0.32)] backdrop-blur-md whitespace-nowrap pointer-events-none opacity-0 translate-y-1.5 scale-95 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:translate-y-0 group-focus-within:scale-100 transition-all duration-200"
            >
              <span className="font-display font-bold text-xs tracking-tight text-white">
                Tuteur IA
              </span>
              <span className="h-3 w-px bg-white/20" />
              <span className="text-[11px] font-medium text-[#E3C789]">
                Maths &amp; PC
              </span>
            </div>
          )}

          {/* Bouton circulaire iconique avec mascotte SVG animée */}
          <button
            type="button"
            onClick={openDialog}
            aria-label="Ouvrir le Tuteur IA PrépaSciences (Maths & Physique-Chimie)"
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

      {/* ── TIROIR NATIF <dialog> (top-layer, Esc, focus, animations entrée/sortie) ── */}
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
        <div className="flex flex-col h-full w-full bg-white dark:bg-[#0B1222] text-slate-900 dark:text-slate-100 shadow-2xl border-l border-slate-200/90 dark:border-slate-800 overflow-hidden">
          {/* ── EN-TÊTE ── */}
          <header className="shrink-0 px-4 sm:px-5 py-3.5 bg-gradient-to-r from-[#162A4A] via-[#2B1F63] to-[#4C1D95] text-white border-b border-white/10">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-10 h-10 rounded-2xl bg-white/10 border border-[#E3C789]/35 flex items-center justify-center shrink-0 shadow-inner">
                  <AiTutorAvatar size="md" thinking={isSending} className="w-9 h-9" />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#162A4A]"
                  />
                </div>
                <div className="min-w-0">
                  <h1
                    id={titleId}
                    className="font-display text-base font-extrabold tracking-tight truncate"
                  >
                    Tuteur IA PrépaSciences
                  </h1>
                  <p className="text-[11px] text-purple-100/85 truncate">
                    Aide Maths &amp; Physique-Chimie · Cours, TDs &amp; Concours
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([]);
                      setUploadError(null);
                    }}
                    title="Nouvelle conversation"
                    aria-label="Nouvelle conversation"
                    className="p-2 rounded-xl text-purple-100/80 hover:text-white hover:bg-white/12 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void closeDialog()}
                  aria-label="Fermer le Tuteur IA"
                  className="p-2 rounded-xl text-purple-100/85 hover:text-white hover:bg-white/12 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Barre de sélection Matière + Mode pédagogique + Bouton direct Professeur (sans compteur quota) */}
            {isAuthorized && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/12">
                {/* Matière */}
                <div
                  role="group"
                  aria-label="Discipline"
                  className="inline-flex items-center p-0.5 rounded-full bg-black/25 border border-white/12 text-[11px]"
                >
                  {(
                    [
                      { id: "auto", label: "Auto" },
                      { id: "pc", label: "PC" },
                      { id: "maths", label: "Maths" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={subject === opt.id}
                      onClick={() => setSubject(opt.id)}
                      className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                        subject === opt.id
                          ? "bg-white text-[#162A4A] shadow-2xs"
                          : "text-purple-100/85 hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Mode pédagogique */}
                <div
                  role="group"
                  aria-label="Mode d'aide"
                  className="inline-flex items-center p-0.5 rounded-full bg-black/25 border border-white/12 text-[11px]"
                >
                  <button
                    type="button"
                    aria-pressed={mode === "guide"}
                    onClick={() => setMode("guide")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                      mode === "guide"
                        ? "bg-[#E3C789] text-[#162A4A]"
                        : "text-purple-100/85 hover:text-white"
                    }`}
                  >
                    <Lightbulb className="w-3 h-3" />
                    <span>Indice</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === "solution"}
                    onClick={() => setMode("solution")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                      mode === "solution"
                        ? "bg-emerald-400 text-slate-950"
                        : "text-purple-100/85 hover:text-white"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Corrigé</span>
                  </button>
                </div>

                {/* Recours direct au professeur (envoi WhatsApp serveur automatique) */}
                <button
                  type="button"
                  onClick={() => {
                    setProfPanelPole(
                      subject === "maths"
                        ? "maths"
                        : subject === "pc" || pathname.startsWith("/eddams")
                        ? "pc"
                        : "maths"
                    );
                    setProfPanelFeedback(null);
                    setShowProfPanel((v) => !v);
                  }}
                  aria-expanded={showProfPanel}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                    showProfPanel
                      ? "bg-white text-[#162A4A] border-white"
                      : "bg-white/10 hover:bg-white/20 text-purple-50 border-white/15"
                  }`}
                  title="Transmettre un essai ou signaler un problème directement au professeur"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Professeur</span>
                </button>
              </div>
            )}
          </header>

          {/* Panneau direct d'envoi automatique au professeur (Maths / PC) */}
          {isAuthorized && showProfPanel && (
            <form
              onSubmit={handleProfPanelSubmit}
              className="shrink-0 px-4 py-3 bg-[#FAF8FF] dark:bg-[#0F172A] border-b border-purple-200/80 dark:border-purple-500/30 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#162A4A] dark:text-white">
                  Envoyer directement au professeur (sans quitter le site)
                </span>
                <button
                  type="button"
                  onClick={() => setShowProfPanel(false)}
                  aria-label="Fermer le formulaire professeur"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setProfPanelPole("maths")}
                  className={`px-2.5 py-1 rounded-full font-semibold border cursor-pointer transition-colors ${
                    profPanelPole === "maths"
                      ? "bg-[#162A4A] text-white border-[#162A4A]"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  Pr. Anass Khadir (Maths)
                </button>
                <button
                  type="button"
                  onClick={() => setProfPanelPole("pc")}
                  className={`px-2.5 py-1 rounded-full font-semibold border cursor-pointer transition-colors ${
                    profPanelPole === "pc"
                      ? "bg-[#5B21B6] text-white border-[#5B21B6]"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  Pr. Hassan Eddams (PC)
                </button>

                <select
                  value={profPanelReason}
                  onChange={(e) => setProfPanelReason(e.target.value as AiEscalationReason)}
                  aria-label="Motif"
                  className="ml-auto px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-200"
                >
                  <option value="essai">Envoyer mon essai</option>
                  <option value="blocage">Blocage sur un exercice</option>
                  <option value="probleme">Signaler un problème</option>
                </select>
              </div>

              {profPanelImage && (
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={profPanelImage.previewUrl}
                      alt="Photo de ton essai"
                      className="w-8 h-8 rounded object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <span className="text-[11px] text-slate-700 dark:text-slate-200 truncate">
                      {profPanelImage.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProfPanelImage(null)}
                    aria-label="Retirer la photo"
                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-end gap-2">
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
                  title="Joindre une photo de ton essai"
                  aria-label="Joindre une photo de ton essai"
                  className="shrink-0 w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-[#5B21B6] hover:text-[#5B21B6] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <textarea
                  value={profPanelMessage}
                  onChange={(e) => setProfPanelMessage(e.target.value)}
                  rows={2}
                  placeholder="Décris ton essai, ton blocage ou le problème rencontré (photo possible)..."
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#5B21B6] resize-none"
                />
                <button
                  type="submit"
                  disabled={profPanelSending || (!profPanelMessage.trim() && !profPanelImage)}
                  className="shrink-0 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {profPanelSending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>Envoyer</span>
                </button>
              </div>

              {profPanelFeedback && (
                <p
                  className={`text-[11px] font-medium ${
                    profPanelFeedback.type === "success"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {profPanelFeedback.text}
                </p>
              )}
            </form>
          )}

          {/* Bannière info pour Professeur/Admin uniquement si aucune clé IA n'est configurée */}
          {isStaff && status && !status.providers.anyConfigured && (
            <div className="shrink-0 px-4 py-2.5 bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-500/30 text-[11.5px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>Configuration requise :</strong> ajoute{" "}
                <code className="font-mono font-bold">GEMINI_API_KEY</code> et/ou{" "}
                <code className="font-mono font-bold">GROQ_API_KEY</code> dans Vercel.
              </div>
            </div>
          )}

          {/* ── ZONE PRINCIPALE (scrollbar épurée sans flèches Windows) ── */}
          <div className="ps-ai-scroll flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 bg-[#F6F7FA] dark:bg-[#070B14]">
            {statusLoading && !status ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 gap-3 text-sm">
                <AiTutorAvatar size="lg" thinking />
                <span>Chargement du Tuteur IA...</span>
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
                      : "Tuteur IA réservé aux étudiants inscrits"}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isPendingStudent
                      ? "Dès que ton professeur aura validé ton compte, tu pourras résoudre tes exercices (texte ou photo) et être guidé dans les plateformes Maths et Physique-Chimie."
                      : "Connecte-toi avec ton compte PrépaSciences (Offre Maths, Offre PC ou Pack Intégral) pour débloquer l'aide pas à pas sur tes exercices, photos de TD/DS et annales."}
                  </p>
                </div>

                <div className="w-full space-y-2.5">
                  {!status?.authenticated ? (
                    <>
                      <Link
                        href="/connexion"
                        onClick={() => void closeDialog()}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#162A4A] hover:bg-[#223E6B] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>Se connecter</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href="/inscription"
                        onClick={() => void closeDialog()}
                        className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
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

                {/* Accès rapides aux deux plateformes */}
                <div className="w-full pt-4 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-2 text-left">
                  <button
                    type="button"
                    onClick={() => handleNavigateInternal("/eddams?rubrique=cours")}
                    className="p-3 rounded-xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 hover:border-[#5B21B6] transition-colors cursor-pointer"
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
                    className="p-3 rounded-xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 hover:border-[#C6A15B] transition-colors"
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
            ) : messages.length === 0 ? (
              /* Écran d'accueil étudiant connecté */
              <div className="space-y-4 py-2">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 shadow-2xs flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#162A4A] to-[#5B21B6] flex items-center justify-center shrink-0 shadow-sm">
                    <AiTutorAvatar size="md" className="w-9 h-9" />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#5B21B6] dark:text-purple-300">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>Bonjour {status?.userName || "Étudiant"} !</span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      Pose une question de cours, colle un énoncé ou envoie la{" "}
                      <strong>photo d&apos;un exercice</strong> (Maths ou Physique-Chimie). Je
                      t&apos;aide étape par étape, je t&apos;ouvre directement le bon chapitre ou TD
                      et je peux transmettre ton essai à ton professeur si besoin.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 px-1">
                    Exemples rapides
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {STARTER_PROMPTS.map((sp) => (
                      <button
                        key={sp.label}
                        type="button"
                        onClick={() => sendMessage(sp.prompt, sp.subject)}
                        className="text-left p-3 rounded-xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 hover:border-[#5B21B6] dark:hover:border-purple-500/60 shadow-2xs transition-all group cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#5B21B6] dark:group-hover:text-purple-300 transition-colors">
                            {sp.label}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#5B21B6] shrink-0" />
                        </div>
                        <p className="text-[11.5px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                          {sp.prompt}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Fil de conversation */
              <div className="space-y-4">
                {messages.map((msg) => {
                  const activeEscalationPole =
                    msg.escalationPoleOverride || msg.escalation?.pole || "maths";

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
                            <AiTutorAvatar size="sm" className="w-6 h-6" />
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
                              ? "bg-[#162A4A] dark:bg-purple-700 text-white rounded-br-md"
                              : msg.role === "professor"
                              ? "bg-gradient-to-br from-[#FFFDF7] to-[#F8F3E6]/90 dark:from-[#161C2E] dark:to-[#1E1A2E] border-2 border-[#C6A15B]/75 dark:border-[#E3C789]/50 rounded-bl-md shadow-sm"
                              : msg.isError
                              ? "bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/35 text-rose-900 dark:text-rose-200 rounded-bl-md"
                              : "bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 rounded-bl-md"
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

                          {msg.imagePreview && (
                            msg.role === "professor" ? (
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
                            )
                          )}

                          {msg.role === "user" ? (
                            <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
                              {msg.text}
                            </p>
                          ) : (
                            <MathMarkdown content={msg.text} />
                          )}

                          {/* Pied de message (Professeur officiel OU Tuteur PrépaSciences anonyme) */}
                          {(msg.role === "assistant" || msg.role === "professor") && !msg.isError && (
                            <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                              <span>
                                {msg.role === "professor"
                                  ? "Réponse officielle du professeur"
                                  : "Tuteur PrépaSciences"}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {msg.role === "professor" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setProfPanelPole(msg.professorPole === "maths" ? "maths" : "pc");
                                      setProfPanelReason("essai");
                                      setProfPanelFeedback(null);
                                      setShowProfPanel(true);
                                    }}
                                    className="px-1.5 py-0.5 rounded-md bg-[#F8F3E6] dark:bg-amber-950/60 text-[#7D601E] dark:text-[#E3C789] hover:underline font-sans font-semibold cursor-pointer"
                                  >
                                    Répondre au prof
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => void handleCopyMessage(msg.id, msg.text)}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-[#5B21B6] dark:hover:text-purple-300 transition-colors cursor-pointer"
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

                      {/* Carte interactive d'envoi automatique au professeur (Maths / PC) */}
                      {msg.role === "assistant" && msg.escalation && (
                        <div className="mt-2 pl-9 w-full max-w-[96%]">
                          <div className="rounded-xl p-3 bg-gradient-to-br from-[#F8FAFC] to-[#F3EEFD]/60 dark:from-[#0E1525] dark:to-purple-950/30 border border-purple-200/90 dark:border-purple-500/30 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 text-xs font-bold text-[#162A4A] dark:text-white">
                                <UserCheck className="w-4 h-4 text-[#5B21B6] dark:text-[#E3C789] shrink-0" />
                                <span>
                                  {msg.escalation.reason === "probleme"
                                    ? "Signaler directement au professeur"
                                    : "Transmettre ton essai au professeur"}
                                </span>
                              </div>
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
                                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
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
                                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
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

                      {/* Cartes de ressources recommandées (uniquement quand strictement pertinentes, avec ouverture ciblée) */}
                      {msg.role === "assistant" &&
                        msg.resources &&
                        msg.resources.length > 0 && (
                          <div className="mt-2 pl-9 w-full max-w-[96%] space-y-1.5">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1 block">
                              Ouvrir directement sur PrépaSciences
                            </span>
                            <div className="grid grid-cols-1 gap-1.5">
                              {msg.resources.map((res: AiResourceRecommendation) => {
                                const isMaths = res.pole === "maths";
                                const cardClass =
                                  "flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 hover:border-[#5B21B6] dark:hover:border-purple-500/60 transition-colors text-left w-full cursor-pointer";

                                const inner = (
                                  <>
                                    <div className="flex items-start gap-2.5 min-w-0">
                                      <span
                                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                          isMaths
                                            ? "bg-[#F8F3E6] dark:bg-amber-950/60 text-[#9A7828] dark:text-[#E3C789]"
                                            : "bg-[#F3EEFD] dark:bg-purple-950/60 text-[#5B21B6] dark:text-purple-300"
                                        }`}
                                      >
                                        {isMaths ? (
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
                                                isMaths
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
                                    onClick={() => handleNavigateInternal(res.href)}
                                    className={cardClass}
                                  >
                                    {inner}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                    </div>
                  );
                })}

                {isSending && (
                  <div className="flex items-end gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#162A4A] to-[#5B21B6] border border-[#E3C789]/35 flex items-center justify-center shrink-0 mb-0.5 shadow-2xs">
                      <AiTutorAvatar size="sm" thinking className="w-6 h-6" />
                    </div>
                    <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white dark:bg-[#0E1525] border border-slate-200/90 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5B21B6] dark:text-purple-400" />
                      <span>Réflexion en cours...</span>
                    </div>
                  </div>
                )}

                <div ref={scrollEndRef} />
              </div>
            )}
          </div>

          {/* ── ZONE DE SAISIE (étudiant connecté actif / prof / admin) ── */}
          {isAuthorized && (
            <div className="shrink-0 p-3 sm:p-4 bg-white dark:bg-[#0E1525] border-t border-slate-200/90 dark:border-slate-800 space-y-2">
              {uploadError && (
                <div className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5 px-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {pendingImage && (
                <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pendingImage.previewUrl}
                      alt="Aperçu de l'exercice"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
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
                  className="shrink-0 w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-[#5B21B6] text-slate-600 dark:text-slate-300 hover:text-[#5B21B6] dark:hover:text-purple-300 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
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
                    placeholder="Pose ta question ou colle un énoncé (Entrée pour envoyer)..."
                    disabled={isSending}
                    className="ps-ai-textarea rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#5B21B6] dark:focus:border-purple-400 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSending || (!inputValue.trim() && !pendingImage)}
                  aria-label="Envoyer la question"
                  className="shrink-0 w-10 h-10 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>

              <p className="text-[10px] text-slate-400 text-center">
                Entrée pour envoyer · Maj+Entrée pour sauter une ligne · Vérifie toujours les résultats avec ton cours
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
