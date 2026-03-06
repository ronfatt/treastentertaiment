"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ContentItem } from "@/lib/data";
import { trackClientEvent } from "@/lib/analytics";

type PlayerClientProps = {
  content: ContentItem;
  initialLastPositionSec: number;
};

export default function PlayerClient({ content, initialLastPositionSec }: PlayerClientProps) {
  const [position, setPosition] = useState(initialLastPositionSec);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const positionRef = useRef(initialLastPositionSec);

  const persistProgress = useCallback(
    async (nextPosition: number) => {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentId: content.id,
          lastPositionSec: Math.max(0, Math.round(nextPosition)),
          durationSec: content.duration_sec ?? undefined
        })
      });
    },
    [content.duration_sec, content.id]
  );

  useEffect(() => {
    trackClientEvent({ event: "view", contentId: content.id });
  }, [content.id]);

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setPosition((prev) => {
        const next = prev + 10;
        persistProgress(next).catch(() => undefined);
        return next;
      });
    }, 10000);

    const onVisibility = () => {
      if (document.hidden) {
        persistProgress(positionRef.current).catch(() => undefined);
      }
    };

    const onBeforeUnload = () => {
      navigator.sendBeacon?.(
        "/api/progress",
        JSON.stringify({
          contentId: content.id,
          lastPositionSec: Math.max(0, Math.round(positionRef.current)),
          durationSec: content.duration_sec ?? undefined
        })
      );
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beforeunload", onBeforeUnload);
      persistProgress(positionRef.current).catch(() => undefined);
    };
  }, [content.id, content.duration_sec, persistProgress]);

  return (
    <section className="rounded-2xl border border-white/15 bg-panel p-5">
      {initialLastPositionSec > 0 ? (
        <p className="mb-3 rounded-lg bg-accent/20 px-3 py-2 text-sm text-orange-100">
          Resume from {Math.floor(initialLastPositionSec / 60)}m {initialLastPositionSec % 60}s
        </p>
      ) : null}
      <p className="text-sm text-muted">Auto-save progress every 10 seconds (MVP simulation).</p>
      <p className="mt-2 text-sm">
        Current last_position_sec: <strong>{Math.max(0, Math.round(position))}</strong>
      </p>
    </section>
  );
}
