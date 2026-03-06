import { NextResponse } from "next/server";
import { ensureGuestUser, GUEST_COOKIE_KEY } from "@/lib/guest";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { guestId?: string };
  const incomingId = body.guestId?.trim();
  if (!incomingId) {
    return NextResponse.json({ ok: false, error: "guestId is required" }, { status: 400 });
  }

  await ensureGuestUser(incomingId);
  const res = NextResponse.json({ ok: true, guestId: incomingId });
  res.cookies.set(GUEST_COOKIE_KEY, incomingId, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365
  });
  return res;
}
