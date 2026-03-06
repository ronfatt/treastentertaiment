import { NextResponse } from "next/server";
import { AnalyticsEventType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ensureGuestUser, getGuestIdFromCookie } from "@/lib/guest";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { contentId?: string };
  const contentId = body.contentId?.trim();
  if (!contentId) {
    return NextResponse.json({ ok: false, error: "contentId is required" }, { status: 400 });
  }

  const guestId = await getGuestIdFromCookie();
  if (guestId) {
    await ensureGuestUser(guestId);
  }

  const existing = await prisma.analytics.findFirst({
    where: { content_id: contentId, event_name: AnalyticsEventType.VIEW_TITLE }
  });

  if (existing) {
    await prisma.analytics.update({
      where: { id: existing.id },
      data: {
        views: { increment: 1 },
        user_id: guestId ?? existing.user_id
      }
    });
  } else {
    await prisma.analytics.create({
      data: {
        event_name: AnalyticsEventType.VIEW_TITLE,
        content_id: contentId,
        user_id: guestId ?? null,
        views: 1,
        platform: "web"
      }
    });
  }

  return NextResponse.json({ ok: true });
}
