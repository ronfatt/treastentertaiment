"use client";

import { useState } from "react";

type MyListButtonProps = {
  contentId: string;
  initialSaved?: boolean;
  className?: string;
  unsavedLabel?: string;
  savedLabel?: string;
};

export default function MyListButton({
  contentId,
  initialSaved = false,
  className,
  unsavedLabel = "My List",
  savedLabel = "In My List"
}: MyListButtonProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  async function toggleList() {
    setLoading(true);
    try {
      const res = await fetch("/api/user-list/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentId })
      });
      const data = (await res.json()) as { saved?: boolean };
      if (typeof data.saved === "boolean") setSaved(data.saved);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggleList}
      disabled={loading}
      className={className ?? "rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold"}
    >
      {saved ? savedLabel : unsavedLabel}
    </button>
  );
}
