import type { Section } from "@/lib/types";

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeForSearch(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function summarizeText(value: string, maxLength = 180) {
  const compact = value.replace(/\s+/g, " ").trim();
  if (compact.length <= maxLength) {
    return compact;
  }

  return `${compact.slice(0, maxLength - 1).trimEnd()}…`;
}

export function sectionLabel(section: Section | undefined) {
  return section ? `Seção ${section.order}` : "Documento";
}

export function uniqueNumbers(values: number[]) {
  return [...new Set(values)].sort((a, b) => a - b);
}

export function formatPageRange(pageNumbers: number[]) {
  const unique = uniqueNumbers(pageNumbers);

  if (unique.length === 0) {
    return "Sem página associada";
  }

  if (unique.length === 1) {
    return `p. ${unique[0]}`;
  }

  return `p. ${unique[0]}–${unique[unique.length - 1]}`;
}
