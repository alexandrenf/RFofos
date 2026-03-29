import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { slugify, summarizeText, uniqueNumbers } from "../src/lib/utils";

type Section = {
  slug: string;
  title: string;
  order: number;
  startPage: number;
  endPage: number;
};

type RawLine = {
  pageNumber: number;
  text: string;
};

type RawEntry = {
  title: string;
  sectionSlug: string;
  lines: RawLine[];
  pageNumbers: number[];
};

const rootDirectory = process.cwd();
const pdfFileName = "RFOFOS 2026 - PUBLICO.pdf";
const pdfPath = path.join(rootDirectory, pdfFileName);
const generatedDataDirectory = path.join(rootDirectory, "data", "generated");
const publicDataDirectory = path.join(rootDirectory, "public", "data");
const publicPageImagesDirectory = path.join(rootDirectory, "public", "page-images");
const publicEmbeddedImagesDirectory = path.join(
  rootDirectory,
  "public",
  "extracted-images",
);
const publicSourceDirectory = path.join(rootDirectory, "public", "source");
const publicSourcePdfPath = "/source/rfofos-2026-publico.pdf";

const footerPrefix = "HOSPITAL INFANTIL ALBERT SABIN";

const manualSectionStarts = new Map<string, number>([
  ["Antibióticos", 5],
  ["Antivirais", 21],
  ["Antiparasitários", 23],
  ["Analgésicos e Antitérmicos", 25],
  ["Drogas de ação no TGI", 27],
  ["Anti-histamínicos, corticoides e adrenalina", 33],
  ["Puericultura", 38],
  ["Pulsoterapia e IVIG", 41],
  ["Desmame de Fentanil e Midazolam", 42],
  ["Hidratação e Distúrbios Hidroeletrolíticos", 44],
  ["Hipoglicemia e cálculo de VIG", 53],
  ["Asma / BVA / Intercorrências respiratórias", 54],
  ["Sialorreia", 59],
  ["Intubação em Sequência Rápida", 59],
  ["Crise convulsiva / Anticonvulsivantes EV", 64],
  ["Anticonvulsivantes VO", 66],
  ["Distonia", 69],
  ["Manejo da lise tumoral", 70],
  ["Rotina para lavado bronco-alveolar", 71],
  ["Cálculos em pediatria", 71],
  ["Prescrição de Hemoderivados", 72],
  ["Distúrbios hematológicos", 76],
  ["Reposição de Albumina", 78],
  ["Reposição de Vitaminas", 79],
  ["Valores de referência em Pediatria", 82],
  ["Anti-hipertensivos", 92],
  ["Jejum Pré-operatório", 95],
  ["Preparo de colonoscopia", 95],
  ["Apendicite", 95],
  ["Gastrostomia Endoscópica", 97],
  ["Gastrostomia com Nissen", 97],
  ["Fórmulas especiais", 98],
  ["Nutrição Parenteral", 99],
  ["Cetoacidose Diabética", 101],
  ["Protocolo Sepse", 105],
]);

function numericFileSort(left: string, right: string) {
  const leftNumber = Number(left.match(/(\d+)(?!.*\d)/)?.[1] ?? "0");
  const rightNumber = Number(right.match(/(\d+)(?!.*\d)/)?.[1] ?? "0");
  return leftNumber - rightNumber;
}

function runCommand(command: string, args: string[]) {
  return execFileSync(command, args, {
    cwd: rootDirectory,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function cleanText(text: string) {
  return text.replace(/\u200b/g, "").replace(/\r/g, "");
}

function normalizeLine(line: string) {
  return cleanText(line).replace(/\s+/g, " ").trim();
}

function isFooterLine(line: string) {
  return line.startsWith(footerPrefix);
}

function isMostlyUppercase(line: string) {
  const letters = line.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (letters.length < 3) {
    return false;
  }

  const uppercaseLetters = letters
    .split("")
    .filter((letter) => letter === letter.toUpperCase()).length;

  return uppercaseLetters / letters.length > 0.7;
}

function isEntryHeading(line: string, nextLines: string[], sectionTitles: Set<string>) {
  if (!line) {
    return false;
  }

  if (sectionTitles.has(line) || line === "SUMÁRIO") {
    return false;
  }

  if (
    line.startsWith("#") ||
    line.startsWith("Obs.:") ||
    line.startsWith("ClCr") ||
    line.startsWith("Hemodiálise") ||
    line.startsWith("Hemododiálise") ||
    line.startsWith("se ") ||
    line.startsWith("-") ||
    line.startsWith("−") ||
    line.startsWith("●") ||
    /^\d/.test(line) ||
    line.includes(":") ||
    line.includes("→") ||
    (line.endsWith(")") && !line.includes("(")) ||
    (line.endsWith(".") && line.length < 8) ||
    line.length > 88
  ) {
    return false;
  }

  const hasFieldImmediatelyAfter = nextLines.some((candidate) =>
    candidate.startsWith("#"),
  );

  if (!hasFieldImmediatelyAfter) {
    return false;
  }

  if (isMostlyUppercase(line)) {
    return /^[A-ZÀ-Ý]/.test(line);
  }

  return /^[A-ZÀ-Ý]/.test(line);
}

function pickPageTitle(pageNumber: number, pageLines: string[], sections: Section[]) {
  const primarySection =
    getExplicitSection(pageLines, sections) ??
    getPrimarySection(pageNumber, sections);
  const sectionTitleSet = new Set(sections.map((section) => section.title));

  for (let index = 0; index < pageLines.length; index += 1) {
    const line = pageLines[index];
    const nextLines = pageLines.slice(index + 1, index + 4);

    if (isEntryHeading(line, nextLines, sectionTitleSet)) {
      return line;
    }
  }

  const candidate = pageLines.find(
    (line) =>
      !line.startsWith("#") &&
      !line.startsWith("Obs.:") &&
      !line.startsWith("ClCr") &&
      !line.startsWith("Hemodiálise") &&
      !line.startsWith("Hemododiálise") &&
      !line.startsWith("-") &&
      !line.startsWith("−") &&
      !line.startsWith("●") &&
      !line.includes("→") &&
      line !== primarySection?.title &&
      line !== "SUMÁRIO",
  );

  return candidate ?? primarySection?.title ?? `Página ${pageNumber}`;
}

function extractSections(pageTwoText: string, pageCount: number) {
  const titles = pageTwoText
    .split("\n")
    .map((line) => normalizeLine(line))
    .filter((line) => /^\d+\./.test(line))
    .map((line) => line.replace(/^\d+\.\s*/, ""));

  const sections = titles.map((title, index) => ({
    slug: slugify(title),
    title,
    order: index + 1,
    startPage: manualSectionStarts.get(title) ?? pageCount,
    endPage: pageCount,
  }));

  for (const section of sections) {
    const nextStart = sections
      .slice(section.order)
      .map((candidate) => candidate.startPage)
      .filter((page) => page > section.startPage)
      .sort((left, right) => left - right)[0];

    section.endPage = nextStart ? nextStart - 1 : pageCount;
  }

  return sections;
}

function getPrimarySection(pageNumber: number, sections: Section[]) {
  const candidates = sections.filter(
    (section) => section.startPage <= pageNumber && pageNumber <= section.endPage,
  );

  return candidates.sort((left, right) => {
    if (right.startPage !== left.startPage) {
      return right.startPage - left.startPage;
    }

    return left.order - right.order;
  })[0];
}

function getExplicitSection(pageLines: string[], sections: Section[]) {
  const matchingSections = sections
    .map((section) => ({
      position: pageLines.indexOf(section.title),
      section,
    }))
    .filter((candidate) => candidate.position >= 0)
    .sort((left, right) => left.position - right.position || left.section.order - right.section.order);

  return matchingSections[0]?.section;
}

function parsePdfImagesList(listing: string, extractedFiles: string[]) {
  const rows = listing
    .split("\n")
    .slice(2)
    .map((line) => line.trim())
    .filter(Boolean);

  let fileIndex = 0;

  return rows.map((line) => {
    const columns = line.split(/\s+/);
    const type = columns[2] ?? "image";
    const filePath =
      extractedFiles[fileIndex] !== undefined
        ? `/extracted-images/${extractedFiles[fileIndex]}`
        : null;

    fileIndex += 1;

    return {
      page: Number(columns[0]),
      num: Number(columns[1]),
      type,
      width: Number(columns[3]),
      height: Number(columns[4]),
      encoding: columns[8] ?? "image",
      filePath,
    };
  });
}

function buildStructuredEntry(rawEntry: RawEntry) {
  const structuredFields: {
    label: string;
    value: string;
    pageNumbers: number[];
  }[] = [];
  const blocks: { kind: "paragraph" | "note" | "list"; text: string; pageNumbers: number[] }[] = [];

  let activeField:
    | {
        label: string;
        lines: string[];
        pageNumbers: number[];
      }
    | undefined;
  let activeBlock:
    | {
        kind: "paragraph" | "note" | "list";
        lines: string[];
        pageNumbers: number[];
      }
    | undefined;

  const flushField = () => {
    if (!activeField) {
      return;
    }

    structuredFields.push({
      label: activeField.label,
      value: activeField.lines.join("\n").trim(),
      pageNumbers: uniqueNumbers(activeField.pageNumbers),
    });
    activeField = undefined;
  };

  const flushBlock = () => {
    if (!activeBlock) {
      return;
    }

    blocks.push({
      kind: activeBlock.kind,
      text: activeBlock.lines.join("\n").trim(),
      pageNumbers: uniqueNumbers(activeBlock.pageNumbers),
    });
    activeBlock = undefined;
  };

  for (const line of rawEntry.lines) {
    if (line.text.startsWith("#")) {
      flushBlock();
      flushField();
      const match = line.text.match(/^#\s*([^:]+):\s*(.*)$/);

      activeField = {
        label: match?.[1]?.trim() ?? line.text.replace(/^#\s*/, ""),
        lines: match?.[2] ? [match[2].trim()] : [],
        pageNumbers: [line.pageNumber],
      };
      continue;
    }

    if (activeField) {
      activeField.lines.push(line.text);
      activeField.pageNumbers.push(line.pageNumber);
      continue;
    }

    const kind = line.text.startsWith("Obs.:")
      ? "note"
      : line.text.startsWith("-") || line.text.startsWith("−") || line.text.startsWith("●")
        ? "list"
        : "paragraph";

    if (!activeBlock || activeBlock.kind !== kind) {
      flushBlock();
      activeBlock = {
        kind,
        lines: [line.text],
        pageNumbers: [line.pageNumber],
      };
    } else {
      activeBlock.lines.push(line.text);
      activeBlock.pageNumbers.push(line.pageNumber);
    }
  }

  flushField();
  flushBlock();

  return {
    slug: slugify(rawEntry.title),
    title: rawEntry.title,
    sectionSlug: rawEntry.sectionSlug,
    pageNumbers: uniqueNumbers(rawEntry.pageNumbers),
    blocks: blocks.filter((block) => block.text.length > 0),
    structuredFields: structuredFields.filter((field) => field.value.length > 0),
    verified: true,
  };
}

function ensureFreshDirectory(directory: string) {
  fs.rmSync(directory, { recursive: true, force: true });
  fs.mkdirSync(directory, { recursive: true });
}

function writeJson(fileName: string, payload: unknown) {
  const serialized = `${JSON.stringify(payload, null, 2)}\n`;
  fs.writeFileSync(path.join(generatedDataDirectory, fileName), serialized);
  fs.writeFileSync(path.join(publicDataDirectory, fileName), serialized);
}

function main() {
  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDF não encontrado em ${pdfPath}`);
  }

  const pdfStat = fs.statSync(pdfPath);
  const sourceSignature = `${pdfStat.size}:${Math.floor(pdfStat.mtimeMs)}`;
  const metaFile = path.join(generatedDataDirectory, "site-meta.json");
  const force = process.argv.includes("--force");

  if (!force && fs.existsSync(metaFile)) {
    const currentMeta = JSON.parse(fs.readFileSync(metaFile, "utf8")) as {
      sourceSignature?: string;
    };

    if (
      currentMeta.sourceSignature === sourceSignature &&
      fs.existsSync(path.join(generatedDataDirectory, "sections.json")) &&
      fs.existsSync(path.join(publicPageImagesDirectory, "page-001.png"))
    ) {
      console.log("RFOFOS data already up to date.");
      return;
    }
  }

  fs.mkdirSync(generatedDataDirectory, { recursive: true });
  fs.mkdirSync(publicDataDirectory, { recursive: true });
  fs.mkdirSync(publicSourceDirectory, { recursive: true });

  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "rfofos-"));
  const textPath = path.join(temporaryDirectory, "rfofos.txt");
  const renderDirectory = path.join(temporaryDirectory, "renders");
  const embeddedDirectory = path.join(temporaryDirectory, "embedded");
  fs.mkdirSync(renderDirectory, { recursive: true });
  fs.mkdirSync(embeddedDirectory, { recursive: true });

  const pdfInfoOutput = runCommand("pdfinfo", [pdfPath]);
  const pageCount = Number(pdfInfoOutput.match(/Pages:\s+(\d+)/)?.[1] ?? "106");

  runCommand("pdftotext", ["-layout", pdfPath, textPath]);
  runCommand("pdftoppm", ["-png", "-r", "144", pdfPath, path.join(renderDirectory, "page")]);
  const pdfImagesList = runCommand("pdfimages", ["-list", pdfPath]);
  runCommand("pdfimages", ["-all", pdfPath, path.join(embeddedDirectory, "embedded")]);

  ensureFreshDirectory(publicPageImagesDirectory);
  ensureFreshDirectory(publicEmbeddedImagesDirectory);

  const renderedFiles = fs
    .readdirSync(renderDirectory)
    .filter((fileName) => fileName.endsWith(".png"))
    .sort(numericFileSort);

  renderedFiles.forEach((fileName, index) => {
    const nextFileName = `page-${String(index + 1).padStart(3, "0")}.png`;
    fs.copyFileSync(
      path.join(renderDirectory, fileName),
      path.join(publicPageImagesDirectory, nextFileName),
    );
  });

  const extractedFiles = fs
    .readdirSync(embeddedDirectory)
    .sort(numericFileSort);

  extractedFiles.forEach((fileName) => {
    fs.copyFileSync(
      path.join(embeddedDirectory, fileName),
      path.join(publicEmbeddedImagesDirectory, fileName),
    );
  });

  fs.copyFileSync(
    pdfPath,
    path.join(publicSourceDirectory, "rfofos-2026-publico.pdf"),
  );

  const rawText = cleanText(fs.readFileSync(textPath, "utf8"));
  const parts = rawText.split("\f");
  const pageTexts = Array.from({ length: pageCount }, (_, index) =>
    index === 0 ? "" : parts[index] ?? "",
  );

  const sections = extractSections(pageTexts[1] ?? "", pageCount);
  const sectionTitleSet = new Set(sections.map((section) => section.title));
  const imageRows = parsePdfImagesList(pdfImagesList, extractedFiles);

  const rawEntries: RawEntry[] = [];
  let activeEntry: RawEntry | undefined;

  const pages = pageTexts.map((rawPageText, index) => {
    const pageNumber = index + 1;
    const lines = rawPageText
      .split("\n")
      .map((line) => normalizeLine(line))
      .filter((line) => line.length > 0 && !isFooterLine(line));
    const meaningfulLines = lines.filter((line) => line !== String(pageNumber));
    const primarySection =
      getExplicitSection(meaningfulLines, sections) ??
      getPrimarySection(pageNumber, sections);
    const sectionSlug = primarySection?.slug ?? null;
    const text = meaningfulLines.join("\n").trim();
    const hasLowText = pageNumber === 1 || meaningfulLines.length <= 2 || text.length < 90;
    const previewText = meaningfulLines.slice(0, 5).join(" ").trim();
    const title = pickPageTitle(pageNumber, meaningfulLines, sections);
    const pageImages = imageRows
      .filter((row) => row.page === pageNumber && row.type === "image")
      .map((row) => ({
        ...row,
      }));

    if (activeEntry && primarySection && activeEntry.sectionSlug !== primarySection.slug) {
      rawEntries.push(activeEntry);
      activeEntry = undefined;
    }

    for (let lineIndex = 0; lineIndex < meaningfulLines.length; lineIndex += 1) {
      const line = meaningfulLines[lineIndex];
      const nextLines = meaningfulLines.slice(lineIndex + 1, lineIndex + 4);

      if (
        line === "SUMÁRIO" ||
        sectionTitleSet.has(line) ||
        line === title && pageNumber === 1
      ) {
        continue;
      }

      if (
        primarySection &&
        isEntryHeading(line, nextLines, sectionTitleSet)
      ) {
        if (activeEntry) {
          rawEntries.push(activeEntry);
        }

        activeEntry = {
          title: line,
          sectionSlug: primarySection.slug,
          lines: [],
          pageNumbers: [pageNumber],
        };
        continue;
      }

      if (activeEntry) {
        activeEntry.lines.push({ pageNumber, text: line });
        activeEntry.pageNumbers.push(pageNumber);
      }
    }

    return {
      pageNumber,
      title,
      text,
      previewText,
      imagePath: `/page-images/page-${String(pageNumber).padStart(3, "0")}.png`,
      sectionSlug,
      hasLowText,
      requiresReview: hasLowText,
      verified: !hasLowText,
      embeddedImages: pageImages,
    };
  });

  if (activeEntry) {
    rawEntries.push(activeEntry);
  }

  const entries = rawEntries
    .map((rawEntry) => buildStructuredEntry(rawEntry))
    .filter(
      (entry) =>
        entry.structuredFields.length > 0 ||
        entry.blocks.length > 0,
    );

  const searchIndex = [
    ...sections.map((section) => ({
      id: `section:${section.slug}`,
      kind: "section" as const,
      title: section.title,
      section: section.slug,
      body: `Seção ${section.order}. Intervalo principal entre as páginas ${section.startPage} e ${section.endPage}.`,
      pageNumbers: [section.startPage, section.endPage],
      href: `/secao/${section.slug}`,
      verified: true,
    })),
    ...entries.map((entry) => ({
      id: `item:${entry.slug}`,
      kind: "item" as const,
      title: entry.title,
      section: entry.sectionSlug,
      body: [
        ...entry.structuredFields.map((field) => `${field.label}: ${field.value}`),
        ...entry.blocks.map((block) => block.text),
      ].join(" "),
      pageNumbers: entry.pageNumbers,
      href: `/item/${entry.slug}`,
      verified: entry.verified,
    })),
    ...pages
      .filter((page) => page.verified)
      .map((page) => ({
        id: `page:${page.pageNumber}`,
        kind: "page" as const,
        title: page.title,
        section: page.sectionSlug,
        body: page.previewText || page.text,
        pageNumbers: [page.pageNumber],
        href: `/pagina/${page.pageNumber}`,
        verified: page.verified,
      })),
  ];

  const siteMeta = {
    title: "RFOFOS 2026",
    pageCount,
    sourcePdfPath: publicSourcePdfPath,
    sourcePdfName: pdfFileName,
    updatedLabel: "fevereiro/2026 pela turma 49",
    extractedAt: new Date().toISOString(),
    sourceSignature,
  };

  writeJson("sections.json", sections);
  writeJson("entries.json", entries);
  writeJson("page-manifest.json", pages);
  writeJson("search-index.json", searchIndex);
  writeJson("site-meta.json", siteMeta);

  console.log(
    `Generated ${sections.length} sections, ${entries.length} entries and ${pages.length} pages.`,
  );
  console.log(`Search index size: ${searchIndex.length} documents.`);
  console.log(`Cover image: ${summarizeText(pages[0]?.imagePath ?? "")}`);
  process.exit(0);
}

main();
