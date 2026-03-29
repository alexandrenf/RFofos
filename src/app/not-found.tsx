import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <main className="pb-16">
      <SiteHeader />
      <section className="layout-shell pt-10">
        <div className="paper-panel px-8 py-10">
          <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
            Não encontrado
          </p>
          <h1 className="editorial-title mt-3 text-5xl text-[var(--ink)]">
            O trecho solicitado não está disponível.
          </h1>
          <p className="mt-5 lede">
            Volte ao índice principal ou abra o PDF original para conferir a
            paginação manualmente.
          </p>
          <div className="mt-6 flex gap-3">
            <Link
              href="/"
              className="rounded-full bg-[var(--ink)] px-5 py-3 text-[var(--paper)]"
            >
              Ir para o início
            </Link>
            <Link
              href="/fonte"
              className="rounded-full border border-[var(--line)] px-5 py-3 text-[var(--ink-soft)]"
            >
              Abrir PDF-fonte
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
