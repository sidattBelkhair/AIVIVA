"use client";

import { useTranslations } from "next-intl";
import { Loader2, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Persona } from "@/lib/schemas";

const FACE: Record<Persona, string> = { strict: "🧐", friendly: "😊", technical: "🛠️" };

/** Who is asking, what they said (always as text) and the voice controls. */
export function ExaminerCard({
  persona,
  text,
  thinking,
  speaking,
  muted,
  onToggleMute,
  onReplay,
}: {
  persona: Persona;
  text: string;
  thinking: boolean;
  speaking: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onReplay: () => void;
}) {
  const t = useTranslations();
  return (
    <Card className={speaking ? "ring-2 ring-primary" : ""}>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-2xl"
          >
            {FACE[persona]}
          </span>
          <div className="min-w-0 grow">
            <p className="font-semibold">{t("exam.examiner")}</p>
            <p className="text-muted-foreground">
              {speaking ? t("exam.speaking") : t(`persona.${persona}`)}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-lg"
            onClick={onToggleMute}
            aria-label={muted ? t("exam.unmute") : t("exam.mute")}
          >
            {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
          </Button>
        </div>

        <div aria-live="polite">
          {thinking ? (
            <p className="flex items-center gap-2 text-base text-muted-foreground">
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              {t("status.thinking")}
            </p>
          ) : (
            <p dir="auto" className="text-lg leading-relaxed">
              {text}
            </p>
          )}
        </div>

        {!thinking && !muted && (
          <Button variant="outline" size="sm" onClick={onReplay}>
            <Volume2 aria-hidden="true" />
            {t("exam.replay")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
