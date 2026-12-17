import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Footer() {
  const t = useTranslations("nav");
  return (
    <footer className="border-t py-4 text-center text-sm text-muted-foreground print:hidden">
      <Link href="/privacy" className="underline-offset-4 hover:underline">
        {t("privacy")}
      </Link>
    </footer>
  );
}
