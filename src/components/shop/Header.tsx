"use client";

import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#050505]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-4 md:px-6">
        <Link
          href="/"
          className="text-sm font-semibold tracking-[0.2em] text-zinc-100"
        >
          CLAN OG
        </Link>
        <nav className="flex items-center gap-6 text-xs font-medium uppercase tracking-widest text-zinc-400">
          <Link href="/catalogo" className="transition hover:text-zinc-200">
            CATALOGO
          </Link>
          <Link href="#contacto" className="transition hover:text-zinc-200">
            CONTACTO
          </Link>
        </nav>
      </div>
    </header>
  );
}
