"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

const navItems = [
  { label: "Home", href: "/home" },
  { label: "Drama", href: "/browse?category=Malay%20Drama" },
  { label: "Music", href: "/browse?category=Music%20Video" },
  { label: "Shorts", href: "/shorts" },
  { label: "Originals", href: "/browse?category=Motion%20Comic" },
  { label: "Discover", href: "/discover" }
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
  }

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 border-b backdrop-blur-xl transition ${scrolled ? "border-white/15 bg-[#030b18]/90" : "border-white/10 bg-canvas/65"}`}>
      <div className="mx-auto flex w-full max-w-app items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/home" className="shrink-0 leading-none">
          <span className="block font-display text-4xl tracking-wider text-accent">TREAST+</span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-muted">ENTERTAINMENT HUB</span>
        </Link>

        <nav className="hidden flex-wrap gap-2 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                pathname === item.href.split("?")[0]
                  ? "border-accent bg-accent/20 text-white"
                  : "border-white/15 bg-white/5 text-slate-200 hover:border-white/30"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={onSubmit} className="ml-auto flex w-full max-w-xs items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            className="w-full rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs outline-none ring-accent/70 transition focus:ring-2"
          />
          <button type="submit" className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold">
            Search
          </button>
        </form>

        <Link href="/library" className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold">
          My List
        </Link>
        <Link href="/profile" className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold">
          Profile
        </Link>
      </div>
    </header>
  );
}
