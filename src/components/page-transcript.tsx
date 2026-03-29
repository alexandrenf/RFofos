import Link from "next/link";
import { buildPageTranscript } from "@/lib/chapter";
import type { Entry, PageRecord } from "@/lib/types";

type PageTranscriptProps = {
  page: PageRecord;
  entries: Entry[];
};

export function PageTranscript({ page, entries }: PageTranscriptProps) {
  const blocks = buildPageTranscript(page, entries);

  if (blocks.length === 0) {
    return (
      <div className="prose-block text-[15px] leading-8 text-[var(--ink)]">
        {page.text}
      </div>
    );
  }

  return (
    <div className="chapter-flow">
      {blocks.map((block, index) => {
        if (block.kind === "title") {
          return (
            <div key={`${page.pageNumber}-title-${index}`} className="space-y-2">
              {block.linkedEntrySlug ? (
                <div
                  id={`entrada-${block.linkedEntrySlug}`}
                  className="scroll-mt-28"
                />
              ) : null}
              <h3 className="chapter-entry-title">{block.text}</h3>
            </div>
          );
        }

        if (block.kind === "subheading") {
          return (
            <h4
              key={`${page.pageNumber}-subheading-${index}`}
              className="chapter-subheading"
            >
              {block.text}
            </h4>
          );
        }

        if (block.kind === "field") {
          return (
            <section
              key={`${page.pageNumber}-field-${index}`}
              className="chapter-field"
            >
              <p className="chapter-field-label">{block.label}</p>
              <div className="chapter-field-value prose-block">{block.value}</div>
            </section>
          );
        }

        if (block.kind === "list") {
          return (
            <ul
              key={`${page.pageNumber}-list-${index}`}
              className="chapter-list"
            >
              {block.items.map((item, itemIndex) => (
                <li key={`${page.pageNumber}-list-item-${itemIndex}`}>
                  {item}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p
            key={`${page.pageNumber}-paragraph-${index}`}
            className="chapter-paragraph prose-block"
          >
            {block.text}
          </p>
        );
      })}
      <Link
        href={`/pagina/${page.pageNumber}`}
        className="chapter-inline-link"
      >
        Abrir a página {page.pageNumber} com a imagem original
      </Link>
    </div>
  );
}
