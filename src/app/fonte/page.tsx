import Image from "next/image";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { getPages, getSiteMeta } from "@/lib/data";

export const metadata: Metadata = {
  title: "Fonte original",
};

export default function SourcePage() {
  const meta = getSiteMeta();
  const cover = getPages().find((page) => page.pageNumber === 1);

  return (
    <main className="pb-16">
      <SiteHeader />
      <section className="layout-shell grid gap-8 pt-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="paper-panel px-6 py-7 sm:px-8">
          <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
            Fonte de verdade
          </p>
          <h1 className="editorial-title mt-2 text-5xl text-[var(--ink)]">
            PDF original do manual
          </h1>
          <p className="mt-5 lede">
            Use esta vista para confirmar qualquer item diretamente no documento
            público. O site foi montado a partir deste arquivo e mantém link
            direto para as páginas de origem.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={meta.sourcePdfPath}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[var(--ink)] px-5 py-3 text-[var(--paper)]"
            >
              Abrir PDF em nova aba
            </a>
            <a
              href={meta.sourcePdfPath}
              download={meta.sourcePdfName}
              className="rounded-full border border-[var(--line)] px-5 py-3 text-[var(--ink-soft)]"
            >
              Baixar arquivo
            </a>
          </div>
          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="detail-card px-4 py-4">
              <dt className="mono text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                Atualização
              </dt>
              <dd className="mt-2 text-lg text-[var(--ink)]">
                {meta.updatedLabel}
              </dd>
            </div>
            <div className="detail-card px-4 py-4">
              <dt className="mono text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                Extensão
              </dt>
              <dd className="mt-2 text-lg text-[var(--ink)]">
                {meta.pageCount} páginas
              </dd>
            </div>
          </dl>
        </div>

        <div className="paper-panel overflow-hidden p-4">
          {cover ? (
            <Image
              src={cover.imagePath}
              alt="Capa do PDF RFOFOS 2026"
              className="page-image w-full"
              width={1192}
              height={1684}
            />
          ) : null}
          <iframe
            src={`${meta.sourcePdfPath}#page=1`}
            title="PDF original RFOFOS 2026"
            className="mt-4 h-[72vh] w-full rounded-2xl border border-[var(--line)] bg-white"
          />
        </div>
      </section>
    </main>
  );
}
