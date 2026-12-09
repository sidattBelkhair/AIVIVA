import { getTranslations, setRequestLocale } from "next-intl/server";
import { GraduationCap, Mic, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tAction = await getTranslations("action");

  const steps = [
    { icon: FileText, title: t("how.step1Title"), body: t("how.step1Body") },
    { icon: Mic, title: t("how.step2Title"), body: t("how.step2Body") },
    {
      icon: GraduationCap,
      title: t("how.step3Title"),
      body: t("how.step3Body"),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:py-16">
      {/* Hero */}
      <section className="text-center">
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          {t("tagline")}
        </h1>
        <p
          dir="auto"
          className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground"
        >
          {t("subtitle")}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" disabled>
            {tAction("start")}
          </Button>
          <Button size="lg" variant="outline" disabled>
            {tAction("sample")}
          </Button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{t("wip")}</p>
      </section>

      {/* How it works */}
      <section className="mt-16">
        <h2 className="text-center text-xl font-semibold">{t("how.title")}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <Card key={step.title}>
              <CardHeader>
                <step.icon
                  className="size-6 text-primary"
                  aria-hidden="true"
                />
                <CardTitle className="mt-2 text-base">{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription dir="auto">{step.body}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
