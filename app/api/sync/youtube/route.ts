import { NextResponse } from "next/server";
import { runYouTubeSync } from "@/lib/youtube-sync";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function isAuthorized(request: Request) {
  const expectedSecret = process.env.YOUTUBE_SYNC_SECRET || process.env.CRON_SECRET;
  if (!expectedSecret) return true;

  const url = new URL(request.url);
  const querySecret = url.searchParams.get("secret");
  const headerSecret = request.headers.get("x-sync-secret");
  const authHeader = request.headers.get("authorization");
  const bearer = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  return [querySecret, headerSecret, bearer].some((token) => token === expectedSecret);
}

async function handleSync(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(request.url);
    const max = Number(url.searchParams.get("max") ?? "");
    const summary = await runYouTubeSync(Number.isFinite(max) && max > 0 ? max : undefined);
    return NextResponse.json({ ok: true, summary });
  } catch (error) {
    console.error("[youtube-sync] failed:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return handleSync(request);
}

export async function POST(request: Request) {
  return handleSync(request);
}
