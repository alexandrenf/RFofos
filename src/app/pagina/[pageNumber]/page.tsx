import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookmarkToggle } from "@/components/bookmark-toggle";
import { RecentTracker } from "@/components/recent-tracker";
import { SiteHeader } from "@/components/site-header";
import { getPageByNumber, getPages, getSectionBySlug, getSiteMeta } from "@/lib/data";
import { summarizeText } from "@/lib/utils";

type PageViewerProps = {
  params: Promise<{ pageNumber: string }>;
};

export async function generateStaticParams() {
  return getPages().map((page) => ({
    pageNumber: String(page.pageNumber),
  }));
}

export async function generateMetadata({
  params,
}: PageViewerProps): Promise<Metadata> {
  const { pageNumber } = await params;
  const page = getPageByNumber(Number(pageNumber));

  if (!page) {
    return {};
  }

  return {
    title: `Página ${page.pageNumber}`,
    description: summarizeText(page.previewText || page.text || page.title),
  };
}

export default async function PageViewer({ params }: PageViewerProps) {
  const { pageNumber } = await params;
  const numericPage = Number(pageNumber);
  const page = getPageByNumber(numericPage);
  const meta = getSiteMeta();

  if (!page) {
    notFound();
  }

  const section = page.sectionSlug ? getSectionBySlug(page.sectionSlug) : null;

  return (
    <main className="pb-16">
      <RecentTracker
        item={{
          href: `/pagina/${page.pageNumber}`,
          id: `page:${page.pageNumber}`,
          kind: "page",
          title: `Página ${page.pageNumber}`,
        }}
      />
      <SiteHeader />
      <section className="layout-shell grid gap-8 pt-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="paper-panel px-6 py-7 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="badge">Página {page.pageNumber}</span>
            {section ? <Link href={`/secao/${section.slug}`} className="badge">{section.title}</Link> : null}
            {page.requiresReview ? (
              <span className="badge">imagem-first</span>
            ) : (
              <span className="badge">texto verificado</span>
            )}
          </div>
          <h1 className="editorial-title mt-5 text-5xl text-[var(--ink)]">
            {page.title}
          </h1>
          <p className="mt-5 lede">
            Vista de página para conferência visual direta do PDF. O texto abaixo
            só aparece quando há extração confiável.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <BookmarkToggle
              item={{
                href: `/pagina/${page.pageNumber}`,
                id: `page:${page.pageNumber}`,
                kind: "page",
                title: `Página ${page.pageNumber}`,
              }}
            />
            <a
              href={`${meta.sourcePdfPath}#page=${page.pageNumber}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--ink-soft)]"
            >
              Abrir no PDF
            </a>
          </div>
        </div>

        <div className="paper-panel overflow-hidden p-4">
          <Image
            src={page.imagePath}
            alt={`Renderização da página ${page.pageNumber} do PDF`}
            className="page-image w-full"
            width={1192}
            height={1684}
          />
        </div>
      </section>

      <section className="layout-shell grid gap-8 pt-8 lg:grid-cols-[1fr_0.8fr]">
        <div className="paper-panel px-6 py-6">
          <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
            Texto extraído
          </p>
          {page.text ? (
            <div className="prose-block mt-4 text-[15px] leading-8 text-[var(--ink)]">
              {page.text}
            </div>
          ) : (
            <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">
              Esta página depende de imagem original. Se precisar localizar este
              conteúdo pela busca, é necessária validação manual antes de indexar.
            </p>
          )}
        </div>

        <aside className="space-y-4">
          {page.embeddedImages.length > 0 ? (
            <div className="paper-panel px-5 py-5">
              <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
                Imagens embutidas
              </p>
              <div className="mt-4 space-y-4">
                {page.embeddedImages.map((image) => (
                  <div key={`${image.page}-${image.num}`} className="detail-card p-3">
                    {image.filePath ? (
                      <Image
                        src={image.filePath}
                        alt={`Imagem embutida da página ${page.pageNumber}`}
                        className="w-full rounded-xl border border-[var(--line)]"
                        width={image.width}
                        height={image.height}
                      />
                    ) : null}
                    <p className="mt-3 text-xs leading-6 text-[var(--ink-soft)]">
                      {image.width}×{image.height} · {image.encoding}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </section>
    </main>
  );
}
