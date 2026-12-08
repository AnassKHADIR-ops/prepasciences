import {
  AiEscalationReason,
  AiImageAttachment,
  ProfessorDeliveryChannel,
} from "@/types/ai";
import { UserProfile } from "@/types/auth";

export interface ProfessorTarget {
  pole: "maths" | "pc";
  name: string;
  phone: string;
  telegramChatId: string;
  callmebotApiKey: string;
}

function getEnv(name: string): string {
  return (process.env[name] || "").trim().replace(/^["']|["']$/g, "");
}

function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

function escapeTelegramHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getTelegramBotToken(): string {
  return getEnv("TELEGRAM_BOT_TOKEN");
}

export function getProfessorTarget(pole: "maths" | "pc"): ProfessorTarget {
  if (pole === "maths") {
    return {
      pole: "maths",
      name: "Pr. Anass Khadir",
      phone: sanitizePhoneDigits(getEnv("WHATSAPP_PROF_MATHS_PHONE") || "212659041407"),
      telegramChatId: getEnv("TELEGRAM_CHAT_ID_MATHS"),
      callmebotApiKey: getEnv("WHATSAPP_CALLMEBOT_KEY_MATHS"),
    };
  }
  return {
    pole: "pc",
    name: "Pr. Hassan Eddams",
    phone: sanitizePhoneDigits(getEnv("WHATSAPP_PROF_PC_PHONE") || "212721729799"),
    telegramChatId: getEnv("TELEGRAM_CHAT_ID_PC"),
    callmebotApiKey: getEnv("WHATSAPP_CALLMEBOT_KEY_PC"),
  };
}

export function getTelegramRelayStatus(): {
  botConfigured: boolean;
  mathsConfigured: boolean;
  pcConfigured: boolean;
} {
  const botConfigured = getTelegramBotToken().includes(":");
  return {
    botConfigured,
    mathsConfigured:
      botConfigured && getProfessorTarget("maths").telegramChatId.length >= 4,
    pcConfigured:
      botConfigured && getProfessorTarget("pc").telegramChatId.length >= 4,
  };
}

export function getWhatsappRelayStatus(): {
  mathsConfigured: boolean;
  pcConfigured: boolean;
} {
  const cloudConfigured =
    getEnv("WHATSAPP_CLOUD_TOKEN").length > 10 &&
    getEnv("WHATSAPP_CLOUD_PHONE_ID").length > 3;
  const webhookConfigured = getEnv("PROFESSOR_WEBHOOK_URL").startsWith("http");

  return {
    mathsConfigured:
      cloudConfigured ||
      webhookConfigured ||
      getProfessorTarget("maths").callmebotApiKey.length >= 4,
    pcConfigured:
      cloudConfigured ||
      webhookConfigured ||
      getProfessorTarget("pc").callmebotApiKey.length >= 4,
  };
}

function getReasonLabel(reason: AiEscalationReason): string {
  switch (reason) {
    case "essai":
      return "Essai d'exercice à corriger / commenter";
    case "probleme":
      return "Signalement d'un problème sur la plateforme";
    case "blocage":
    default:
      return "Besoin d'aide d'un professeur";
  }
}

export function buildStudentWhatsappReplyUrl(student: UserProfile, pole: "maths" | "pc"): string | null {
  const digits = sanitizePhoneDigits(student.phone || "");
  if (digits.length < 9 || digits === "212600000000") return null;
  const poleLabel = pole === "maths" ? "Mathématiques" : "Physique-Chimie";
  const greeting = `Bonjour ${student.fullName}, j'ai bien reçu ta demande de ${poleLabel} sur PrépaSciences.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(greeting)}`;
}

function buildTelegramHtmlMessage(params: {
  pole: "maths" | "pc";
  reason: AiEscalationReason;
  student: UserProfile;
  studentMessage: string;
  aiSummary?: string;
  currentPath?: string;
}): string {
  const poleEmoji = params.pole === "maths" ? "📘" : "⚛️";
  const poleLabel = params.pole === "maths" ? "MATHÉMATIQUES" : "PHYSIQUE-CHIMIE";

  const lines: string[] = [
    `<b>${poleEmoji} PRÉPASCIENCES · ${poleLabel}</b>`,
    `<i>${escapeTelegramHtml(getReasonLabel(params.reason))}</i>`,
    `────────────────────`,
    `👤 <b>Étudiant :</b> ${escapeTelegramHtml(params.student.fullName)} (${escapeTelegramHtml(params.student.filiere || "CPGE")})`,
    `📧 <b>Email :</b> <code>${escapeTelegramHtml(params.student.email)}</code>`,
  ];

  if (params.student.phone && params.student.phone !== "+212600000000") {
    lines.push(`📱 <b>Tél :</b> <code>${escapeTelegramHtml(params.student.phone)}</code>`);
  }
  if (params.currentPath) {
    lines.push(`📍 <b>Page :</b> prepasciences.com${escapeTelegramHtml(params.currentPath)}`);
  }

  lines.push(`────────────────────`);
  if (params.studentMessage.trim()) {
    lines.push(`<b>Message / Essai :</b>`);
    lines.push(escapeTelegramHtml(params.studentMessage.trim().slice(0, 1200)));
  }
  if (params.aiSummary && params.aiSummary.trim() && params.aiSummary.trim() !== params.studentMessage.trim()) {
    lines.push(``);
    lines.push(`<b>Contexte Tuteur IA :</b>`);
    lines.push(`<i>${escapeTelegramHtml(params.aiSummary.trim().slice(0, 500))}</i>`);
  }

  return lines.join("\n");
}

function buildTelegramInlineKeyboard(student: UserProfile, pole: "maths" | "pc") {
  const waUrl = buildStudentWhatsappReplyUrl(student, pole);
  const rows: Array<Array<{ text: string; url: string }>> = [];
  if (waUrl) {
    rows.push([{ text: "💬 Répondre sur WhatsApp (1 clic)", url: waUrl }]);
  }
  rows.push([
    {
      text: "📥 Ouvrir la Boîte de réception Prof",
      url: "https://www.prepasciences.com/dashboard-prof?tab=inbox",
    },
  ]);
  return { inline_keyboard: rows };
}

async function tryTelegramDelivery(params: {
  target: ProfessorTarget;
  reason: AiEscalationReason;
  student: UserProfile;
  studentMessage: string;
  aiSummary?: string;
  image?: AiImageAttachment;
  currentPath?: string;
}): Promise<boolean> {
  const token = getTelegramBotToken();
  const chatId = params.target.telegramChatId;
  if (!token.includes(":") || !chatId) return false;

  const fullHtml = buildTelegramHtmlMessage({
    pole: params.target.pole,
    reason: params.reason,
    student: params.student,
    studentMessage: params.studentMessage,
    aiSummary: params.aiSummary,
    currentPath: params.currentPath,
  });
  const replyMarkup = buildTelegramInlineKeyboard(params.student, params.target.pole);

  try {
    // 1. Avec photo d'exercice jointe -> sendPhoto officiel Telegram (reçoit la photo directement !)
    if (params.image?.base64) {
      const ext =
        params.image.mimeType === "image/png"
          ? "png"
          : params.image.mimeType === "image/webp"
          ? "webp"
          : "jpg";
      const binary = Buffer.from(params.image.base64, "base64");
      const blob = new Blob([binary], { type: params.image.mimeType });

      const fitsCaption = fullHtml.length <= 980;
      const caption = fitsCaption
        ? fullHtml
        : `<b>${params.target.pole === "maths" ? "📘" : "⚛️"} Photo d'exercice — ${escapeTelegramHtml(params.student.fullName)} (${escapeTelegramHtml(params.student.filiere || "CPGE")})</b>`;

      const form = new FormData();
      form.append("chat_id", chatId);
      form.append("photo", blob, `exercice-prepasciences.${ext}`);
      form.append("caption", caption);
      form.append("parse_mode", "HTML");
      if (fitsCaption) {
        form.append("reply_markup", JSON.stringify(replyMarkup));
      }

      const photoRes = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(18000),
      });

      if (!photoRes.ok) {
        const errText = await photoRes.text().catch(() => "");
        console.warn(`[ProfessorNotify] Telegram sendPhoto HTTP ${photoRes.status}:`, errText.slice(0, 180));
        return false;
      }

      // Si le texte complet dépassait 980 caractères, envoyer les détails + bouton WhatsApp juste après la photo
      if (!fitsCaption) {
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: fullHtml.slice(0, 3900),
            parse_mode: "HTML",
            disable_web_page_preview: true,
            reply_markup: replyMarkup,
          }),
          signal: AbortSignal.timeout(15000),
        });
      }

      return true;
    }

    // 2. Texte seul -> sendMessage officiel Telegram + bouton Répondre sur WhatsApp 1 clic
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: fullHtml.slice(0, 3900),
        parse_mode: "HTML",
        disable_web_page_preview: true,
        reply_markup: replyMarkup,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn(`[ProfessorNotify] Telegram sendMessage HTTP ${res.status}:`, errText.slice(0, 180));
      return false;
    }

    return true;
  } catch (err) {
    console.warn("[ProfessorNotify] Telegram delivery error:", err);
    return false;
  }
}

export function buildProfessorPlainText(params: {
  pole: "maths" | "pc";
  reason: AiEscalationReason;
  student: UserProfile;
  studentMessage: string;
  aiSummary?: string;
  hadPhoto?: boolean;
  currentPath?: string;
}): string {
  const poleLabel = params.pole === "maths" ? "MATHÉMATIQUES" : "PHYSIQUE-CHIMIE";
  const replyLink = buildStudentWhatsappReplyUrl(params.student, params.pole);

  const lines: string[] = [
    `*PRÉPASCIENCES · ${poleLabel}*`,
    `Motif : ${getReasonLabel(params.reason)}`,
    `────────────────`,
    `Étudiant : ${params.student.fullName} (${params.student.filiere || "CPGE"})`,
    `Email : ${params.student.email}`,
  ];

  if (params.student.phone && params.student.phone !== "+212600000000") {
    lines.push(`Tél : ${params.student.phone}`);
  }
  if (params.currentPath) {
    lines.push(`Page : prepasciences.com${params.currentPath}`);
  }

  lines.push(`────────────────`);
  if (params.studentMessage.trim()) {
    lines.push(`Message / Essai :`);
    lines.push(params.studentMessage.trim().slice(0, 750));
  }
  if (params.aiSummary && params.aiSummary.trim()) {
    lines.push(``);
    lines.push(`Contexte Tuteur IA :`);
    lines.push(params.aiSummary.trim().slice(0, 450));
  }
  if (params.hadPhoto) {
    lines.push(`(Photo d'exercice disponible dans /dashboard-prof?tab=inbox)`);
  }
  if (replyLink) {
    lines.push(``);
    lines.push(`Répondre sur WhatsApp : ${replyLink}`);
  }

  return lines.join("\n").slice(0, 1700);
}

export interface NotifyResult {
  delivered: boolean;
  via: ProfessorDeliveryChannel;
  professorName: string;
  needsRelaySetup: boolean;
}

/**
 * Envoi automatique côté serveur vers le professeur concerné (Maths ou PC)
 * sans que l'étudiant quitte le site :
 * 1. Telegram Bot Officiel (100 % gratuit à vie, fiable, supporte les PHOTOS d'exercices + bouton Répondre sur WhatsApp 1 clic)
 * 2. Meta WhatsApp Cloud API (optionnel si configuré)
 * 3. CallMeBot / Webhook personnalisé (optionnel si configuré)
 * Dans TOUS les cas, la demande est aussi sauvegardée dans la Boîte de réception `/dashboard-prof`.
 */
export async function sendAutomaticProfessorNotification(params: {
  pole: "maths" | "pc";
  reason: AiEscalationReason;
  student: UserProfile;
  studentMessage: string;
  aiSummary?: string;
  hadPhoto?: boolean;
  image?: AiImageAttachment;
  currentPath?: string;
}): Promise<NotifyResult> {
  const target = getProfessorTarget(params.pole);

  // 1. Telegram Officiel (recommandé — supporte texte + photo + bouton WhatsApp 1 clic)
  const sentTelegram = await tryTelegramDelivery({
    target,
    reason: params.reason,
    student: params.student,
    studentMessage: params.studentMessage,
    aiSummary: params.aiSummary,
    image: params.image,
    currentPath: params.currentPath,
  });

  if (sentTelegram) {
    return {
      delivered: true,
      via: "telegram",
      professorName: target.name,
      needsRelaySetup: false,
    };
  }

  const text = buildProfessorPlainText(params);

  // 2. Meta WhatsApp Cloud API (si configurée)
  const cloudToken = getEnv("WHATSAPP_CLOUD_TOKEN");
  const cloudPhoneId = getEnv("WHATSAPP_CLOUD_PHONE_ID");
  if (cloudToken.length > 10 && cloudPhoneId.length > 3) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(cloudPhoneId)}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cloudToken}`,
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: target.phone,
            type: "text",
            text: { body: text },
          }),
          signal: AbortSignal.timeout(15000),
        }
      );
      if (res.ok) {
        return {
          delivered: true,
          via: "whatsapp_cloud",
          professorName: target.name,
          needsRelaySetup: false,
        };
      }
    } catch (err) {
      console.warn("[ProfessorNotify] WhatsApp Cloud API error:", err);
    }
  }

  // 3. CallMeBot (optionnel si configuré)
  if (target.callmebotApiKey.length >= 4) {
    try {
      const url = new URL("https://api.callmebot.com/whatsapp.php");
      url.searchParams.set("phone", target.phone);
      url.searchParams.set("text", text);
      url.searchParams.set("apikey", target.callmebotApiKey);

      const res = await fetch(url.toString(), {
        method: "GET",
        signal: AbortSignal.timeout(15000),
      });
      const bodyText = await res.text().catch(() => "");
      if (res.ok && !/error|invalid|wrong/i.test(bodyText)) {
        return {
          delivered: true,
          via: "callmebot",
          professorName: target.name,
          needsRelaySetup: false,
        };
      }
    } catch (err) {
      console.warn("[ProfessorNotify] CallMeBot error:", err);
    }
  }

  // 4. Webhook personnalisé optionnel (Make / n8n / Discord)
  const webhookUrl = getEnv("PROFESSOR_WEBHOOK_URL");
  if (webhookUrl.startsWith("http")) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pole: params.pole,
          professorName: target.name,
          reason: params.reason,
          student: {
            fullName: params.student.fullName,
            email: params.student.email,
            phone: params.student.phone,
            filiere: params.student.filiere,
          },
          studentMessage: params.studentMessage,
          aiSummary: params.aiSummary || "",
          hadPhoto: Boolean(params.hadPhoto || params.image),
          formattedText: text,
          createdAt: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        return {
          delivered: true,
          via: "webhook",
          professorName: target.name,
          needsRelaySetup: false,
        };
      }
    } catch (err) {
      console.warn("[ProfessorNotify] Webhook error:", err);
    }
  }

  // Toujours sauvegardé dans la Boîte de réception /dashboard-prof !
  return {
    delivered: false,
    via: "inbox",
    professorName: target.name,
    needsRelaySetup: true,
  };
}

/**
 * Notifie automatiquement l'étudiant sur WhatsApp (si Meta WhatsApp Cloud API est configurée)
 * que son professeur vient de répondre directement dans le chat PrépaSciences.
 */
export async function tryNotifyStudentOnWhatsapp(params: {
  studentPhone: string;
  studentName: string;
  professorName: string;
  pole: "maths" | "pc";
  hasPhoto: boolean;
}): Promise<boolean> {
  const digits = sanitizePhoneDigits(params.studentPhone || "");
  if (digits.length < 9 || digits === "212600000000") return false;

  const cloudToken = getEnv("WHATSAPP_CLOUD_TOKEN");
  const cloudPhoneId = getEnv("WHATSAPP_CLOUD_PHONE_ID");
  if (cloudToken.length <= 10 || cloudPhoneId.length <= 3) {
    return false;
  }

  const poleLabel = params.pole === "maths" ? "Mathématiques" : "Physique-Chimie";
  const bodyText = `Bonjour ${params.studentName}, ${params.professorName} (${poleLabel}) vient de répondre à ta question${params.hasPhoto ? " (avec photo)" : ""} dans ton espace PrépaSciences. Ouvre la plateforme et clique sur le Tuteur IA pour consulter sa réponse : https://www.prepasciences.com/espace-candidats`;

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(cloudPhoneId)}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cloudToken}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: digits,
          type: "text",
          text: { body: bodyText },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}
