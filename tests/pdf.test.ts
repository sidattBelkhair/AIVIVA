import { describe, expect, it } from "vitest";
import {
  buildExcerpt,
  hasNoText,
  looksGarbled,
  normalizeText,
  parseMarkedText,
  selectPages,
  splitPastedText,
  withMarkers,
} from "@/lib/pdf";
import { SAMPLES } from "@/lib/samples";

const page = (n: number, text = `text ${n}`) => ({ page: n, text });

describe("normalizeText", () => {
  it("turns Arabic presentation forms into normal letters", () => {
    expect(normalizeText("\uFEB3\uFEFC\uFEE1")).toBe("سلام");
  });
  it("fixes ligatures and extra spaces", () => {
    expect(normalizeText("  ﬁn   de\n\n\n\nligne ")).toBe("fin de\n\nligne");
  });
});

describe("page markers", () => {
  it("round-trips between pages and marked text", () => {
    const pages = [page(1), page(4)];
    expect(parseMarkedText(withMarkers(pages))).toEqual(pages);
  });
  it("cuts long pasted text into numbered pages without losing words", () => {
    const text = Array.from({ length: 100 }, (_, i) => `Paragraph ${i} ${"x".repeat(60)}`).join("\n");
    const pages = splitPastedText(text);
    expect(pages.length).toBeGreaterThan(2);
    expect(pages.map((p) => p.page)).toEqual(pages.map((_, i) => i + 1));
    expect(pages.map((p) => p.text).join("\n")).toBe(text);
  });
  it("gives no page for an empty text", () => {
    expect(splitPastedText("   ")).toEqual([]);
  });
});

describe("page selection", () => {
  it("applies the range and skips empty pages", () => {
    const pages = [page(1), page(2, ""), page(3), page(4)];
    expect(selectPages(pages, 2, 3, 1000).kept).toEqual([page(3)]);
  });
  it("stops before the limit and says so", () => {
    const pages = [1, 2, 3].map((n) => page(n, "x".repeat(100)));
    const { kept, truncated } = selectPages(pages, 1, 3, 250);
    expect(kept.map((p) => p.page)).toEqual([1, 2]);
    expect(truncated).toBe(true);
    expect(withMarkers(kept).length).toBeLessThanOrEqual(250);
  });
  it("builds the excerpt from the question pages and their neighbours", () => {
    const excerpt = buildExcerpt([1, 2, 3, 4, 5].map((n) => page(n)), [2], 1000);
    expect(parseMarkedText(excerpt).map((p) => p.page)).toEqual([1, 2, 3]);
  });
});

describe("warnings", () => {
  it("detects a scanned PDF", () => {
    expect(hasNoText([page(1, ""), page(2, "3")])).toBe(true);
  });
  it("detects unreadable text but accepts the three samples", () => {
    expect(looksGarbled([page(1, "#$%&\uFFFD*()+@".repeat(10))])).toBe(true);
    for (const sample of SAMPLES) {
      const pages = parseMarkedText(sample.text);
      expect(pages).toHaveLength(3);
      expect(looksGarbled(pages)).toBe(false);
      expect(hasNoText(pages)).toBe(false);
    }
  });
});
