import type { Entry, PageRecord } from "@/lib/types";
import { normalizeForSearch } from "@/lib/utils";

export type TranscriptBlock =
  | {
      kind: "title";
      text: string;
      linkedEntrySlug?: string;
    }
  | {
      kind: "subheading";
      text: string;
    }
  | {
      kind: "field";
      label: string;
      value: string;
    }
  | {
      kind: "list";
      items: string[];
    }
  | {
      kind: "paragraph";
      text: string;
    };

const listMarkerPattern = /^(?:[-•▪−]|\d+\.)\s*/;

function isUppercaseHeavy(line: string) {
  const letters = [...line].filter((character) => /\p{L}/u.test(character));

  if (letters.length < 3) {
    return false;
  }

  const uppercaseLetters = letters.filter(
    (character) => character === character.toLocaleUpperCase("pt-BR"),
  );

  return uppercaseLetters.length / letters.length >= 0.7;
}

function parseFieldLine(line: string) {
  const match = line.match(/^#\s+([^:]+):(.*)$/);

  if (!match) {
    return null;
  }

  return {
    label: match[1]?.trim() ?? "",
    value: match[2]?.trim() ?? "",
  };
}

function isShortColonHeading(line: string) {
  return (
    line.endsWith(":") &&
    !line.startsWith("#") &&
    !listMarkerPattern.test(line) &&
    line.split(/\s+/).length <= 8 &&
    line.length <= 72
  );
}

function isStandaloneHeading(line: string, entryLookup: Map<string, string>) {
  if (!line || line.startsWith("#") || listMarkerPattern.test(line)) {
    return false;
  }

  if (entryLookup.has(normalizeForSearch(line))) {
    return true;
  }

  return line.length <= 90 && isUppercaseHeavy(line);
}

export function buildPageTranscript(page: PageRecord, entries: Entry[]) {
  const entryLookup = new Map(
    entries.map((entry) => [normalizeForSearch(entry.title), entry.slug]),
  );
  const lines = page.text
    .split("\n")
    .map((line) => line.replace(/\s+$/g, ""))
    .filter((line, index, allLines) => !(index > 0 && !line && !allLines[index - 1]));
  const blocks: TranscriptBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const currentLine = lines[index]?.trim() ?? "";

    if (!currentLine) {
      index += 1;
      continue;
    }

    const field = parseFieldLine(currentLine);

    if (field) {
      const valueLines = field.value ? [field.value] : [];
      let nextIndex = index + 1;

      while (nextIndex < lines.length) {
        const candidateLine = lines[nextIndex]?.trim() ?? "";

        if (!candidateLine) {
          if (valueLines.length === 0) {
            nextIndex += 1;
            continue;
          }

          break;
        }

        if (
          parseFieldLine(candidateLine) ||
          isStandaloneHeading(candidateLine, entryLookup) ||
          isShortColonHeading(candidateLine)
        ) {
          break;
        }

        valueLines.push(candidateLine);
        nextIndex += 1;
      }

      blocks.push({
        kind: "field",
        label: field.label,
        value: valueLines.join("\n").trim(),
      });
      index = nextIndex;
      continue;
    }

    if (isStandaloneHeading(currentLine, entryLookup)) {
      blocks.push({
        kind: "title",
        text: currentLine,
        linkedEntrySlug: entryLookup.get(normalizeForSearch(currentLine)),
      });
      index += 1;
      continue;
    }

    if (isShortColonHeading(currentLine)) {
      blocks.push({
        kind: "subheading",
        text: currentLine,
      });
      index += 1;
      continue;
    }

    if (listMarkerPattern.test(currentLine) || currentLine.startsWith(">> ")) {
      const items: string[] = [];
      let nextIndex = index;

      while (nextIndex < lines.length) {
        const candidateLine = lines[nextIndex]?.trim() ?? "";

        if (
          !candidateLine ||
          (!listMarkerPattern.test(candidateLine) && !candidateLine.startsWith(">> "))
        ) {
          break;
        }

        items.push(candidateLine);
        nextIndex += 1;
      }

      blocks.push({
        kind: "list",
        items,
      });
      index = nextIndex;
      continue;
    }

    const paragraphLines = [currentLine];
    let nextIndex = index + 1;

    while (nextIndex < lines.length) {
      const candidateLine = lines[nextIndex]?.trim() ?? "";

      if (
        !candidateLine ||
        parseFieldLine(candidateLine) ||
        isStandaloneHeading(candidateLine, entryLookup) ||
        isShortColonHeading(candidateLine) ||
        listMarkerPattern.test(candidateLine) ||
        candidateLine.startsWith(">> ")
      ) {
        break;
      }

      paragraphLines.push(candidateLine);
      nextIndex += 1;
    }

    blocks.push({
      kind: "paragraph",
      text: paragraphLines.join("\n").trim(),
    });
    index = nextIndex;
  }

  return blocks;
}
