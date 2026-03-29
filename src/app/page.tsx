import Image from "next/image";
import Link from "next/link";
import { PersonalLibrary } from "@/components/personal-library";
import { SearchExplorer } from "@/components/search-explorer";
import { SiteHeader } from "@/components/site-header";
import { getEntries, getPages, getSections, getSiteMeta } from "@/lib/data";

const featuredSectionTitles = new Set([
  "Antibióticos",
  "Hidratação e Distúrbios Hidroeletrolíticos",
  "Hipoglicemia e cálculo de VIG",
  "Asma / BVA / Intercorrências respiratórias",
  "Valores de referência em Pediatria",
  "Protocolo Sepse",
]);

export default function HomePage() {
  const sections = getSections();
  const entries = getEntries();
  const pages = getPages();
  const meta = getSiteMeta();

  const featuredSections = sections.filter((section) =>
    featuredSectionTitles.has(section.title),
  );

  const stats = [
    `${meta.pageCount} páginas`,
    `${sections.length} seções`,
    `${entries.length} entradas estruturadas`,
    `${pages.filter((page) => page.requiresReview).length} páginas imagem-first`,
  ];

  return (
    <main className="pb-16">
      <SiteHeader />
      <section className="layout-shell grid gap-8 pb-10 pt-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="paper-panel relative overflow-hidden px-6 py-8 sm:px-8 sm:py-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(143,79,66,0.15),_transparent_36%),linear-gradient(135deg,_rgba(236,227,208,0.25),_transparent_60%)]" />
          <div className="relative space-y-6">
            <p className="mono text-xs uppercase tracking-[0.3em] text-[var(--ink-soft)]">
              Manual público convertido sem reescrita clínica
            </p>
            <div className="space-y-4">
              <h1 className="editorial-title text-6xl text-[var(--ink)] sm:text-7xl">
                RFOFOS
                <span className="block text-[var(--accent)]">2026</span>
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-[var(--ink-soft)] sm:text-xl">
                Consulta pediátrica navegável, pesquisável e responsiva, sempre
                com a página-fonte do PDF à vista para conferência rápida à
                beira-leito.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {stats.map((stat) => (
                <span key={stat} className="badge">
                  {stat}
                </span>
              ))}
            </div>
            <div className="fidelity-note rounded-2xl px-4 py-4 text-sm leading-7 text-[var(--ink-soft)]">
              O conteúdo médico exibido abaixo é derivado diretamente do PDF
              público. O site não reescreve posologias, não calcula doses e
              sempre expõe a página original para validação.
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <Link
                href="/fonte"
                className="rounded-full bg-[var(--ink)] px-5 py-3 text-[var(--paper)] transition-transform duration-300 hover:-translate-y-0.5"
              >
                Abrir PDF-fonte
              </Link>
              <a
                href="#busca"
                className="rounded-full border border-[var(--line)] px-5 py-3 text-[var(--ink-soft)] transition-colors hover:border-[var(--accent-soft)] hover:text-[var(--ink)]"
              >
                Ir para a busca
              </a>
            </div>
          </div>
        </div>
        <div className="paper-panel flex items-center justify-center overflow-hidden p-4 sm:p-6">
          <div className="relative w-full max-w-sm">
            <div className="absolute -left-6 top-8 h-28 w-28 rounded-full bg-[rgba(190,142,117,0.24)] blur-3xl" />
            <Image
              src="/page-images/page-001.png"
              alt="Capa do manual RFOFOS 2026"
              className="page-image relative w-full object-cover"
              width={1192}
              height={1684}
              priority
            />
          </div>
        </div>
      </section>

      <section id="busca" className="layout-shell sticky-search pb-10">
        <SearchExplorer sections={sections} />
      </section>

      <section className="layout-shell grid gap-8 pb-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
                Acesso rápido
              </p>
              <h2 className="editorial-title mt-2 text-4xl text-[var(--ink)]">
                Capítulos mais consultados
              </h2>
            </div>
            <Link href="/fonte" className="text-sm text-[var(--ink-soft)]">
              Fonte integral
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {featuredSections.map((section) => (
              <Link
                key={section.slug}
                href={`/secao/${section.slug}`}
                className="paper-panel group px-5 py-5 transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="mono text-xs text-[var(--accent)]">
                    {String(section.order).padStart(2, "0")}
                  </span>
                  <span className="badge">
                    p. {section.startPage}–{section.endPage}
                  </span>
                </div>
                <h3 className="mt-4 text-2xl text-[var(--ink)] group-hover:text-[var(--accent)]">
                  {section.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                  Abrir seção, itens estruturados e páginas-fonte relacionadas.
                </p>
              </Link>
            ))}
          </div>
        </div>
        <PersonalLibrary />
      </section>

      <section className="layout-shell pb-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
              Índice
            </p>
            <h2 className="editorial-title mt-2 text-4xl text-[var(--ink)]">
              As 35 seções do documento
            </h2>
          </div>
          <span className="text-sm text-[var(--ink-soft)]">
            Atualizado em {meta.updatedLabel}
          </span>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {sections.map((section) => (
            <Link
              key={section.slug}
              href={`/secao/${section.slug}`}
              className="detail-card flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-300 hover:border-[rgba(143,79,66,0.34)] hover:bg-white"
            >
              <div>
                <p className="mono text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                  Seção {section.order}
                </p>
                <h3 className="mt-1 text-xl text-[var(--ink)]">
                  {section.title}
                </h3>
              </div>
              <span className="badge">p. {section.startPage}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
