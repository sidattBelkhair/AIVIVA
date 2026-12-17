import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";

/** Friendly "nothing here" message with a way back to the home page. */
export function EmptyState({ title, body }: { title: string; body: string }) {
  const t = useTranslations("nav");
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted-foreground">{body}</p>
      <Link href="/" className={buttonVariants({ size: "lg", className: "mt-6" })}>
        {t("backHome")}
      </Link>
    </div>
  );
}
