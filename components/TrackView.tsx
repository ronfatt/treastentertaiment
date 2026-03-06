"use client";

import { useEffect } from "react";
import { trackClientEvent } from "@/lib/analytics";

type TrackViewProps = {
  contentId: string;
};

export default function TrackView({ contentId }: TrackViewProps) {
  useEffect(() => {
    trackClientEvent({ event: "view", contentId }).catch(() => undefined);
  }, [contentId]);

  return null;
}
