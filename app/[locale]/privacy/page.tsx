import { getTranslations, setRequestLocale } from "next-intl/server";
import { DeleteDataButton } from "@/components/DeleteDataButton";

const TOPICS = ["account", "pdf", "voice", "tracking", "data"] as const;

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("privacy");
  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6 sm:py-10">
      <header>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="mt-1 text-muted-foreground">{t("intro")}</p>
      </header>
      {TOPICS.map((topic) => (
        <section key={topic}>
          <h2 className="font-semibold">{t(`${topic}Title`)}</h2>
          <p className="mt-1">{t(`${topic}Body`)}</p>
        </section>
      ))}
      <DeleteDataButton />
    </div>
  );
}
