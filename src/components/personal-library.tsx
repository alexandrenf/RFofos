"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  getEmptySavedLinks,
  getBookmarks,
  getRecent,
  subscribeToPersonalizationStore,
  type SavedLink,
} from "@/lib/personalization";

export function PersonalLibrary() {
  const bookmarks = useSyncExternalStore<SavedLink[]>(
    subscribeToPersonalizationStore,
    getBookmarks,
    getEmptySavedLinks,
  );
  const recent = useSyncExternalStore<SavedLink[]>(
    subscribeToPersonalizationStore,
    getRecent,
    getEmptySavedLinks,
  );

  return (
    <aside className="paper-panel px-6 py-6">
      <p className="mono text-xs uppercase tracking-[0.28em] text-[var(--accent)]">
        Biblioteca local
      </p>
      <h2 className="editorial-title mt-2 text-3xl text-[var(--ink)]">
        Favoritos e últimos acessos
      </h2>
      <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
        Guardado apenas no navegador deste aparelho. Útil para rounds, plantão
        e consultas repetidas.
      </p>

      <div className="mt-6 space-y-6">
        <section>
          <h3 className="mono text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">
            Favoritos
          </h3>
          <div className="mt-3 space-y-3">
            {bookmarks.length === 0 ? (
              <p className="text-sm leading-7 text-[var(--ink-soft)]">
                Abra uma seção, item ou página e use “Guardar atalho”.
              </p>
            ) : (
              bookmarks.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="detail-card flex items-center justify-between gap-3 px-4 py-3 hover:bg-white"
                >
                  <div>
                    <p className="mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
                      {item.kind}
                    </p>
                    <p className="text-sm text-[var(--ink)]">{item.title}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="ink-rule pt-5">
          <h3 className="mono text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">
            Recentes
          </h3>
          <div className="mt-3 space-y-3">
            {recent.length === 0 ? (
              <p className="text-sm leading-7 text-[var(--ink-soft)]">
                O histórico aparece conforme você navega pelo manual.
              </p>
            ) : (
              recent.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="detail-card flex items-center justify-between gap-3 px-4 py-3 hover:bg-white"
                >
                  <div>
                    <p className="mono text-[11px] uppercase tracking-[0.2em] text-[var(--ink-soft)]">
                      {item.kind}
                    </p>
                    <p className="text-sm text-[var(--ink)]">{item.title}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </aside>
  );
}
