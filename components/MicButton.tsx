"use client";

import { useTranslations } from "next-intl";
import { Mic, Square } from "lucide-react";
import { cn } from "@/lib/utils";

/** The big round button: tap to speak, tap again to stop. */
export function MicButton({
  recording,
  onClick,
}: {
  recording: boolean;
  onClick: () => void;
}) {
  const t = useTranslations();
  const Icon = recording ? Square : Mic;
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        aria-pressed={recording}
        aria-label={recording ? t("exam.micStop") : t("exam.micStart")}
        className={cn(
          "relative flex size-18 items-center justify-center rounded-full text-white outline-none focus-visible:ring-4 focus-visible:ring-ring/60",
          recording ? "bg-red-600" : "bg-primary hover:bg-primary/90",
        )}
      >
        {recording && (
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-full bg-red-600/40 motion-reduce:hidden"
          />
        )}
        <Icon className="relative size-8" aria-hidden="true" />
      </button>
      <span className="text-sm text-muted-foreground" aria-live="polite">
        {recording ? t("status.listening") : t("exam.micStart")}
      </span>
    </div>
  );
}
