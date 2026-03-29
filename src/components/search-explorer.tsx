"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";
import { searchSearchDocs } from "@/lib/search";
import type { SearchDoc, Section } from "@/lib/types";
import { formatPageRange, summarizeText } from "@/lib/utils";

type SearchExplorerProps = {
  sections: Section[];
  initialSectionSlug?: string;
};

export function SearchExplorer({
  sections,
  initialSectionSlug,
}: SearchExplorerProps) {
  const [query, setQuery] = useState("");
  const [activeSection, setActiveSection] = useState(initialSectionSlug ?? "");
  const [docs, setDocs] = useState<SearchDoc[]>([]);
  const [loaded, setLoaded] = useState(false);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    fetch("/data/search-index.json")
      .then((response) => response.json())
      .then((payload: SearchDoc[]) => {
        setDocs(payload);
        setLoaded(true);
      })
      .catch(() => {
        setDocs([]);
        setLoaded(true);
      });
  }, []);

  const results = searchSearchDocs(
    docs,
    deferredQuery,
    activeSection || undefined,
  ).slice(0, 16);

  return (
    <div className="paper-panel px-5 py-5 sm:px-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
            Busca citável
          </p>
          <h2 className="editorial-title mt-2 text-4xl text-[var(--ink)]">
            Procure por fármaco, tema ou seção
          </h2>
        </div>
        <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
          Busca acento-insensível, limitada a conteúdo verificado e sempre com
          indicação da página-fonte.
        </p>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_220px]">
        <label className="detail-card flex items-center gap-3 px-4 py-3">
          <span className="mono text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">
            Busca
          </span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: amicacina, hipoglicemia, sepse"
            className="w-full bg-transparent text-base outline-none placeholder:text-[var(--ink-soft)]"
          />
        </label>
        <label className="detail-card flex items-center gap-3 px-4 py-3">
          <span className="mono text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">
            Filtro
          </span>
          <select
            value={activeSection}
            onChange={(event) => setActiveSection(event.target.value)}
            className="w-full bg-transparent text-sm outline-none"
          >
            <option value="">Todas as seções</option>
            {sections.map((section) => (
              <option key={section.slug} value={section.slug}>
                {section.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 rounded-[1.3rem] border border-[var(--line)] bg-white/50">
        {!loaded ? (
          <div className="px-5 py-6 text-sm text-[var(--ink-soft)]">
            Carregando índice de busca…
          </div>
        ) : results.length === 0 ? (
          <div className="px-5 py-6 text-sm leading-7 text-[var(--ink-soft)]">
            {query
              ? "Nenhum resultado verificado encontrado para essa busca."
              : "Digite um termo para pesquisar no índice validado do manual."}
          </div>
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {results.map((result) => (
              <li key={result.id}>
                <Link
                  href={result.href}
                  className="block px-5 py-4 transition-colors hover:bg-white"
                >
                  <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
                    <span>{result.kind}</span>
                    <span>•</span>
                    <span>{formatPageRange(result.pageNumbers)}</span>
                  </div>
                  <h3 className="mt-2 text-xl text-[var(--ink)]">
                    {result.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                    {summarizeText(result.body)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
