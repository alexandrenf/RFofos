import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="layout-shell flex flex-wrap items-center justify-between gap-4 pb-4 pt-6">
      <Link href="/" className="flex items-center gap-3">
        <span className="editorial-title text-3xl text-[var(--accent)]">
          RF
        </span>
        <div>
          <p className="mono text-[11px] uppercase tracking-[0.28em] text-[var(--ink-soft)]">
            Hospital Infantil Albert Sabin
          </p>
          <h1 className="text-lg text-[var(--ink)]">RFOFOS 2026</h1>
        </div>
      </Link>
      <nav className="flex flex-wrap gap-2 text-sm text-[var(--ink-soft)]">
        <Link
          href="/"
          className="rounded-full border border-[var(--line)] px-4 py-2 hover:border-[var(--accent-soft)] hover:text-[var(--ink)]"
        >
          Início
        </Link>
        <Link
          href="/fonte"
          className="rounded-full border border-[var(--line)] px-4 py-2 hover:border-[var(--accent-soft)] hover:text-[var(--ink)]"
        >
          PDF-fonte
        </Link>
      </nav>
    </header>
  );
}
