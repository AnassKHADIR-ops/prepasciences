import { AiEscalationReason } from "@/types/ai";
import { UserProfile } from "@/types/auth";

export interface ProfessorTarget {
  pole: "maths" | "pc";
  name: string;
  phone: string;
  callmebotApiKey: string;
}

function getEnv(name: string): string {
  return (process.env[name] || "").trim().replace(/^["']|["']$/g, "");
}

function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export function getProfessorTarget(pole: "maths" | "pc"): ProfessorTarget {
  if (pole === "maths") {
    return {
      pole: "maths",
      name: "Pr. Anass Khadir",
      phone: sanitizePhoneDigits(getEnv("WHATSAPP_PROF_MATHS_PHONE") || "212659041407"),
      callmebotApiKey: getEnv("WHATSAPP_CALLMEBOT_KEY_MATHS"),
    };
  }
  return {
    pole: "pc",
    name: "Pr. Hassan Eddams",
    phone: sanitizePhoneDigits(getEnv("WHATSAPP_PROF_PC_PHONE") || "212721729799"),
    callmebotApiKey: getEnv("WHATSAPP_CALLMEBOT_KEY_PC"),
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

export function buildProfessorWhatsappText(params: {
  pole: "maths" | "pc";
  reason: AiEscalationReason;
  student: UserProfile;
  studentMessage: string;
  aiSummary?: string;
  hadPhoto?: boolean;
  currentPath?: string;
}): string {
  const poleLabel = params.pole === "maths" ? "MATHÉMATIQUES" : "PHYSIQUE-CHIMIE";
  const studentDigits = sanitizePhoneDigits(params.student.phone || "");
  const replyLink =
    studentDigits.length >= 9 && studentDigits !== "212600000000"
      ? `https://wa.me/${studentDigits}`
      : null;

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
    lines.push(`Message / Essai de l'étudiant :`);
    lines.push(params.studentMessage.trim().slice(0, 750));
  }
  if (params.aiSummary && params.aiSummary.trim()) {
    lines.push(``);
    lines.push(`Contexte Tuteur IA :`);
    lines.push(params.aiSummary.trim().slice(0, 450));
  }
  if (params.hadPhoto) {
    lines.push(`(L'étudiant a également partagé une photo d'exercice dans le Tuteur IA.)`);
  }
  if (replyLink) {
    lines.push(``);
    lines.push(`Répondre à l'étudiant : ${replyLink}`);
  }

  return lines.join("\n").slice(0, 1700);
}

export interface NotifyResult {
  delivered: boolean;
  via: "whatsapp_cloud" | "callmebot" | "webhook" | "queued";
  professorName: string;
  needsProfessorSetup: boolean;
  errorDetail?: string;
}

/**
 * Envoi automatique côté serveur vers le WhatsApp personnel du professeur (Maths ou PC)
 * sans que l'étudiant ait besoin d'ouvrir WhatsApp.
 *
 * Canaux pris en charge :
 * 1. Meta WhatsApp Cloud API (WHATSAPP_CLOUD_TOKEN + WHATSAPP_CLOUD_PHONE_ID)
 * 2. CallMeBot API gratuite (WHATSAPP_CALLMEBOT_KEY_MATHS / WHATSAPP_CALLMEBOT_KEY_PC)
 * 3. Webhook personnalisé optionnel (PROFESSOR_WEBHOOK_URL : n8n / Make / Telegram)
 */
export async function sendAutomaticProfessorNotification(params: {
  pole: "maths" | "pc";
  reason: AiEscalationReason;
  student: UserProfile;
  studentMessage: string;
  aiSummary?: string;
  hadPhoto?: boolean;
  currentPath?: string;
}): Promise<NotifyResult> {
  const target = getProfessorTarget(params.pole);
  const text = buildProfessorWhatsappText(params);

  // 1. Meta WhatsApp Cloud API (si configurée)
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
          needsProfessorSetup: false,
        };
      }
      const errBody = await res.text().catch(() => "");
      console.warn(`[ProfessorNotify] WhatsApp Cloud API HTTP ${res.status}:`, errBody.slice(0, 180));
    } catch (err) {
      console.warn("[ProfessorNotify] WhatsApp Cloud API error:", err);
    }
  }

  // 2. CallMeBot Free WhatsApp API (100% gratuit, directement sur le WhatsApp perso du prof)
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
          needsProfessorSetup: false,
        };
      }
      console.warn(`[ProfessorNotify] CallMeBot HTTP ${res.status}:`, bodyText.slice(0, 180));
    } catch (err) {
      console.warn("[ProfessorNotify] CallMeBot error:", err);
    }
  }

  // 3. Webhook personnalisé optionnel (Make / n8n / Telegram / Slack)
  const webhookUrl = getEnv("PROFESSOR_WEBHOOK_URL");
  if (webhookUrl.startsWith("http")) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pole: params.pole,
          professorName: target.name,
          professorPhone: target.phone,
          reason: params.reason,
          student: {
            fullName: params.student.fullName,
            email: params.student.email,
            phone: params.student.phone,
            filiere: params.student.filiere,
          },
          studentMessage: params.studentMessage,
          aiSummary: params.aiSummary || "",
          hadPhoto: Boolean(params.hadPhoto),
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
          needsProfessorSetup: false,
        };
      }
    } catch (err) {
      console.warn("[ProfessorNotify] Webhook error:", err);
    }
  }

  // Aucune clé passerelle WhatsApp encore activée côté serveur
  console.info(
    `[ProfessorNotify] Demande enregistrée en journal serveur pour ${target.name} (${params.pole}) — clé WhatsApp serveur non encore configurée.`
  );
  return {
    delivered: false,
    via: "queued",
    professorName: target.name,
    needsProfessorSetup: true,
  };
}
