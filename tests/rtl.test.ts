import { describe, expect, it } from "vitest";
import { joinLine } from "@/lib/rtl";

/** Places pieces from left to right, as they are printed on the page. */
const printed = (...pieces: string[]) => pieces.map((str, i) => ({ str, x: i * 10 }));

describe("joinLine", () => {
  it("puts backwards Arabic letters in reading order", () => {
    expect(joinLine(printed("م", "ا", "ل", "س"))).toBe("سلام");
  });
  it("keeps Latin words, numbers and brackets readable inside Arabic", () => {
    const line = printed("2", "0", " ", "(", "T", "C", "P", ")", " ", "ل", "و", "ك", "و", "ت", "و", "ر", "ب");
    expect(joinLine(line)).toBe("بروتوكول (TCP) 20");
  });
  it("only fixes the Arabic part of a mostly Latin line", () => {
    expect(joinLine(printed("Protocol ", "TCP ", "م", "ا", "ل", "س"))).toBe("Protocol TCP سلام");
  });
  it("restores ligatures but keeps separate letters", () => {
    expect(joinLine(printed("س", "ر", "د", "ل", "ا", " ", "يف"))).toBe("في الدرس");
    expect(joinLine(printed("ع", "و", "رش", "م"))).toBe("مشروع");
    expect(joinLine(printed("رس", "د", "ل", "ا"))).toBe("الدرس");
  });
  it("does not touch Arabic that is already in reading order", () => {
    expect(joinLine([{ str: "السلام ", x: 100 }, { str: "عليكم", x: 50 }])).toBe("السلام عليكم");
  });
  it("does not touch Latin lines", () => {
    expect(joinLine(printed("Hello ", "(world)"))).toBe("Hello (world)");
  });
});
