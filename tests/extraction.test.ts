import { expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import type { Entry, PageRecord, Section } from "../src/lib/types";

const generatedDirectory = path.join(process.cwd(), "data", "generated");

function readJson<T>(fileName: string) {
  return JSON.parse(
    fs.readFileSync(path.join(generatedDirectory, fileName), "utf8"),
  ) as T;
}

test("recovers all 35 TOC sections in order", () => {
  const sections = readJson<Section[]>("sections.json");

  expect(sections).toHaveLength(35);
  expect(sections[0]?.title).toBe("Antibióticos");
  expect(sections[34]?.title).toBe("Protocolo Sepse");
});

test("keeps citation pages on structured entries", () => {
  const entries = readJson<Entry[]>("entries.json");
  const amicacina = entries.find((entry) => entry.title === "AMICACINA");

  expect(amicacina).toBeDefined();
  expect(amicacina?.pageNumbers.length).toBeGreaterThan(0);
  expect(amicacina?.structuredFields.every((field) => field.pageNumbers.length > 0)).toBe(
    true,
  );
});

test("marks image-first pages as review-required", () => {
  const pages = readJson<PageRecord[]>("page-manifest.json");
  const imageHeavyPages = [1, 84, 85, 88];

  for (const pageNumber of imageHeavyPages) {
    const page = pages.find((current) => current.pageNumber === pageNumber);
    expect(page?.requiresReview).toBe(true);
  }

  expect(pages.filter((page) => page.requiresReview).length).toBeGreaterThanOrEqual(8);
});
