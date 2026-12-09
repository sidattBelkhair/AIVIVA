"use client";

import { useTranslations } from "next-intl";
import { GraduationCap } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { AuthButton } from "@/components/AuthButton";

export function Header() {
  const t = useTranslations("nav");

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold"
          aria-label={t("brand")}
        >
          <GraduationCap className="size-5 text-primary" aria-hidden="true" />
          <span>{t("brand")}</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <Link
            href="/history"
            className="text-muted-foreground hover:text-foreground"
          >
            {t("history")}
          </Link>
          <Link
            href="/privacy"
            className="text-muted-foreground hover:text-foreground"
          >
            {t("privacy")}
          </Link>
          <AuthButton />
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
}
