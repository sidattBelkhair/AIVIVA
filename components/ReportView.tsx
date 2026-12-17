"use client";

import { useTranslations } from "next-intl";
import { CircleCheck, CircleDashed, CircleX, Printer, Target } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import type { Level, MaterialPage, Session } from "@/lib/schemas";
import { questionScore } from "@/lib/scoring";
import { materialForRetry, startSession } from "@/lib/storage";
import { useActive, useSessions } from "@/lib/use-storage";

// Color + icon + text label: never color alone.
const LEVEL: Record<Level, { icon: typeof CircleCheck; className: string }> = {
  strong: { icon: CircleCheck, className: "border-green-300 bg-green-50 text-green-900" },
  medium: { icon: CircleDashed, className: "border-amber-300 bg-amber-50 text-amber-900" },
  weak: { icon: CircleX, className: "border-red-300 bg-red-50 text-red-900" },
};

export function ReportLoader({ id }: { id: string }) {
  const t = useTranslations("report");
  const sessions = useSessions();
  const active = useActive();
  if (sessions === undefined || active === undefined) return null; // loading

  const session = sessions.find((s) => s.id === id);
  if (!session?.report || !session.plan) {
    return <EmptyState title={t("notFound")} body={t("notFoundBody")} />;
  }
  const pages = active?.sessionId === id ? active.pages : [];
  return (
    <ReportView
      session={session}
      plan={session.plan}
      report={session.report}
      pages={pages}
      retryPages={materialForRetry(session, active)}
    />
  );
}

function ReportView({
  session,
  plan,
  report,
  pages,
  retryPages,
}: {
  session: Session;
  plan: NonNullable<Session["plan"]>;
  report: NonNullable<Session["report"]>;
  /** Page texts, only available for the most recent exam. */
  pages: MaterialPage[];
  retryPages: MaterialPage[];
}) {
  const t = useTranslations();
  const router = useRouter();
  const { turns } = session;

  const mistakes = turns.flatMap((turn) => turn.evaluation?.errors ?? []);
  const verdict =
    report.overallScore >= 75 ? "scoreHigh" : report.overallScore >= 40 ? "scoreMid" : "scoreLow";

  function practiceWeakPoints() {
    const started = startSession({
      source: session.source,
      settings: { ...session.settings, questionCount: report.retryQuestions.length },
      pages: retryPages,
      focusQuestions: report.retryQuestions,
    });
    if (started) router.push("/exam");
    else toast.error(t("errors.storage"));
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">{t("report.title")}</h1>
        <p dir="auto" className="text-muted-foreground">
          {session.source.name}
        </p>
      </header>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div>
            <p className="text-muted-foreground">{t("report.score")}</p>
            <p dir="ltr" className="text-4xl font-bold tabular-nums">
              {report.overallScore}
              <span className="text-lg font-normal text-muted-foreground">/100</span>
            </p>
          </div>
          <p className="min-w-48 flex-1 text-base">{t(`report.${verdict}`)}</p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3 print:hidden">
        {report.retryQuestions.length > 0 && (
          <Button size="lg" className="h-11" onClick={practiceWeakPoints}>
            <Target aria-hidden="true" />
            {t("action.retryWeak")}
          </Button>
        )}
        <Button size="lg" variant="outline" className="h-11" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          {t("report.print")}
        </Button>
      </div>

      <Section title={t("report.concepts")}>
        <ul className="space-y-2">
          {report.concepts.map((c) => {
            const { icon: Icon, className } = LEVEL[c.level];
            return (
              <li
                key={c.conceptId}
                className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border p-3 ${className}`}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span dir="auto" className="min-w-0 grow basis-40 wrap-anywhere font-medium">
                  {plan.concepts.find((pc) => pc.id === c.conceptId)?.name}
                </span>
                <span className="font-semibold">{t(`level.${c.level}`)}</span>
                <Pages pages={c.pages} />
              </li>
            );
          })}
        </ul>
      </Section>

      {report.reviewPlan.length > 0 && (
        <Section title={t("report.reviewPlan")}>
          <ol className="space-y-3">
            {report.reviewPlan.map((item, i) => (
              <li key={i} className="space-y-1">
                <div className="flex gap-2">
                  <span className="font-semibold">{i + 1}.</span>
                  <span dir="auto" className="min-w-0 grow">
                    {item.why}
                  </span>
                  <Pages pages={item.pages} />
                </div>
                <PageTexts pages={pages.filter((p) => item.pages.includes(p.page))} />
              </li>
            ))}
          </ol>
        </Section>
      )}

      {mistakes.length > 0 && (
        <Section title={t("report.mistakes")}>
          <ul className="space-y-3">
            {mistakes.map((m, i) => (
              <li key={i} className="rounded-lg border p-3">
                <p>
                  <span className="font-medium text-red-800">{t("report.youSaid")}: </span>
                  <bdi>{m.claim}</bdi>
                </p>
                <p className="mt-1">
                  <span className="font-medium text-green-800">
                    {t("report.correction")}:{" "}
                  </span>
                  <bdi>{m.correction}</bdi>
                </p>
                {m.page !== null && <Pages pages={[m.page]} />}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {report.strengths.length > 0 && (
          <Section title={t("report.strengths")}>
            <Bullets items={report.strengths} />
          </Section>
        )}
        {report.improvements.length > 0 && (
          <Section title={t("report.improvements")}>
            <Bullets items={report.improvements} />
          </Section>
        )}
      </div>

      <Section title={t("report.questions")}>
        <ol className="space-y-6">
          {plan.questions.map((q) => {
            const answers = turns.filter(
              (turn) => turn.questionId === q.id && turn.role === "student",
            );
            // Like the score, covered / missing come from the last evaluation.
            const last = answers.at(-1)?.evaluation;
            return (
              <li key={q.id} className="space-y-2">
                <div className="flex gap-3">
                  <p dir="auto" className="min-w-0 grow text-base font-medium">
                    {q.text}
                  </p>
                  <span dir="ltr" className="shrink-0 font-semibold tabular-nums">
                    {questionScore(turns, q.id)}/5
                  </span>
                </div>
                <p dir="auto">
                  {report.perQuestion.find((p) => p.questionId === q.id)?.summary}
                </p>
                {last && last.covered.length > 0 && (
                  <div>
                    <p className="font-medium text-green-800">{t("report.covered")}</p>
                    <Bullets items={last.covered} />
                  </div>
                )}
                {last && last.missing.length > 0 && (
                  <div>
                    <p className="font-medium text-amber-800">{t("report.missing")}</p>
                    <Bullets items={last.missing} />
                  </div>
                )}
                <details className="text-muted-foreground">
                  <summary className="cursor-pointer">{t("report.answers")}</summary>
                  <Bullets items={answers.map((a) => a.text)} />
                </details>
              </li>
            );
          })}
        </ol>
      </Section>

      <p className="text-sm text-muted-foreground">{t("report.aiNote")}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="font-semibold">{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function Pages({ pages }: { pages: number[] }) {
  const t = useTranslations("report");
  if (pages.length === 0) return null;
  return (
    <span className="shrink-0 text-sm font-medium">
      {t("pages", { pages: pages.join(", ") })}
    </span>
  );
}

/** The pages to review, readable right inside the report. */
function PageTexts({ pages }: { pages: MaterialPage[] }) {
  const t = useTranslations("report");
  if (pages.length === 0) return null;
  return (
    <details className="text-sm print:hidden">
      <summary className="cursor-pointer text-primary">{t("readPages")}</summary>
      {pages.map((p) => (
        <div key={p.page} className="mt-2 rounded-lg bg-muted p-3">
          <p className="font-medium">{t("pages", { pages: String(p.page) })}</p>
          <p dir="auto" className="whitespace-pre-line">
            {p.text}
          </p>
        </div>
      ))}
    </details>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 ps-5">
      {items.map((item, i) => (
        <li key={i}>
          <bdi>{item}</bdi>
        </li>
      ))}
    </ul>
  );
}
