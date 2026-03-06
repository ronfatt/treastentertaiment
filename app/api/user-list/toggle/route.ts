import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureGuestUser, getGuestIdFromCookie } from "@/lib/guest";

export async function POST(req: Request) {
  const guestId = await getGuestIdFromCookie();
  if (!guestId) {
    return NextResponse.json({ ok: false, error: "Guest not initialized" }, { status: 401 });
  }
  await ensureGuestUser(guestId);

  const body = (await req.json()) as { contentId?: string };
  const contentId = body.contentId?.trim();
  if (!contentId) {
    return NextResponse.json({ ok: false, error: "contentId is required" }, { status: 400 });
  }

  const existing = await prisma.userList.findUnique({
    where: {
      user_id_content_id_list_type: {
        user_id: guestId,
        content_id: contentId,
        list_type: "MY_LIST"
      }
    }
  });

  if (existing) {
    await prisma.userList.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true, saved: false });
  }

  await prisma.userList.create({
    data: {
      user_id: guestId,
      content_id: contentId,
      list_type: "MY_LIST"
    }
  });
  return NextResponse.json({ ok: true, saved: true });
}
