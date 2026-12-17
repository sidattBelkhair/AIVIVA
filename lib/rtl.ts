// Some PDFs (for example those printed by Chrome) store Arabic one letter at a
// time from LEFT to RIGHT, as it looks on paper. Read in that order, the words
// come out backwards. Here we put each line back in reading order.

/** A piece of text and its horizontal position on the page. */
export type LineItem = { str: string; x: number };

const RTL = /\p{Script=Arabic}/u;
const LTR = /[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{N}]/u;
const MIRROR: Record<string, string> = {
  "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{", "«": "»", "»": "«",
};

const isRtl = (item: LineItem) => RTL.test(item.str);
const isLtr = (item: LineItem) => !isRtl(item) && LTR.test(item.str);

/** True when the Arabic pieces go from left to right (so: backwards). */
function isVisualOrder(items: LineItem[]): boolean {
  let rightward = 0;
  let leftward = 0;
  for (let i = 1; i < items.length; i++) {
    if (!isRtl(items[i]) || !isRtl(items[i - 1])) continue;
    if (items[i].x > items[i - 1].x) rightward++;
    else leftward++;
  }
  return rightward > leftward;
}

/** Reverses, in place, every run that starts and ends with a matching item. */
function reverseRuns(items: LineItem[], matches: (item: LineItem) => boolean) {
  // Inside an Arabic line, a bracket separates two Latin groups.
  const breaks = (item: LineItem) =>
    matches === isRtl ? isLtr(item) : isRtl(item) || item.str.trim() in MIRROR;
  for (let start = 0; start < items.length; start++) {
    if (!matches(items[start])) continue;
    let end = start;
    for (let i = start; i < items.length && !breaks(items[i]); i++) {
      if (matches(items[i])) end = i;
    }
    items.splice(start, end - start + 1, ...items.slice(start, end + 1).reverse());
    start = end;
  }
}

// Letters that join the NEXT letter of the word.
const JOINS_NEXT = /^[بتثجحخسشصضطظعغفقكلمنهيئى]/;

/**
 * In these PDFs a two-letter ligature (one glyph for "في") is read backwards
 * ("يف"), while two separate letters ("رس" in "درس") are already correct.
 * A first letter that should join the second one proves it was a ligature.
 * So does a joining second letter with another letter right after it.
 */
function fixLigatures(line: LineItem[]): string[] {
  return line.map(({ str }, i) => {
    if (!/^\p{Script=Arabic}{2}$/u.test(str) || !/^\p{L}{2}$/u.test(str)) return str;
    const [first, second] = str;
    if (second === "ء") return str;
    const letterAfter = /^\p{L}/u.test(line[i + 1]?.str ?? "") && isRtl(line[i + 1]);
    const isLigature =
      JOINS_NEXT.test(first) ||
      (/[رز]/.test(first) && JOINS_NEXT.test(second) && letterAfter);
    return isLigature ? second + first : str;
  });
}

export function joinLine(items: LineItem[]): string {
  if (!isVisualOrder(items)) return items.map((i) => i.str).join("");

  const letters = (test: typeof isRtl) =>
    items.filter(test).reduce((sum, i) => sum + i.str.length, 0);

  let line = [...items];
  if (letters(isLtr) > letters(isRtl)) {
    // Mostly Latin line: only the Arabic parts are backwards.
    reverseRuns(line, isRtl);
  } else {
    // Arabic line: reverse everything, then restore Latin words and numbers.
    line = line
      .reverse()
      .map((i) => ({ ...i, str: MIRROR[i.str.trim()] ? i.str.replace(/\S/, (c) => MIRROR[c]) : i.str }));
    reverseRuns(line, isLtr);
  }
  return fixLigatures(line).join("");
}
