import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/server/authSecurity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const res = NextResponse.json({ success: true });
  clearSessionCookie(res, req);
  return res;
}
