import { NextResponse } from "next/server";
import { checkRateLimit, getServerSession } from "@/lib/server/authSecurity";
import { sendAutomaticProfessorNotification } from "@/lib/server/professorNotify";
import { AiEscalateRequest, AiEscalateResponse, AiEscalationReason } from "@/types/ai";

export const runtime = "nodejs";
export const maxDuration = 20;

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json<AiEscalateResponse>(
        {
          success: false,
          error: "Connecte-toi avec ton compte PrépaSciences pour transmettre un message au professeur.",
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

    // Anti-spam : max 4 envois directs au professeur toutes les 10 minutes
    const rl = checkRateLimit(
      `ai-escalate:${session.email.toLowerCase()}`,
      4,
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
      typeof body.studentMessage === "string" ? body.studentMessage.trim().slice(0, 1200) : "";
    const aiSummary =
      typeof body.aiSummary === "string" ? body.aiSummary.trim().slice(0, 600) : "";

    if (!studentMessage && !aiSummary) {
      return NextResponse.json<AiEscalateResponse>(
        { success: false, error: "Ajoute un court message ou décris ton essai avant l'envoi." },
        { status: 400 }
      );
    }

    const result = await sendAutomaticProfessorNotification({
      pole,
      reason,
      student: session,
      studentMessage,
      aiSummary,
      hadPhoto: Boolean(body.hadPhoto),
      currentPath: typeof body.currentPath === "string" ? body.currentPath.slice(0, 120) : undefined,
    });

    if (result.delivered) {
      return NextResponse.json<AiEscalateResponse>(
        {
          success: true,
          deliveredVia: result.via,
          professorName: result.professorName,
          needsProfessorSetup: false,
          message: `Ton message a été transmis automatiquement sur le WhatsApp de ${result.professorName} (${pole === "maths" ? "Mathématiques" : "Physique-Chimie"}). Il reviendra vers toi dès que possible.`,
        },
        { status: 200 }
      );
    }

    const isStaff = session.role === "admin" || session.role === "teacher";
    return NextResponse.json<AiEscalateResponse>(
      {
        success: true,
        deliveredVia: "queued",
        professorName: result.professorName,
        needsProfessorSetup: true,
        message: isStaff
          ? `Demande enregistrée, mais la clé d'envoi WhatsApp automatique (${pole === "maths" ? "WHATSAPP_CALLMEBOT_KEY_MATHS" : "WHATSAPP_CALLMEBOT_KEY_PC"}) n'est pas encore renseignée dans Vercel / .env.local.`
          : `Ta demande pour ${result.professorName} a bien été enregistrée par PrépaSciences. Le relais WhatsApp automatique est en cours d'activation par l'équipe enseignante.`,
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
