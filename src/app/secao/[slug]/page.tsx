import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookmarkToggle } from "@/components/bookmark-toggle";
import { PageTranscript } from "@/components/page-transcript";
import { RecentTracker } from "@/components/recent-tracker";
import { SiteHeader } from "@/components/site-header";
import {
  getEntries,
  getPages,
  getSectionBySlug,
  getSections,
  getSiteMeta,
} from "@/lib/data";
import { formatPageRange } from "@/lib/utils";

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
    description: `Capítulo ${section.order} do RFOFOS 2026, com leitura contínua das páginas ${section.startPage} a ${section.endPage}.`,
  };
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { slug } = await params;
  const section = getSectionBySlug(slug);

  if (!section) {
    notFound();
  }

  const sections = getSections();
  const siteMeta = getSiteMeta();
  const currentSectionIndex = sections.findIndex(
    (currentSection) => currentSection.slug === section.slug,
  );
  const previousSection =
    currentSectionIndex > 0 ? sections[currentSectionIndex - 1] : undefined;
  const nextSection =
    currentSectionIndex >= 0 && currentSectionIndex < sections.length - 1
      ? sections[currentSectionIndex + 1]
      : undefined;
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
  const navigationEntries = entries
    .slice()
    .sort(
      (left, right) =>
        left.pageNumbers[0] - right.pageNumbers[0] ||
        left.title.localeCompare(right.title, "pt-BR"),
    );
  const lowTextPages = pages.filter((page) => page.requiresReview);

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
      <section className="layout-shell grid gap-8 pt-4 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="paper-panel relative overflow-hidden px-6 py-7 sm:px-8 sm:py-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(143,79,66,0.12),_transparent_34%),linear-gradient(135deg,_rgba(236,227,208,0.32),_transparent_62%)]" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-3">
              <span className="badge">Seção {section.order}</span>
              <span className="badge">
                p. {section.startPage}–{section.endPage}
              </span>
              <span className="badge">{pages.length} páginas</span>
            </div>
            <h1 className="editorial-title mt-5 text-5xl text-[var(--ink)] sm:text-6xl">
              {section.title}
            </h1>
            <p className="mt-5 lede">
              Este capítulo agora é exibido em leitura contínua. O texto abaixo
              vem das páginas extraídas desta seção, com a imagem original
              sempre disponível para conferência imediata.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="detail-card px-4 py-4">
                <p className="mono text-[11px] uppercase tracking-[0.24em] text-[var(--ink-soft)]">
                  Entradas
                </p>
                <p className="mt-2 text-2xl text-[var(--ink)]">
                  {navigationEntries.length}
                </p>
              </div>
              <div className="detail-card px-4 py-4">
                <p className="mono text-[11px] uppercase tracking-[0.24em] text-[var(--ink-soft)]">
                  Texto verificado
                </p>
                <p className="mt-2 text-2xl text-[var(--ink)]">
                  {pages.filter((page) => page.verified && Boolean(page.text)).length}
                </p>
              </div>
              <div className="detail-card px-4 py-4">
                <p className="mono text-[11px] uppercase tracking-[0.24em] text-[var(--ink-soft)]">
                  Páginas imagem-first
                </p>
                <p className="mt-2 text-2xl text-[var(--ink)]">
                  {lowTextPages.length}
                </p>
              </div>
            </div>
            <div className="fidelity-note mt-6 rounded-2xl px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
              Sem reescrita clínica. Quando a extração textual não é confiável,
              a página permanece em modo imagem-first e fora da indexação.
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#capitulo"
                className="rounded-full bg-[var(--ink)] px-5 py-3 text-[var(--paper)] transition-transform duration-300 hover:-translate-y-0.5"
              >
                Ler capítulo
              </a>
              <a
                href={`${siteMeta.sourcePdfPath}#page=${section.startPage}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-[var(--line)] px-5 py-3 text-[var(--ink-soft)] transition-colors hover:border-[var(--accent-soft)] hover:text-[var(--ink)]"
              >
                Abrir no PDF
              </a>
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
        </div>
        <div className="paper-panel px-6 py-6">
          <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
            Índice interno
          </p>
          <h2 className="editorial-title mt-2 text-3xl text-[var(--ink)]">
            Navegue como capítulo
          </h2>
          <div className="mt-5 space-y-3">
            {navigationEntries.length > 0 ? (
              navigationEntries.slice(0, 12).map((entry) => (
                <a
                  key={entry.slug}
                  href={`#pagina-${entry.pageNumbers[0]}`}
                  className="chapter-jump-link"
                >
                  <span className="text-sm text-[var(--ink)]">{entry.title}</span>
                  <span className="badge">{formatPageRange(entry.pageNumbers)}</span>
                </a>
              ))
            ) : (
              pages.slice(0, 10).map((page) => (
                <a
                  key={page.pageNumber}
                  href={`#pagina-${page.pageNumber}`}
                  className="chapter-jump-link"
                >
                  <span className="text-sm text-[var(--ink)]">{page.title}</span>
                  <span className="badge">p. {page.pageNumber}</span>
                </a>
              ))
            )}
          </div>
          <div className="ink-rule mt-6 pt-6">
            <div className="flex flex-wrap gap-3">
              {previousSection ? (
                <Link href={`/secao/${previousSection.slug}`} className="badge">
                  {previousSection.title}
                </Link>
              ) : null}
              {nextSection ? (
                <Link href={`/secao/${nextSection.slug}`} className="badge">
                  {nextSection.title}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="layout-shell grid gap-8 pt-8 lg:grid-cols-[0.72fr_0.28fr]">
        <div id="capitulo" className="space-y-6">
          {pages.map((page) => {
            const entriesStartingOnPage = navigationEntries.filter(
              (entry) => entry.pageNumbers[0] === page.pageNumber,
            );

            return (
              <article
                id={`pagina-${page.pageNumber}`}
                key={page.pageNumber}
                className="chapter-page paper-panel px-5 py-6 sm:px-7 sm:py-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="badge">Página {page.pageNumber}</span>
                      {page.requiresReview ? (
                        <span className="badge">imagem-first</span>
                      ) : (
                        <span className="badge">texto verificado</span>
                      )}
                    </div>
                    <h2 className="mt-4 text-3xl text-[var(--ink)]">
                      {page.title}
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/pagina/${page.pageNumber}`} className="badge">
                      Ver página
                    </Link>
                    <a
                      href={`${siteMeta.sourcePdfPath}#page=${page.pageNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="badge"
                    >
                      PDF
                    </a>
                  </div>
                </div>

                {entriesStartingOnPage.length > 0 ? (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {entriesStartingOnPage.map((entry) => (
                      <Link
                        key={entry.slug}
                        href={`/item/${entry.slug}`}
                        className="badge"
                      >
                        {entry.title}
                      </Link>
                    ))}
                  </div>
                ) : null}

                <div className="ink-rule mt-6 pt-6">
                  {page.text && page.verified ? (
                    <PageTranscript
                      page={page}
                      entries={navigationEntries.filter((entry) =>
                        entry.pageNumbers.includes(page.pageNumber),
                      )}
                    />
                  ) : (
                    <div className="space-y-4">
                      <p className="text-sm leading-7 text-[var(--ink-soft)]">
                        Esta página permanece em modo imagem-first porque a
                        extração textual ainda requer validação manual contra a
                        fonte original.
                      </p>
                      <Image
                        src={page.imagePath}
                        alt={`Página ${page.pageNumber} do PDF`}
                        className="page-image w-full"
                        width={1192}
                        height={1684}
                      />
                    </div>
                  )}
                </div>

                {page.embeddedImages.length > 0 ? (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {page.embeddedImages
                      .filter((image) => Boolean(image.filePath))
                      .map((image) => (
                        <div
                          key={`${image.page}-${image.num}`}
                          className="detail-card overflow-hidden p-3"
                        >
                          {image.filePath ? (
                            <Image
                              src={image.filePath}
                              alt={`Imagem extraída da página ${page.pageNumber}`}
                              className="w-full rounded-xl border border-[var(--line)]"
                              width={image.width}
                              height={image.height}
                            />
                          ) : null}
                          <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                            Imagem original extraída da página {page.pageNumber}
                          </p>
                        </div>
                      ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>

        <aside className="chapter-rail space-y-4">
          <div className="paper-panel px-5 py-5">
            <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
              Sumário do capítulo
            </p>
            <div className="mt-4 space-y-2 max-h-[26rem] overflow-y-auto pr-2">
              {navigationEntries.length > 0
                ? navigationEntries.map((entry) => (
                    <a
                      key={entry.slug}
                      href={`#pagina-${entry.pageNumbers[0]}`}
                      className="chapter-jump-link"
                    >
                      <span className="text-sm leading-6 text-[var(--ink)]">
                        {entry.title}
                      </span>
                      <span className="badge">
                        {formatPageRange(entry.pageNumbers)}
                      </span>
                    </a>
                  ))
                : pages.map((page) => (
                    <a
                      key={page.pageNumber}
                      href={`#pagina-${page.pageNumber}`}
                      className="chapter-jump-link"
                    >
                      <span className="text-sm leading-6 text-[var(--ink)]">
                        {page.title}
                      </span>
                      <span className="badge">p. {page.pageNumber}</span>
                    </a>
                  ))}
            </div>
          </div>

          <div className="paper-panel px-5 py-5">
            <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
              Navegação
            </p>
            <div className="mt-4 space-y-3">
              {previousSection ? (
                <Link
                  href={`/secao/${previousSection.slug}`}
                  className="chapter-jump-link"
                >
                  <span className="text-sm text-[var(--ink)]">
                    Capítulo anterior
                  </span>
                  <span className="badge">Seção {previousSection.order}</span>
                </Link>
              ) : null}
              {nextSection ? (
                <Link
                  href={`/secao/${nextSection.slug}`}
                  className="chapter-jump-link"
                >
                  <span className="text-sm text-[var(--ink)]">
                    Próximo capítulo
                  </span>
                  <span className="badge">Seção {nextSection.order}</span>
                </Link>
              ) : null}
              <Link href="/fonte" className="chapter-jump-link">
                <span className="text-sm text-[var(--ink)]">Documento original</span>
                <span className="badge">PDF</span>
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
