import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto grid w-full max-w-app gap-4 px-4 py-8 text-xs text-muted sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        <div className="space-y-1">
          <p className="font-display text-2xl tracking-wider text-accent">TREAST+</p>
          <p>Short Drama • Music Video • Motion Comic • Originals</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/home" className="hover:text-white">
            About
          </Link>
          <Link href="/discover" className="hover:text-white">
            Creators
          </Link>
          <Link href="/library" className="hover:text-white">
            Submit Content
          </Link>
          <Link href="/profile" className="hover:text-white">
            Advertise
          </Link>
          <Link href="/search" className="hover:text-white">
            Contact
          </Link>
        </div>
        <div className="text-left sm:text-right">© {new Date().getFullYear()} TREAST Entertainment Hub</div>
      </div>
    </footer>
  );
}
