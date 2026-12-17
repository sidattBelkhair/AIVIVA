"use client";

import { useLocale, useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LANG_LABEL } from "@/lib/config";
import { routing, type Locale } from "@/i18n/routing";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LanguageSwitcher() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function onChange(next: string | null) {
    if (!next) return;
    // Keep the current page, just swap the locale. The next-intl router
    // updates the locale cookie through the proxy.
    router.replace(pathname, { locale: next as Locale });
  }

  return (
    <Select items={LANG_LABEL} value={locale} onValueChange={onChange}>
      <SelectTrigger
        size="sm"
        aria-label={t("language")}
        className="w-auto gap-1.5"
      >
        <Languages className="size-4" aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {routing.locales.map((loc) => (
          <SelectItem key={loc} value={loc}>
            {LANG_LABEL[loc]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
