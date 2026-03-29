import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import type { Entry, PageRecord, SearchDoc, Section, SiteMeta } from "@/lib/types";

const dataDirectory = path.join(process.cwd(), "data", "generated");

function readJsonFile<T>(fileName: string): T {
  const fullPath = path.join(dataDirectory, fileName);
  return JSON.parse(fs.readFileSync(fullPath, "utf8")) as T;
}

const getDataset = cache(() => ({
  entries: readJsonFile<Entry[]>("entries.json"),
  pages: readJsonFile<PageRecord[]>("page-manifest.json"),
  searchDocs: readJsonFile<SearchDoc[]>("search-index.json"),
  sections: readJsonFile<Section[]>("sections.json"),
  siteMeta: readJsonFile<SiteMeta>("site-meta.json"),
}));

export function getSections() {
  return getDataset().sections;
}

export function getEntries() {
  return getDataset().entries;
}

export function getPages() {
  return getDataset().pages;
}

export function getSearchDocs() {
  return getDataset().searchDocs;
}

export function getSiteMeta() {
  return getDataset().siteMeta;
}

export function getSectionBySlug(slug: string) {
  return getSections().find((section) => section.slug === slug);
}

export function getEntryBySlug(slug: string) {
  return getEntries().find((entry) => entry.slug === slug);
}

export function getPageByNumber(pageNumber: number) {
  return getPages().find((page) => page.pageNumber === pageNumber);
}
