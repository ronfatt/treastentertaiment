import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 rounded-2xl border border-white/15 bg-panel p-8">
      <h1 className="text-3xl font-extrabold">Title Not Found</h1>
      <p className="text-sm text-muted">The content you are looking for is not available in this MVP catalog.</p>
      <Link href="/home" className="inline-block rounded-full bg-accent px-5 py-2 text-sm font-bold text-black">
        Back Home
      </Link>
    </div>
  );
}
