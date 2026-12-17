"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Plan } from "@/lib/schemas";

/** The exam ticket with the preparation timer, as in a real oral exam. */
export function TicketCard({
  plan,
  prepMinutes,
  onReady,
}: {
  plan: Plan;
  prepMinutes: number;
  onReady: () => void;
}) {
  const t = useTranslations("ticket");
  const [seconds, setSeconds] = useState(prepMinutes * 60);

  useEffect(() => {
    if (prepMinutes === 0) return;
    const end = Date.now() + prepMinutes * 60_000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [prepMinutes]);

  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl font-semibold">{t("title")}</h1>
        </CardTitle>
        <CardDescription>{t("intro")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {prepMinutes > 0 && (
          <div className="flex items-center gap-3 rounded-lg bg-muted p-3">
            <Clock className="size-5 shrink-0 text-primary" aria-hidden="true" />
            {seconds > 0 ? (
              <>
                <span className="grow">{t("timeLeft")}</span>
                <span dir="ltr" role="timer" className="text-xl font-semibold tabular-nums">
                  {clock}
                </span>
              </>
            ) : (
              <span role="status">{t("timeUp")}</span>
            )}
          </div>
        )}

        <ol className="space-y-3">
          {plan.questions.map((q, i) => (
            <li key={q.id} className="flex gap-3 text-base">
              <span className="font-semibold text-primary">{i + 1}.</span>
              <span dir="auto" className="min-w-0 grow">
                {q.text}
              </span>
            </li>
          ))}
        </ol>

        <div>
          <h2 className="mb-2 font-medium">{t("concepts")}</h2>
          <ul className="flex flex-wrap gap-2">
            {plan.concepts.map((c) => (
              <li key={c.id} className="max-w-full">
                <Badge
                  variant="secondary"
                  className="h-auto max-w-full whitespace-normal py-1"
                >
                  <bdi>{c.name}</bdi>
                </Badge>
              </li>
            ))}
          </ul>
        </div>

        <Button size="lg" className="h-12 w-full text-base" onClick={onReady}>
          {t("ready")}
        </Button>
      </CardContent>
    </Card>
  );
}
