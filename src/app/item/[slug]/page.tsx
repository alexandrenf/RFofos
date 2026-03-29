import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookmarkToggle } from "@/components/bookmark-toggle";
import { RecentTracker } from "@/components/recent-tracker";
import { SiteHeader } from "@/components/site-header";
import {
  getEntries,
  getEntryBySlug,
  getPageByNumber,
  getSectionBySlug,
} from "@/lib/data";
import { formatPageRange } from "@/lib/utils";

type ItemPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getEntries().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: ItemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntryBySlug(slug);

  if (!entry) {
    return {};
  }

  return {
    title: entry.title,
    description: `${entry.title} nas páginas ${entry.pageNumbers.join(", ")} do RFOFOS 2026.`,
  };
}

export default async function ItemPage({ params }: ItemPageProps) {
  const { slug } = await params;
  const entry = getEntryBySlug(slug);

  if (!entry) {
    notFound();
  }

  const section = getSectionBySlug(entry.sectionSlug);
  const sourcePages = entry.pageNumbers
    .map((pageNumber) => getPageByNumber(pageNumber))
    .filter((page) => page !== undefined);

  return (
    <main className="pb-16">
      <RecentTracker
        item={{
          href: `/item/${entry.slug}`,
          id: `item:${entry.slug}`,
          kind: "item",
          title: entry.title,
        }}
      />
      <SiteHeader />
      <section className="layout-shell grid gap-8 pt-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="paper-panel px-6 py-7 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            {section ? (
              <Link href={`/secao/${section.slug}`} className="badge">
                {section.title}
              </Link>
            ) : null}
            <span className="badge">{formatPageRange(entry.pageNumbers)}</span>
            <BookmarkToggle
              item={{
                href: `/item/${entry.slug}`,
                id: `item:${entry.slug}`,
                kind: "item",
                title: entry.title,
              }}
            />
          </div>
          <h1 className="editorial-title mt-5 text-5xl text-[var(--ink)]">
            {entry.title}
          </h1>
          <p className="mt-5 lede">
            Exibição fiel do conteúdo estruturado extraído do PDF. Sempre use as
            páginas-fonte ao lado para validar contexto, tabela ou observação
            clínica antes de prescrever.
          </p>
          <div className="fidelity-note mt-6 rounded-2xl px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
            Sem resumo clínico adicional, sem cálculo derivado e sem reescrita.
          </div>
        </div>

        <div className="paper-panel px-5 py-5">
          <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
            Páginas-fonte
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {sourcePages.map((page) => (
              <Link
                key={page.pageNumber}
                href={`/pagina/${page.pageNumber}`}
                className="detail-card overflow-hidden p-3 hover:bg-white"
              >
                    <Image
                      src={page.imagePath}
                      alt={`Página ${page.pageNumber} do PDF`}
                      className="page-image w-full"
                      width={1192}
                      height={1684}
                    />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-sm text-[var(--ink)]">Página {page.pageNumber}</p>
                  <span className="badge">abrir</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="layout-shell grid gap-8 pt-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
            Campos estruturados
          </p>
          {entry.structuredFields.map((field) => (
            <article key={`${entry.slug}-${field.label}`} className="paper-panel px-5 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl text-[var(--ink)]">{field.label}</h2>
                <span className="badge">{formatPageRange(field.pageNumbers)}</span>
              </div>
              <div className="prose-block mt-4 text-[15px] text-[var(--ink-soft)]">
                {field.value}
              </div>
            </article>
          ))}
        </div>
        <aside className="space-y-4">
          <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
            Blocos preservados
          </p>
          {entry.blocks.map((block, index) => (
            <article
              key={`${entry.slug}-block-${index}`}
              className="detail-card px-5 py-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm uppercase tracking-[0.18em] text-[var(--ink-soft)]">
                  {block.kind === "note" ? "Observação" : "Trecho"}
                </p>
                <span className="badge">{formatPageRange(block.pageNumbers)}</span>
              </div>
              <div className="prose-block mt-4 text-[15px] text-[var(--ink)]">
                {block.text}
              </div>
            </article>
          ))}
        </aside>
      </section>
    </main>
  );
}
