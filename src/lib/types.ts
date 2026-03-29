export type Section = {
  slug: string;
  title: string;
  order: number;
  startPage: number;
  endPage: number;
};

export type ContentBlock = {
  kind: "paragraph" | "note" | "list";
  text: string;
  pageNumbers: number[];
};

export type StructuredField = {
  label: string;
  value: string;
  pageNumbers: number[];
};

export type Entry = {
  slug: string;
  title: string;
  sectionSlug: string;
  pageNumbers: number[];
  blocks: ContentBlock[];
  structuredFields: StructuredField[];
  verified: boolean;
};

export type EmbeddedImage = {
  page: number;
  num: number;
  type: string;
  width: number;
  height: number;
  encoding: string;
  filePath: string | null;
};

export type PageRecord = {
  pageNumber: number;
  title: string;
  text: string;
  previewText: string;
  imagePath: string;
  sectionSlug: string | null;
  hasLowText: boolean;
  requiresReview: boolean;
  verified: boolean;
  embeddedImages: EmbeddedImage[];
};

export type SearchDoc = {
  id: string;
  kind: "section" | "item" | "page";
  title: string;
  section: string | null;
  body: string;
  pageNumbers: number[];
  href: string;
  verified: boolean;
};

export type SiteMeta = {
  title: string;
  pageCount: number;
  sourcePdfPath: string;
  sourcePdfName: string;
  updatedLabel: string;
  extractedAt: string;
  sourceSignature: string;
};
