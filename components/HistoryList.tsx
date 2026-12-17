"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { DeleteDataButton } from "@/components/DeleteDataButton";
import { EmptyState } from "@/components/EmptyState";
import { pullSessions } from "@/lib/sync";
import { useSessions } from "@/lib/use-storage";

export function HistoryList() {
  const t = useTranslations();
  const locale = useLocale();
  const sessions = useSessions();

  // Signed-in students also get the exams they took on other devices.
  useEffect(() => {
    pullSessions().catch(() => {});
  }, []);

  if (sessions === undefined) return null; // loading
  const finished = sessions.filter((s) => s.report);
  if (finished.length === 0) {
    return <EmptyState title={t("history.empty")} body={t("history.emptyBody")} />;
  }

  // Latin digits everywhere, even in Arabic.
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-u-nu-latn" : locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">{t("history.title")}</h1>
        <p className="text-muted-foreground">{t("history.subtitle")}</p>
      </header>
      <ul className="space-y-3">
        {finished.map((s) => (
          <li key={s.id}>
            <Link
              href={`/report/${s.id}`}
              className="flex items-center gap-3 rounded-xl border bg-card p-4 hover:bg-muted"
            >
              <div className="min-w-0 grow">
                <p dir="auto" className="truncate font-medium">
                  {s.source.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t(`mode.${s.settings.mode}`)} · {date.format(new Date(s.createdAt))}
                </p>
              </div>
              <span dir="ltr" className="font-semibold tabular-nums">
                {s.report?.overallScore}/100
              </span>
              <ChevronRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <DeleteDataButton />
    </div>
  );
}
