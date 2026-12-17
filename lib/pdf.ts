import { joinLine, type LineItem } from "@/lib/rtl";
import type { MaterialPage } from "@/lib/schemas";

// Everything about course material: PDF extraction (in the browser only),
// text normalization, page markers and page selection.

/**
 * NFKC turns Arabic "presentation forms" (how some PDFs store letters) back
 * into normal letters, and ligatures such as "ﬁ" into "fi".
 */
export function normalizeText(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/\u0000/g, "")
    // Final tanwin (ً ٌ ٍ) detached from its word: "شفويا ًقبل" -> "شفوياً قبل".
    .replace(/[ \t]+([\u064B-\u064D])(?=[^\sا])/g, "$1 ")
    // A vowel sign must touch its letter: remove spaces before it.
    .replace(/[ \t]+(?=[\u064B-\u0652])/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Reads a PDF in the browser. The file itself never leaves the device. */
export async function extractPdfPages(file: File): Promise<MaterialPage[]> {
  const { getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
  const pages: MaterialPage[] = [];
  for (let page = 1; page <= pdf.numPages; page++) {
    const { items } = await (await pdf.getPage(page)).getTextContent();
    const lines: LineItem[][] = [[]];
    for (const item of items) {
      if (!("str" in item)) continue; // structure marker, not text
      if (item.str) lines[lines.length - 1].push({ str: item.str, x: item.transform[4] });
      if (item.hasEOL) lines.push([]);
    }
    pages.push({ page, text: normalizeText(lines.map(joinLine).join("\n")) });
  }
  return pages;
}

const MARKER = /\[p\.(\d+)\]/g;

/** Splits a text that already contains [p.N] markers. */
export function parseMarkedText(text: string): MaterialPage[] {
  const parts = text.split(MARKER);
  // split() with one capture group gives: [before, "1", text1, "2", text2, ...]
  const pages: MaterialPage[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const page = Number(parts[i]);
    const content = normalizeText(parts[i + 1]);
    if (page > 0 && content && !pages.some((p) => p.page === page)) {
      pages.push({ page, text: content });
    }
  }
  return pages;
}

const PASTED_PAGE_CHARS = 1800;

/** Cuts pasted text into "pages" so that the report can still point to a place. */
export function splitPastedText(raw: string): MaterialPage[] {
  const marked = parseMarkedText(raw);
  if (marked.length > 0) return marked;

  const chunks: string[] = [];
  let current = "";
  for (const paragraph of normalizeText(raw).split("\n")) {
    if (current && current.length + paragraph.length > PASTED_PAGE_CHARS) {
      chunks.push(current);
      current = "";
    }
    current += (current ? "\n" : "") + paragraph;
    // A single very long paragraph is cut too.
    while (current.length > PASTED_PAGE_CHARS * 1.5) {
      chunks.push(current.slice(0, PASTED_PAGE_CHARS));
      current = current.slice(PASTED_PAGE_CHARS);
    }
  }
  if (current.trim()) chunks.push(current);
  return chunks.map((text, i) => ({ page: i + 1, text }));
}

/** Fewer than ~20 characters per page on average means a scanned PDF. */
export function hasNoText(pages: MaterialPage[]): boolean {
  const total = pages.reduce((sum, p) => sum + p.text.length, 0);
  return total < Math.max(40, pages.length * 20);
}

/** True when many characters are not letters, digits or usual punctuation. */
export function looksGarbled(pages: MaterialPage[]): boolean {
  const text = pages
    .map((p) => p.text)
    .join("")
    .replace(/\s/g, "");
  if (text.length < 40) return false;
  const letters = text.match(/[\p{L}\p{M}\p{N}]/gu)?.length ?? 0;
  // U+FFFD and private-use characters come from fonts without a text mapping.
  const broken = text.match(/[\uFFFD\uE000-\uF8FF]/g)?.length ?? 0;
  return letters / text.length < 0.5 || broken / text.length > 0.05;
}

/** Applies the page range, then keeps whole pages until the limit is reached. */
export function selectPages(
  pages: MaterialPage[],
  from: number,
  to: number,
  maxChars: number,
): { kept: MaterialPage[]; truncated: boolean } {
  const inRange = pages.filter(
    (p) => p.page >= from && p.page <= to && p.text.length > 0,
  );
  const kept: MaterialPage[] = [];
  let used = 0;
  for (const page of inRange) {
    const size = page.text.length + 12; // 12 = room for the marker
    if (used + size > maxChars) {
      // Always keep something, even if the very first page is huge.
      if (kept.length === 0) {
        kept.push({ ...page, text: page.text.slice(0, maxChars - 12) });
      }
      return { kept, truncated: true };
    }
    kept.push(page);
    used += size;
  }
  return { kept, truncated: false };
}

/** Joins pages with the [p.N] markers that the prompts rely on. */
export function withMarkers(pages: MaterialPage[]): string {
  return pages.map((p) => `[p.${p.page}]\n${p.text}`).join("\n\n");
}

/** Text for one question: its pages plus the page before and after. */
export function buildExcerpt(
  pages: MaterialPage[],
  questionPages: number[],
  maxChars: number,
): string {
  const near = pages.filter((p) =>
    questionPages.some((q) => Math.abs(q - p.page) <= 1),
  );
  const source = near.length > 0 ? near : pages;
  return withMarkers(source).slice(0, maxChars);
}
