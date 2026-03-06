type AnalyticsPayload = {
  event: "view" | "search";
  contentId?: string;
  query?: string;
};

export async function trackClientEvent(payload: AnalyticsPayload) {
  if (typeof window === "undefined") return;
  if (payload.event === "view" && payload.contentId) {
    await fetch("/api/analytics/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentId: payload.contentId })
    });
    return;
  }

  if (payload.event === "search" && payload.query) {
    await fetch("/api/analytics/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: payload.query })
    });
  }
}
