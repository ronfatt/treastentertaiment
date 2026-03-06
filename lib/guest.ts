import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const GUEST_COOKIE_KEY = "treast_guest_user_id";

export async function getGuestIdFromCookie() {
  const store = await cookies();
  return store.get(GUEST_COOKIE_KEY)?.value ?? null;
}

export async function ensureGuestUser(guestId: string) {
  const existing = await prisma.user.findUnique({ where: { id: guestId } });
  if (existing) return existing;

  return prisma.user.create({
    data: {
      id: guestId,
      email: `${guestId}@guest.treast.local`,
      display_name: "Guest Viewer",
      country: "MY"
    }
  });
}
