import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server/authSecurity";
import {
  addProfessorReplyToInbox,
  deleteInboxMessage,
  updateInboxMessageStatus,
} from "@/lib/server/professorInboxStore";
import { tryNotifyStudentOnWhatsapp } from "@/lib/server/professorNotify";
import { AiImageAttachment } from "@/types/ai";

export const runtime = "nodejs";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "teacher")) {
    return NextResponse.json(
      { success: false, error: "Accès réservé aux professeurs et administrateurs." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Identifiant manquant." }, { status: 400 });
  }

  const body = (await req.json().catch(() => null)) as {
    status?: string;
    replyText?: string;
    replyPole?: "maths" | "pc";
    replyImage?: AiImageAttachment;
  } | null;

  // Mode 1 : Réponse directe du professeur envoyée dans le chat IA de l'étudiant
  const replyText = typeof body?.replyText === "string" ? body.replyText.trim().slice(0, 3000) : "";
  let replyImageDataUrl: string | undefined;
  if (body?.replyImage && typeof body.replyImage === "object") {
    const mime = body.replyImage.mimeType;
    const b64 = typeof body.replyImage.base64 === "string" ? body.replyImage.base64.trim() : "";
    const allowedMime = mime === "image/jpeg" || mime === "image/png" || mime === "image/webp";
    if (allowedMime && b64 && b64.length <= 3_500_000) {
      replyImageDataUrl = `data:${mime};base64,${b64}`;
    }
  }

  if (replyText || replyImageDataUrl) {
    const emailLower = (session.email || "").toLowerCase();
    const inferredPole: "maths" | "pc" =
      body?.replyPole === "maths" || body?.replyPole === "pc"
        ? body.replyPole
        : emailLower.includes("khadir")
        ? "maths"
        : emailLower.includes("eddams")
        ? "pc"
        : "pc";

    const authorName = emailLower.includes("khadir")
      ? "Pr. Anass Khadir"
      : emailLower.includes("eddams")
      ? "Pr. Hassan Eddams"
      : session.fullName ||
        (inferredPole === "maths" ? "Pr. Anass Khadir" : "Pr. Hassan Eddams");

    const result = await addProfessorReplyToInbox(id, {
      authorName,
      pole: inferredPole,
      text: replyText || "Voici une photo de correction / explication :",
      imageDataUrl: replyImageDataUrl,
    });

    if (!result.success || !result.item) {
      return NextResponse.json(
        { success: false, error: "Message introuvable ou impossible d'enregistrer la réponse." },
        { status: 404 }
      );
    }

    // Notification WhatsApp automatique à l'étudiant si Meta WhatsApp Cloud API est activée
    const studentWhatsappNotified = await tryNotifyStudentOnWhatsapp({
      studentPhone: result.item.studentPhone,
      studentName: result.item.studentName,
      professorName: authorName,
      pole: inferredPole,
      hasPhoto: Boolean(replyImageDataUrl),
    });

    return NextResponse.json(
      { success: true, item: result.item, studentWhatsappNotified },
      { status: 200 }
    );
  }

  // Mode 2 : Simple changement de statut (Traité / Non traité)
  const nextStatus = body?.status === "resolved" ? "resolved" : "new";
  const result = await updateInboxMessageStatus(
    id,
    nextStatus,
    session.fullName || session.email
  );
  if (!result.success) {
    return NextResponse.json(
      { success: false, error: "Message introuvable ou impossible à mettre à jour." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, item: result.item }, { status: 200 });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "teacher")) {
    return NextResponse.json(
      { success: false, error: "Accès réservé aux professeurs et administrateurs." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Identifiant manquant." }, { status: 400 });
  }

  const deleted = await deleteInboxMessage(id);
  if (!deleted) {
    return NextResponse.json(
      { success: false, error: "Impossible de supprimer ce message." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
