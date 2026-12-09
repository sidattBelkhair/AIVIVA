import { describe, it, expect } from "vitest";
import ar from "../messages/ar.json";
import fr from "../messages/fr.json";
import en from "../messages/en.json";

// Collect every nested key path, e.g. "home.how.step1Title", so we compare the
// shape of the files, not their values.
function keyPaths(obj: unknown, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object") return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return keyPaths(value, path);
  });
}

describe("i18n key parity", () => {
  const enKeys = keyPaths(en).sort();
  const frKeys = keyPaths(fr).sort();
  const arKeys = keyPaths(ar).sort();

  it("fr.json has exactly the same keys as en.json", () => {
    expect(frKeys).toEqual(enKeys);
  });

  it("ar.json has exactly the same keys as en.json", () => {
    expect(arKeys).toEqual(enKeys);
  });

  it("no translation value is empty", () => {
    for (const messages of [en, fr, ar]) {
      const flat = JSON.stringify(messages);
      expect(flat).not.toContain('""');
    }
  });
});
