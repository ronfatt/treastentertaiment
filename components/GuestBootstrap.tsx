"use client";

import { useEffect } from "react";
import { getGuestIdFromLocalStorage, setGuestIdToLocalStorage } from "@/lib/storage";

function generateGuestId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function GuestBootstrap() {
  useEffect(() => {
    const existing = getGuestIdFromLocalStorage();
    const guestId = existing ?? generateGuestId();
    if (!existing) {
      setGuestIdToLocalStorage(guestId);
    }
    document.cookie = `treast_guest_user_id=${guestId}; path=/; max-age=31536000; samesite=lax`;

    fetch("/api/guest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guestId })
    }).catch(() => undefined);
  }, []);

  return null;
}
