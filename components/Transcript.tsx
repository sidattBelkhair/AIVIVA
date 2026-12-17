import { useTranslations } from "next-intl";
import type { Turn } from "@/lib/schemas";

/** The conversation so far, folded by default to keep the screen calm. */
export function Transcript({ turns }: { turns: Turn[] }) {
  const t = useTranslations("exam");
  if (turns.length < 2) return null;
  return (
    <details className="rounded-lg border bg-card p-3 text-sm">
      <summary className="cursor-pointer font-medium">{t("transcript")}</summary>
      <ul className="mt-3 space-y-3">
        {turns.map((turn, i) => (
          <li key={i}>
            <p className="font-medium text-muted-foreground">
              {turn.role === "student" ? t("you") : t("examiner")}
            </p>
            <p dir="auto">{turn.text}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
