"use client";

import { useSyncExternalStore } from "react";
import type { SavedLink } from "@/lib/personalization";
import {
  getEmptySavedLinks,
  getBookmarks,
  subscribeToPersonalizationStore,
  toggleBookmark,
} from "@/lib/personalization";

type BookmarkToggleProps = {
  item: SavedLink;
};

export function BookmarkToggle({ item }: BookmarkToggleProps) {
  const bookmarks = useSyncExternalStore(
    subscribeToPersonalizationStore,
    getBookmarks,
    getEmptySavedLinks,
  );
  const saved = bookmarks.some((bookmark) => bookmark.id === item.id);

  return (
    <button
      type="button"
      onClick={() => toggleBookmark(item)}
      className="rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--ink-soft)] transition-colors hover:border-[var(--accent-soft)] hover:text-[var(--ink)]"
    >
      {saved ? "Remover dos atalhos" : "Guardar atalho"}
    </button>
  );
}
