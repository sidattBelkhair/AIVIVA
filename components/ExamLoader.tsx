"use client";

import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/EmptyState";
import { ExamRoom } from "@/components/ExamRoom";
import { useActive, useSessions } from "@/lib/use-storage";

/** Finds the active session in localStorage and opens the exam room. */
export function ExamLoader() {
  const t = useTranslations("exam");
  const active = useActive();
  const sessions = useSessions();
  if (active === undefined || sessions === undefined) return null; // loading

  const session = sessions.find((s) => s.id === active?.sessionId);
  if (!active || !session) {
    return <EmptyState title={t("none")} body={t("noneBody")} />;
  }
  return <ExamRoom key={session.id} session={session} pages={active.pages} />;
}
