"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Inbox,
  RefreshCw,
  MessageCircle,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Search,
  Atom,
  BookOpen,
  AlertTriangle,
  HelpCircle,
  FileCheck2,
  Send,
  X,
  ZoomIn,
  ChevronDown,
  ChevronUp,
  Loader2,
  Check,
  Camera,
  Reply,
  GraduationCap,
} from "lucide-react";
import { AiImageAttachment, ProfessorInboxItem } from "@/types/ai";
import { MathMarkdown } from "@/components/ai/MathMarkdown";

interface TelegramRelayStatus {
  botConfigured: boolean;
  mathsConfigured: boolean;
  pcConfigured: boolean;
}

interface ProfessorInboxPanelProps {
  theme: "light" | "dark";
  onUnreadCountChange?: (count: number) => void;
  onToast?: (type: "success" | "error", text: string) => void;
}

async function compressProfessorImage(
  file: File
): Promise<{ attachment: AiImageAttachment; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire l'image."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Image invalide."));
      img.onload = () => {
        const maxSide = 1200;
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
          reject(new Error("Traitement image indisponible."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, "");
        resolve({
          attachment: { base64, mimeType: "image/jpeg" },
          previewUrl: dataUrl,
        });
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

function formatDateFr(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildWhatsappUrl(item: ProfessorInboxItem, isReplyAlert = false): string | null {
  const digits = (item.studentPhone || "").replace(/[^\d]/g, "");
  if (digits.length < 9 || digits === "212600000000") return null;
  const profName = item.pole === "maths" ? "Pr. Anass Khadir" : "Pr. Hassan Eddams";
  const poleLabel = item.pole === "maths" ? "Mathématiques" : "Physique-Chimie";
  const text = isReplyAlert
    ? `Bonjour ${item.studentName}, ${profName} (${poleLabel}) vient de répondre à ta question dans ton espace PrépaSciences. Ouvre la plateforme et clique sur le Tuteur IA pour consulter la réponse : https://www.prepasciences.com/espace-candidats`
    : `Bonjour ${item.studentName}, j'ai bien reçu ta demande de ${poleLabel} sur PrépaSciences.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function getReasonMeta(reason: ProfessorInboxItem["reason"]) {
  switch (reason) {
    case "essai":
      return {
        label: "Essai d'exercice",
        icon: FileCheck2,
        cls: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-500/35",
      };
    case "probleme":
      return {
        label: "Signalement problème",
        icon: AlertTriangle,
        cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-500/35",
      };
    case "blocage":
    default:
      return {
        label: "Blocage exercice",
        icon: HelpCircle,
        cls: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-500/35",
      };
  }
}

export function ProfessorInboxPanel({
  theme,
  onUnreadCountChange,
  onToast,
}: ProfessorInboxPanelProps) {
  const [items, setItems] = useState<ProfessorInboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [telegramRelay, setTelegramRelay] = useState<TelegramRelayStatus | null>(null);
  const [showTelegramGuide, setShowTelegramGuide] = useState(false);

  const [poleFilter, setPoleFilter] = useState<"all" | "maths" | "pc">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "new" | "resolved">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);

  // Composer de réponse directe dans le chat de l'étudiant (hybride Prof + IA)
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [justRepliedAlertId, setJustRepliedAlertId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyImages, setReplyImages] = useState<
    Record<string, { attachment: AiImageAttachment; previewUrl: string; name: string } | null>
  >({});
  const replyFileInputRef = useRef<HTMLInputElement | null>(null);
  const replyUploadTargetRef = useRef<string | null>(null);

  const fetchInbox = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);

      try {
        const res = await fetch("/api/admin/inbox", { cache: "no-store" });
        const data = await res.json();
        if (res.ok && data.success) {
          const list = (data.items || []) as ProfessorInboxItem[];
          setItems(list);
          setTelegramRelay(data.telegramRelay || null);
          onUnreadCountChange?.(list.filter((m) => m.status === "new").length);
        }
      } catch {
        onToast?.("error", "Impossible de charger la boîte de réception.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [onToast, onUnreadCountChange]
  );

  useEffect(() => {
    void fetchInbox(false);
  }, [fetchInbox]);

  const handleReplyPhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetId = replyUploadTargetRef.current;
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!targetId || !file) return;
    if (!file.type.startsWith("image/")) {
      onToast?.("error", "Choisis une image (JPG, PNG ou WebP).");
      return;
    }
    try {
      const compressed = await compressProfessorImage(file);
      setReplyImages((prev) => ({
        ...prev,
        [targetId]: {
          attachment: compressed.attachment,
          previewUrl: compressed.previewUrl,
          name: file.name,
        },
      }));
    } catch {
      onToast?.("error", "Impossible de lire cette photo.");
    }
  };

  const handleSendInChatReply = async (item: ProfessorInboxItem) => {
    const text = (replyDrafts[item.id] || "").trim();
    const img = replyImages[item.id] || null;
    if (!text && !img) return;

    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/inbox/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          replyText: text,
          replyPole: item.pole,
          replyImage: img?.attachment,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.item) {
        setItems((prev) => {
          const next = prev.map((m) =>
            m.id === item.id ? (data.item as ProfessorInboxItem) : m
          );
          onUnreadCountChange?.(next.filter((m) => m.status === "new").length);
          return next;
        });
        setReplyDrafts((prev) => ({ ...prev, [item.id]: "" }));
        setReplyImages((prev) => ({ ...prev, [item.id]: null }));
        setReplyOpenId(null);
        setJustRepliedAlertId(data.studentWhatsappNotified ? null : item.id);
        onToast?.(
          "success",
          data.studentWhatsappNotified
            ? `Réponse publiée dans le chat de ${item.studentName} + notification WhatsApp envoyée automatiquement !`
            : `Réponse publiée dans le chat de ${item.studentName} ! Tu peux l'avertir sur WhatsApp en 1 clic ci-dessous.`
        );
      } else {
        onToast?.("error", data.error || "Impossible d'envoyer la réponse.");
      }
    } catch {
      onToast?.("error", "Erreur réseau lors de l'envoi de la réponse.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = async (item: ProfessorInboxItem) => {
    const nextStatus = item.status === "resolved" ? "new" : "resolved";
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/inbox/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setItems((prev) => {
          const next = prev.map((m) =>
            m.id === item.id ? (data.item as ProfessorInboxItem) : m
          );
          onUnreadCountChange?.(next.filter((m) => m.status === "new").length);
          return next;
        });
        onToast?.(
          "success",
          nextStatus === "resolved" ? "Demande marquée comme traitée." : "Demande rouverte."
        );
      } else {
        onToast?.("error", data.error || "Échec de la mise à jour.");
      }
    } catch {
      onToast?.("error", "Erreur réseau lors de la mise à jour.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: ProfessorInboxItem) => {
    if (!confirm(`Supprimer définitivement ce message de ${item.studentName} ?`)) return;
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/inbox/${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setItems((prev) => {
          const next = prev.filter((m) => m.id !== item.id);
          onUnreadCountChange?.(next.filter((m) => m.status === "new").length);
          return next;
        });
        onToast?.("success", "Message supprimé.");
      } else {
        onToast?.("error", "Impossible de supprimer ce message.");
      }
    } catch {
      onToast?.("error", "Erreur réseau lors de la suppression.");
    } finally {
      setBusyId(null);
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((m) => {
      if (poleFilter !== "all" && m.pole !== poleFilter) return false;
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.studentName.toLowerCase().includes(q) ||
        m.studentEmail.toLowerCase().includes(q) ||
        m.studentFiliere.toLowerCase().includes(q) ||
        m.studentMessage.toLowerCase().includes(q) ||
        (m.aiSummary || "").toLowerCase().includes(q)
      );
    });
  }, [items, poleFilter, statusFilter, searchQuery]);

  const unreadCount = useMemo(
    () => items.filter((m) => m.status === "new").length,
    [items]
  );
  const mathsCount = useMemo(
    () => items.filter((m) => m.pole === "maths").length,
    [items]
  );
  const pcCount = useMemo(
    () => items.filter((m) => m.pole === "pc").length,
    [items]
  );

  const isDark = theme === "dark";
  const cardBg = isDark
    ? "bg-[#0E1525] border-slate-800"
    : "bg-white border-slate-200/90 shadow-xs";

  const bothTelegramActive = Boolean(
    telegramRelay?.botConfigured &&
      telegramRelay?.mathsConfigured &&
      telegramRelay?.pcConfigured
  );

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Input fichier partagé pour joindre une photo de corrigé manuscrit */}
      <input
        ref={replyFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleReplyPhotoPick}
        className="hidden"
      />

      {/* ── En-tête + Statut Relais Telegram ── */}
      <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#162A4A] to-[#5B21B6] text-white flex items-center justify-center shadow-sm shrink-0">
              <Inbox className="w-5 h-5 text-[#E3C789]" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Boîte de réception Professeurs (Chat hybride Prof + IA)</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-black">
                    {unreadCount} nouveau{unreadCount > 1 ? "x" : ""}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Réponds directement dans le chat de l&apos;étudiant (texte, formules LaTeX $...$ ou photo de corrigé) : ta réponse apparaîtra avec ton badge officiel au milieu de sa conversation avec le Tuteur IA.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchInbox(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#162A4A] hover:bg-[#223E6B] text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Actualiser</span>
          </button>
        </div>

        {/* Barre de statut Telegram */}
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs ${
            bothTelegramActive
              ? "bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-500/35 text-emerald-900 dark:text-emerald-200"
              : "bg-sky-50/90 dark:bg-sky-950/35 border-sky-200 dark:border-sky-500/35 text-sky-950 dark:text-sky-100"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Send className="w-3.5 h-3.5 shrink-0" />
              {bothTelegramActive ? (
                <span className="font-semibold">
                  Alertes push Telegram actives (Maths + PC) — photos d&apos;exercices &amp; lien WhatsApp 1 clic opérationnels.
                </span>
              ) : (
                <span className="font-semibold">
                  Alertes push Telegram :{" "}
                  <span className="font-mono">
                    Bot {telegramRelay?.botConfigured ? "✓" : "à activer"} · Maths{" "}
                    {telegramRelay?.mathsConfigured ? "✓" : "à activer"} · PC{" "}
                    {telegramRelay?.pcConfigured ? "✓" : "à activer"}
                  </span>
                </span>
              )}
            </div>

            {!bothTelegramActive && (
              <button
                type="button"
                onClick={() => setShowTelegramGuide((v) => !v)}
                className="inline-flex items-center gap-1 font-bold underline underline-offset-2 cursor-pointer"
              >
                <span>
                  {showTelegramGuide ? "Masquer le guide" : "Activer Telegram (1 min, gratuit)"}
                </span>
                {showTelegramGuide ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>

          {showTelegramGuide && !bothTelegramActive && (
            <div className="mt-3 pt-3 border-t border-sky-200/80 dark:border-sky-500/30 space-y-2 text-[11.5px] leading-relaxed">
              <p>
                <strong>1. Créer le bot (30 sec) :</strong> sur Telegram, écris à{" "}
                <code className="font-mono font-bold">@BotFather</code> → envoie{" "}
                <code className="font-mono font-bold">/newbot</code> → copie le token reçu dans Vercel sous{" "}
                <code className="font-mono font-bold">TELEGRAM_BOT_TOKEN</code>.
              </p>
              <p>
                <strong>2. Récupérer l&apos;ID de chaque professeur :</strong> chaque prof ouvre le bot créé et clique{" "}
                <strong>Démarrer (/start)</strong>, puis écrit à{" "}
                <code className="font-mono font-bold">@userinfobot</code> pour obtenir son{" "}
                <strong>Id</strong> numérique :
              </p>
              <ul className="list-disc pl-5 space-y-0.5 font-mono text-[11px]">
                <li>
                  <strong>TELEGRAM_CHAT_ID_MATHS</strong> = ID Telegram de Pr. Anass Khadir
                </li>
                <li>
                  <strong>TELEGRAM_CHAT_ID_PC</strong> = ID Telegram de Pr. Hassan Eddams
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Filtres + Recherche */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs">
            {(
              [
                { id: "all", label: `Tous (${items.length})` },
                { id: "maths", label: `Maths (${mathsCount})` },
                { id: "pc", label: `PC (${pcCount})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPoleFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  poleFilter === f.id
                    ? "bg-[#162A4A] text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs">
            {(
              [
                { id: "all", label: "Tous statuts" },
                { id: "new", label: `Non traités (${unreadCount})` },
                { id: "resolved", label: "Traités" },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                  statusFilter === s.id
                    ? "bg-[#5B21B6] text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un étudiant, un chapitre, un message..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#5B21B6]"
            />
          </div>
        </div>
      </div>

      {/* ── Liste des messages reçus ── */}
      {loading ? (
        <div
          className={`rounded-2xl border p-12 flex items-center justify-center gap-2 text-sm text-slate-500 ${cardBg}`}
        >
          <Loader2 className="w-4 h-4 animate-spin text-[#5B21B6]" />
          <span>Chargement de la boîte de réception...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className={`rounded-2xl border border-dashed p-12 text-center space-y-2 ${cardBg}`}>
          <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Aucun message dans cette vue
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Dès qu&apos;un étudiant enverra un essai d&apos;exercice, une photo ou un signalement depuis le Tuteur IA, tu pourras lui répondre ici directement dans son chat.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredItems.map((item) => {
            const reasonMeta = getReasonMeta(item.reason);
            const ReasonIcon = reasonMeta.icon;
            const replies = item.professorReplies || [];
            const waUrl = buildWhatsappUrl(item, replies.length > 0);
            const isNew = item.status === "new";
            const isBusy = busyId === item.id;
            const isReplyOpen = replyOpenId === item.id;
            const draft = replyDrafts[item.id] || "";
            const draftImg = replyImages[item.id] || null;

            return (
              <article
                key={item.id}
                className={`rounded-2xl border p-4 sm:p-5 transition-all ${cardBg} ${
                  isNew
                    ? "ring-1 ring-[#5B21B6]/35 border-[#5B21B6]/45 dark:border-purple-500/45"
                    : ""
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        item.pole === "maths"
                          ? "bg-[#F8F3E6] text-[#7D601E] border-[#C6A15B]/45 dark:bg-amber-950/60 dark:text-[#E3C789] dark:border-amber-500/35"
                          : "bg-[#F3EEFD] text-[#5B21B6] border-[#5B21B6]/25 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-500/35"
                      }`}
                    >
                      {item.pole === "maths" ? (
                        <BookOpen className="w-3 h-3" />
                      ) : (
                        <Atom className="w-3 h-3" />
                      )}
                      <span>{item.pole === "maths" ? "Maths · Pr. Khadir" : "PC · Pr. Eddams"}</span>
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${reasonMeta.cls}`}
                    >
                      <ReasonIcon className="w-3 h-3" />
                      <span>{reasonMeta.label}</span>
                    </span>

                    {isNew ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black uppercase tracking-wide">
                        Nouveau
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                        <Check className="w-3 h-3" />
                        <span>Traité</span>
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] font-mono text-slate-400">
                    {formatDateFr(item.createdAt)}
                    {item.deliveredVia === "telegram" ? " · Telegram ✓" : ""}
                  </span>
                </div>

                {/* Identité de l'étudiant */}
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    {item.studentName}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-[11px] font-bold">
                    {item.studentFiliere}
                  </span>
                  <span>{item.studentEmail}</span>
                  {item.studentPhone && item.studentPhone !== "+212600000000" && (
                    <span className="font-mono">{item.studentPhone}</span>
                  )}
                </div>

                {/* Message de l'étudiant + photo éventuelle */}
                <div className="mt-3 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-3 items-start">
                  <div className="space-y-2 min-w-0">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-[13px] text-slate-800 dark:text-slate-100 whitespace-pre-wrap break-words leading-relaxed">
                      {item.studentMessage}
                    </div>

                    {item.aiSummary && item.aiSummary !== item.studentMessage && (
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 italic px-1">
                        Contexte Tuteur IA : {item.aiSummary}
                      </p>
                    )}
                  </div>

                  {item.imageDataUrl && (
                    <button
                      type="button"
                      onClick={() => setZoomImageUrl(item.imageDataUrl!)}
                      className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 shrink-0 cursor-zoom-in"
                      title="Cliquer pour agrandir la photo de l'exercice"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageDataUrl}
                        alt={`Photo envoyée par ${item.studentName}`}
                        className="w-40 h-32 object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold inline-flex items-center gap-1">
                        <ZoomIn className="w-3 h-3" />
                        <span>Agrandir</span>
                      </span>
                    </button>
                  )}
                </div>

                {/* Historique des réponses déjà envoyées par le professeur dans le chat de l'étudiant */}
                {replies.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {replies.map((rep) => (
                      <div
                        key={rep.id}
                        className="p-3.5 rounded-xl bg-[#F8F3E6]/70 dark:bg-amber-950/20 border border-[#C6A15B]/40 dark:border-amber-500/30 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#7D601E] dark:text-[#E3C789]">
                            <GraduationCap className="w-3.5 h-3.5" />
                            <span>{rep.authorName} · Affiché dans le chat de l&apos;étudiant</span>
                          </span>
                          <span className="font-mono text-slate-400">
                            {formatDateFr(rep.createdAt)}
                          </span>
                        </div>
                        <MathMarkdown content={rep.text} />
                        {rep.imageDataUrl && (
                          <button
                            type="button"
                            onClick={() => setZoomImageUrl(rep.imageDataUrl!)}
                            className="inline-block rounded-lg overflow-hidden border border-[#C6A15B]/40 cursor-zoom-in"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={rep.imageDataUrl}
                              alt="Photo de correction du professeur"
                              className="max-h-44 object-contain bg-white dark:bg-slate-900"
                            />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Composer de réponse directe dans le chat de l'étudiant */}
                {isReplyOpen && (
                  <div className="mt-3.5 p-3.5 rounded-xl bg-[#FAF8FF] dark:bg-slate-900/90 border border-purple-200 dark:border-purple-500/35 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#162A4A] dark:text-white">
                      <span>Réponse officielle (visible directement dans le chat de {item.studentName})</span>
                      <button
                        type="button"
                        onClick={() => setReplyOpenId(null)}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {draftImg && (
                      <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-2 min-w-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={draftImg.previewUrl}
                            alt="Aperçu photo professeur"
                            className="w-9 h-9 rounded object-cover"
                          />
                          <span className="text-xs text-slate-700 dark:text-slate-200 truncate">
                            {draftImg.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setReplyImages((prev) => ({ ...prev, [item.id]: null }))
                          }
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <textarea
                      value={draft}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      rows={3}
                      placeholder="Écris ta réponse pédagogique ici (tu peux utiliser LaTeX comme $\det(A)=0$ ou joindre une photo manuscrite)..."
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1525] px-3 py-2 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#5B21B6]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          replyUploadTargetRef.current = item.id;
                          replyFileInputRef.current?.click();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#5B21B6] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Joindre photo / corrigé manuscrit</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || (!draft.trim() && !draftImg)}
                        onClick={() => void handleSendInChatReply(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>Envoyer dans le chat</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Bandeau 1 clic pour avertir l'étudiant sur WhatsApp juste après l'envoi de la réponse */}
                {justRepliedAlertId === item.id && waUrl && (
                  <div className="mt-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-500/35 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                      Réponse publiée dans le chat de {item.studentName} ! Avertir l&apos;étudiant sur WhatsApp :
                    </span>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setJustRepliedAlertId(null)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Notifier sur WhatsApp (1 clic)</span>
                    </a>
                  </div>
                )}

                {/* Actions rapides */}
                <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setReplyOpenId((prev) => (prev === item.id ? null : item.id))
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span>
                        {replies.length > 0
                          ? "Ajouter une réponse dans le chat"
                          : "Répondre dans le chat"}
                      </span>
                    </button>

                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{replies.length > 0 ? "Notifier sur WhatsApp" : "WhatsApp"}</span>
                      </a>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleStatus(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isNew ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Marquer traité</span>
                        </>
                      ) : (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Rouvrir</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Supprimer</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox zoom photo */}
      {zoomImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Aperçu agrandi de la photo"
          onClick={() => setZoomImageUrl(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setZoomImageUrl(null)}
            aria-label="Fermer l'aperçu"
            className="fixed top-4 right-4 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={zoomImageUrl}
            alt="Photo en grand format"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] rounded-2xl shadow-2xl border border-white/15 object-contain bg-slate-900"
          />
        </div>
      )}
    </div>
  );
}
