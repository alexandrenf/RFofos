export type SavedLink = {
  id: string;
  href: string;
  title: string;
  kind: "section" | "item" | "page";
};

const bookmarksKey = "rfofos.bookmarks";
const recentKey = "rfofos.recent";
const personalizationEvent = "rfofos:personalization";
const emptySavedLinks: SavedLink[] = [];

let bookmarksSnapshot = emptySavedLinks;
let recentSnapshot = emptySavedLinks;
let bookmarksSerialized = "[]";
let recentSerialized = "[]";

function parseItems(serialized: string) {
  try {
    return JSON.parse(serialized) as SavedLink[];
  } catch {
    return emptySavedLinks;
  }
}

function getSnapshot(storageKey: string) {
  if (typeof window === "undefined") {
    return emptySavedLinks;
  }

  const raw = window.localStorage.getItem(storageKey) ?? "[]";

  if (storageKey === bookmarksKey) {
    if (raw !== bookmarksSerialized) {
      bookmarksSerialized = raw;
      bookmarksSnapshot = parseItems(raw);
    }

    return bookmarksSnapshot;
  }

  if (raw !== recentSerialized) {
    recentSerialized = raw;
    recentSnapshot = parseItems(raw);
  }

  return recentSnapshot;
}

function writeItems(storageKey: string, items: SavedLink[]) {
  const serialized = JSON.stringify(items);
  window.localStorage.setItem(storageKey, serialized);

  if (storageKey === bookmarksKey) {
    bookmarksSerialized = serialized;
    bookmarksSnapshot = items;
    return;
  }

  recentSerialized = serialized;
  recentSnapshot = items;
}

function emitChange() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event(personalizationEvent));
}

export function getBookmarks() {
  return getSnapshot(bookmarksKey);
}

export function isBookmarked(id: string) {
  return getBookmarks().some((item) => item.id === id);
}

export function toggleBookmark(item: SavedLink) {
  const items = getBookmarks();
  const exists = items.some((saved) => saved.id === item.id);
  const nextItems = exists
    ? items.filter((saved) => saved.id !== item.id)
    : [item, ...items].slice(0, 24);

  writeItems(bookmarksKey, nextItems);
  emitChange();
  return !exists;
}

export function getRecent() {
  return getSnapshot(recentKey);
}

export function getEmptySavedLinks() {
  return emptySavedLinks;
}

export function pushRecent(item: SavedLink) {
  if (typeof window === "undefined") {
    return;
  }

  const existing = getRecent().filter((saved) => saved.id !== item.id);
  writeItems(recentKey, [item, ...existing].slice(0, 12));
  emitChange();
}

export function subscribeToPersonalizationStore(callback: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(personalizationEvent, handler);

  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(personalizationEvent, handler);
  };
}
