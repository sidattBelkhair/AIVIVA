"use client";

import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { useActive, useSessions } from "@/lib/use-storage";

/** Shown on the home page when an exam was left before its end. */
export function ResumeLink() {
  const t = useTranslations("exam");
  const active = useActive();
  const session = useSessions()?.find((s) => s.id === active?.sessionId);
  if (!session || session.report) return null;
  return (
    <Link href="/exam" className={buttonVariants({ variant: "outline", className: "mb-4" })}>
      <RotateCcw className="size-4" aria-hidden="true" />
      {t("resume")}
    </Link>
  );
}
