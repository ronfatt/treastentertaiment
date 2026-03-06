import { NextResponse } from "next/server";
import { AnalyticsEventType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ensureGuestUser, getGuestIdFromCookie } from "@/lib/guest";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { query?: string };
  const query = body.query?.trim();
  if (!query) {
    return NextResponse.json({ ok: false, error: "query is required" }, { status: 400 });
  }

  const guestId = await getGuestIdFromCookie();
  if (guestId) {
    await ensureGuestUser(guestId);
  }

  await prisma.analytics.create({
    data: {
      event_name: AnalyticsEventType.SEARCH,
      user_id: guestId ?? null,
      metadata: { query },
      platform: "web"
    }
  });

  return NextResponse.json({ ok: true });
}
