import { expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { searchSearchDocs } from "../src/lib/search";
import type { SearchDoc } from "../src/lib/types";

const searchIndex = JSON.parse(
  fs.readFileSync(
    path.join(process.cwd(), "data", "generated", "search-index.json"),
    "utf8",
  ),
) as SearchDoc[];

test("exact title query ranks the matching item first", () => {
  const results = searchSearchDocs(searchIndex, "amicacina");
  expect(results[0]?.href).toBe("/item/amicacina");
});

test("accent-insensitive queries still match", () => {
  const results = searchSearchDocs(
    searchIndex,
    "disturbios hidroeletroliticos",
  );

  expect(
    results.some((result) =>
      result.title.includes("Hidratação e Distúrbios Hidroeletrolíticos"),
    ),
  ).toBe(true);
});

test("unverified image-first pages never enter the search index", () => {
  expect(searchIndex.every((document) => document.verified)).toBe(true);
  expect(searchIndex.some((document) => document.href === "/pagina/84")).toBe(
    false,
  );
});
