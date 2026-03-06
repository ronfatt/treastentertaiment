import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureGuestUser, getGuestIdFromCookie } from "@/lib/guest";

export async function POST(req: Request) {
  const guestId = await getGuestIdFromCookie();
  if (!guestId) {
    return NextResponse.json({ ok: false, error: "Guest not initialized" }, { status: 401 });
  }
  await ensureGuestUser(guestId);

  const body = (await req.json()) as { contentId?: string; lastPositionSec?: number; durationSec?: number };
  const contentId = body.contentId?.trim();
  if (!contentId || typeof body.lastPositionSec !== "number") {
    return NextResponse.json({ ok: false, error: "contentId and lastPositionSec are required" }, { status: 400 });
  }

  const duration = body.durationSec && body.durationSec > 0 ? body.durationSec : null;
  const percent = duration ? Math.min(100, (body.lastPositionSec / duration) * 100) : 0;

  const progress = await prisma.userProgress.upsert({
    where: { user_id_content_id: { user_id: guestId, content_id: contentId } },
    create: {
      user_id: guestId,
      content_id: contentId,
      last_position: Math.max(0, Math.round(body.lastPositionSec)),
      watch_percent: percent,
      is_completed: percent >= 95
    },
    update: {
      last_position: Math.max(0, Math.round(body.lastPositionSec)),
      watch_percent: percent,
      is_completed: percent >= 95,
      last_watched_at: new Date()
    }
  });

  return NextResponse.json({ ok: true, progress });
}
