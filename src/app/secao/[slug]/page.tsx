import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookmarkToggle } from "@/components/bookmark-toggle";
import { RecentTracker } from "@/components/recent-tracker";
import { SearchExplorer } from "@/components/search-explorer";
import { SiteHeader } from "@/components/site-header";
import { getEntries, getPages, getSectionBySlug, getSections } from "@/lib/data";
import { formatPageRange, summarizeText } from "@/lib/utils";

type SectionPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getSections().map((section) => ({ slug: section.slug }));
}

export async function generateMetadata({
  params,
}: SectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const section = getSectionBySlug(slug);

  if (!section) {
    return {};
  }

  return {
    title: section.title,
    description: `Seção ${section.order} do RFOFOS 2026, páginas ${section.startPage} a ${section.endPage}.`,
  };
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { slug } = await params;
  const section = getSectionBySlug(slug);

  if (!section) {
    notFound();
  }

  const sections = getSections();
  const entries = getEntries().filter(
    (entry) =>
      entry.sectionSlug === section.slug ||
      entry.pageNumbers.some(
        (pageNumber) =>
          pageNumber >= section.startPage && pageNumber <= section.endPage,
      ),
  );
  const pages = getPages().filter(
    (page) =>
      page.pageNumber >= section.startPage && page.pageNumber <= section.endPage,
  );

  const pageResources = pages.filter(
    (page) =>
      !entries.some((entry) => entry.pageNumbers.includes(page.pageNumber)),
  );

  return (
    <main className="pb-16">
      <RecentTracker
        item={{
          href: `/secao/${section.slug}`,
          id: `section:${section.slug}`,
          kind: "section",
          title: section.title,
        }}
      />
      <SiteHeader />
      <section className="layout-shell grid gap-8 pt-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="paper-panel px-6 py-7 sm:px-8">
          <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
            Seção {section.order}
          </p>
          <h1 className="editorial-title mt-2 text-5xl text-[var(--ink)]">
            {section.title}
          </h1>
          <p className="mt-5 lede">
            Navegação por páginas e itens estruturados dentro do intervalo
            reconhecido desta seção. Use a busca abaixo para filtrar apenas este
            recorte do manual.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="badge">
              p. {section.startPage}–{section.endPage}
            </span>
            <span className="badge">{entries.length} itens vinculados</span>
            <BookmarkToggle
              item={{
                href: `/secao/${section.slug}`,
                id: `section:${section.slug}`,
                kind: "section",
                title: section.title,
              }}
            />
          </div>
        </div>
        <SearchExplorer
          sections={sections}
          initialSectionSlug={section.slug}
        />
      </section>

      <section className="layout-shell grid gap-8 pt-8 lg:grid-cols-[1fr_0.75fr]">
        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
                Itens
              </p>
              <h2 className="editorial-title mt-2 text-4xl text-[var(--ink)]">
                Entradas estruturadas
              </h2>
            </div>
          </div>
          <div className="mt-6 grid gap-4">
            {entries.length === 0 ? (
              <div className="detail-card px-5 py-5 text-sm leading-7 text-[var(--ink-soft)]">
                Esta seção depende principalmente de páginas-fonte e material
                imagético, sem entradas estruturadas suficientes para um cartão
                separado.
              </div>
            ) : (
              entries.map((entry) => (
                <Link
                  key={entry.slug}
                  href={`/item/${entry.slug}`}
                  className="paper-panel px-5 py-5 transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="badge">{formatPageRange(entry.pageNumbers)}</span>
                    {entry.verified ? (
                      <span className="badge">texto verificado</span>
                    ) : (
                      <span className="badge">revisão necessária</span>
                    )}
                  </div>
                  <h3 className="mt-4 text-2xl text-[var(--ink)]">
                    {entry.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                    {summarizeText(
                      [
                        ...entry.structuredFields.map((field) => field.value),
                        ...entry.blocks.map((block) => block.text),
                      ].join(" "),
                    )}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="paper-panel px-6 py-6">
            <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
              Páginas-fonte
            </p>
            <h2 className="editorial-title mt-2 text-3xl text-[var(--ink)]">
              Páginas relacionadas
            </h2>
            <div className="mt-5 space-y-3">
              {pageResources.map((page) => (
                <Link
                  key={page.pageNumber}
                  href={`/pagina/${page.pageNumber}`}
                  className="detail-card block px-4 py-4 hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-base text-[var(--ink)]">{page.title}</p>
                    <span className="badge">p. {page.pageNumber}</span>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                    {summarizeText(page.previewText || page.text)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
