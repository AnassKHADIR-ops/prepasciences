import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server/authSecurity";
import { listInboxMessages } from "@/lib/server/professorInboxStore";
import { getTelegramRelayStatus } from "@/lib/server/professorNotify";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession();
  if (!session || (session.role !== "admin" && session.role !== "teacher")) {
    return NextResponse.json(
      { success: false, error: "Accès réservé aux professeurs et administrateurs." },
      { status: 403 }
    );
  }

  const { items, storage } = await listInboxMessages(100);
  const unreadCount = items.filter((m) => m.status === "new").length;
  const telegramRelay = getTelegramRelayStatus();

  return NextResponse.json(
    {
      success: true,
      items,
      unreadCount,
      storage,
      telegramRelay,
    },
    { status: 200 }
  );
}
