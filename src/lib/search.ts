import type { SearchDoc } from "@/lib/types";
import { normalizeForSearch } from "@/lib/utils";

function scoreDocument(doc: SearchDoc, normalizedQuery: string) {
  if (!normalizedQuery) {
    return 0;
  }

  const title = normalizeForSearch(doc.title);
  const body = normalizeForSearch(doc.body);
  const section = normalizeForSearch(doc.section ?? "");

  let score = 0;

  if (title === normalizedQuery) {
    score += 150;
  }

  if (title.startsWith(normalizedQuery)) {
    score += 85;
  }

  if (title.includes(normalizedQuery)) {
    score += 60;
  }

  if (section.includes(normalizedQuery)) {
    score += 18;
  }

  if (body.includes(normalizedQuery)) {
    score += 25;
  }

  if (doc.kind === "item") {
    score += 120;
  }

  if (doc.kind === "section") {
    score += 45;
  }

  return score;
}

export function searchSearchDocs(
  docs: SearchDoc[],
  query: string,
  sectionSlug?: string,
) {
  const normalizedQuery = normalizeForSearch(query);
  const filtered = docs.filter(
    (doc) => doc.verified && (!sectionSlug || doc.section === sectionSlug),
  );

  if (!normalizedQuery) {
    return filtered.slice(0, 12);
  }

  return filtered
    .map((doc) => ({ doc, score: scoreDocument(doc, normalizedQuery) }))
    .filter(({ score }) => score > 0)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return left.doc.title.localeCompare(right.doc.title, "pt-BR");
    })
    .map(({ doc }) => doc);
}
