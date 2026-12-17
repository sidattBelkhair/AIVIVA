"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Notice } from "@/components/Notice";
import { hasNoText, looksGarbled } from "@/lib/pdf";
import type { MaterialPage } from "@/lib/schemas";

export type PageRange = { from: number; to: number };

/** Page count, page range, warnings and the first words of each page. */
export function MaterialPreview({
  pages,
  kept,
  truncated,
  range,
  onRangeChange,
}: {
  pages: MaterialPage[];
  kept: MaterialPage[];
  truncated: boolean;
  range: PageRange;
  onRangeChange: (range: PageRange) => void;
}) {
  const t = useTranslations("material");
  if (hasNoText(pages)) return <Notice>{t("warnNoText")}</Notice>;

  const lastPage = pages[pages.length - 1].page;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <p className="w-full text-sm font-medium">
          {t("pageCount", { count: String(pages.length) })}
        </p>
        {(["from", "to"] as const).map((side) => (
          <div key={side} className="w-24 space-y-1">
            <Label htmlFor={`page-${side}`}>{t(side)}</Label>
            <Input
              id={`page-${side}`}
              type="number"
              inputMode="numeric"
              min={1}
              max={lastPage}
              value={range[side] || ""}
              onChange={(e) =>
                onRangeChange({ ...range, [side]: Number(e.target.value) })
              }
            />
          </div>
        ))}
      </div>

      {looksGarbled(pages) && <Notice>{t("warnGarbled")}</Notice>}
      {kept.length === 0 && <Notice>{t("warnEmptyRange")}</Notice>}
      {truncated && kept.length > 0 && (
        <Notice>
          {t("warnTooLong", {
            from: String(kept[0].page),
            to: String(kept[kept.length - 1].page),
          })}
        </Notice>
      )}

      <details className="rounded-lg border bg-card p-3 text-sm">
        <summary className="cursor-pointer font-medium">{t("preview")}</summary>
        <ul className="mt-2 max-h-60 space-y-2 overflow-y-auto">
          {pages.map((p) => (
            <li key={p.page} className="flex gap-2">
              <span className="shrink-0 text-muted-foreground" dir="ltr">
                {p.page}
              </span>
              <span dir="auto" className="line-clamp-2 min-w-0 grow break-words">
                {p.text.slice(0, 200) || t("emptyPage")}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
