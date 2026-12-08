import { NextResponse } from "next/server";
import { checkRateLimit, getServerSession } from "@/lib/server/authSecurity";
import { sendAutomaticProfessorNotification } from "@/lib/server/professorNotify";
import {
  createInboxMessage,
  updateInboxDeliveryChannel,
} from "@/lib/server/professorInboxStore";
import {
  AiEscalateRequest,
  AiEscalateResponse,
  AiEscalationReason,
  AiImageAttachment,
} from "@/types/ai";

export const runtime = "nodejs";
export const maxDuration = 25;

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json<AiEscalateResponse>(
        {
          success: false,
          error:
            "Connecte-toi avec ton compte PrépaSciences pour transmettre un message au professeur.",
        },
        { status: 401 }
      );
    }

    const isAllowed =
      session.role === "admin" ||
      session.role === "teacher" ||
      (session.role === "student" && session.status === "active");

    if (!isAllowed) {
      return NextResponse.json<AiEscalateResponse>(
        {
          success: false,
          error: "Ton compte doit être activé pour envoyer directement un message aux professeurs.",
        },
        { status: 403 }
      );
    }

    // Anti-spam : max 5 envois directs au professeur toutes les 10 minutes
    const rl = checkRateLimit(
      `ai-escalate:${session.email.toLowerCase()}`,
      5,
      10 * 60 * 1000
    );
    if (!rl.allowed) {
      return NextResponse.json<AiEscalateResponse>(
        {
          success: false,
          error: `Tu as déjà transmis plusieurs messages récemment. Patiente ${Math.ceil(rl.retryAfterSec / 60)} min avant un nouvel envoi.`,
        },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => null)) as AiEscalateRequest | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json<AiEscalateResponse>(
        { success: false, error: "Requête invalide." },
        { status: 400 }
      );
    }

    const pole: "maths" | "pc" = body.pole === "maths" ? "maths" : "pc";
    const reason: AiEscalationReason =
      body.reason === "essai" || body.reason === "probleme" ? body.reason : "blocage";
    const studentMessage =
      typeof body.studentMessage === "string" ? body.studentMessage.trim().slice(0, 1500) : "";
    const aiSummary =
      typeof body.aiSummary === "string" ? body.aiSummary.trim().slice(0, 600) : "";
    const currentPath =
      typeof body.currentPath === "string" ? body.currentPath.slice(0, 120) : undefined;

    // Validation de la photo d'exercice / essai optionnelle
    let image: AiImageAttachment | undefined;
    if (body.image && typeof body.image === "object") {
      const mime = body.image.mimeType;
      const b64 = typeof body.image.base64 === "string" ? body.image.base64.trim() : "";
      const allowedMime = mime === "image/jpeg" || mime === "image/png" || mime === "image/webp";
      if (allowedMime && b64 && b64.length <= 3_500_000) {
        image = { base64: b64, mimeType: mime };
      }
    }

    if (!studentMessage && !aiSummary && !image) {
      return NextResponse.json<AiEscalateResponse>(
        {
          success: false,
          error: "Ajoute un court message ou une photo de ton essai avant l'envoi.",
        },
        { status: 400 }
      );
    }

    const imageDataUrl = image
      ? `data:${image.mimeType};base64,${image.base64}`
      : undefined;

    // 1. Enregistrement permanent dans la Boîte de réception Professeurs (/dashboard-prof)
    // Garanti 100 % fiable même si aucun relais externe n'est encore configuré !
    const stored = await createInboxMessage({
      pole,
      reason,
      studentName: session.fullName,
      studentEmail: session.email,
      studentPhone: session.phone || "",
      studentFiliere: session.filiere || "CPGE",
      studentMessage: studentMessage || "Photo d'exercice / essai partagé par l'étudiant",
      aiSummary: aiSummary || undefined,
      imageDataUrl,
      currentPath,
      deliveredVia: "inbox",
    });

    // 2. Notification push instantanée vers le téléphone du professeur (Telegram Officiel avec photo + bouton WhatsApp 1 clic)
    const notify = await sendAutomaticProfessorNotification({
      pole,
      reason,
      student: session,
      studentMessage: studentMessage || "Photo d'exercice / essai partagé par l'étudiant",
      aiSummary,
      hadPhoto: Boolean(body.hadPhoto || image),
      image,
      currentPath,
    });

    if (notify.delivered && stored.saved) {
      await updateInboxDeliveryChannel(stored.item.id, notify.via);
    }

    const poleLabel = pole === "maths" ? "Mathématiques" : "Physique-Chimie";
    const confirmationText = notify.delivered
      ? `Transmis instantanément à ${notify.professorName} (${poleLabel}) et enregistré dans son espace professeur. Il pourra te répondre directement sur WhatsApp !`
      : `Bien reçu ! Ton message${image ? " (avec ta photo)" : ""} a été déposé directement dans la boîte de réception de ${notify.professorName} (${poleLabel}). Il reviendra vers toi dès que possible.`;

    return NextResponse.json<AiEscalateResponse>(
      {
        success: true,
        deliveredVia: notify.via,
        savedToInbox: stored.saved,
        inboxId: stored.item.id,
        professorName: notify.professorName,
        needsRelaySetup: notify.needsRelaySetup,
        message: confirmationText,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[/api/ai/escalate] Unexpected error:", err);
    return NextResponse.json<AiEscalateResponse>(
      {
        success: false,
        error: "Impossible de transmettre le message pour le moment. Réessaie dans quelques secondes.",
      },
      { status: 500 }
    );
  }
}
