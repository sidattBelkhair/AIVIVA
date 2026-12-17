"use client";

import { useTranslations } from "next-intl";
import { ChoiceGroup } from "@/components/ChoiceGroup";
import { LANG_LABEL } from "@/lib/config";
import { Difficulty, Lang, Mode, Persona, type Settings } from "@/lib/schemas";

const LANG_OPTIONS = Lang.options.map((l) => ({ value: l, label: LANG_LABEL[l] }));

export function SettingsForm({
  value,
  onChange,
}: {
  value: Settings;
  onChange: (settings: Settings) => void;
}) {
  const t = useTranslations();
  const set = (patch: Partial<Settings>) => onChange({ ...value, ...patch });

  return (
    <div className="space-y-5">
      <ChoiceGroup
        label={t("settings.mode")}
        options={Mode.options.map((m) => ({ value: m, label: t(`mode.${m}`) }))}
        value={value.mode}
        // Drill = 5 short questions, the other modes = 2 or 3 main questions.
        onChange={(mode) => set({ mode, questionCount: mode === "drill" ? 5 : 3 })}
      />
      <ChoiceGroup
        label={t("settings.examLang")}
        options={LANG_OPTIONS}
        value={value.examLang}
        onChange={(examLang) => set({ examLang })}
      />
      <ChoiceGroup
        label={t("settings.feedbackLang")}
        options={LANG_OPTIONS}
        value={value.feedbackLang}
        onChange={(feedbackLang) => set({ feedbackLang })}
      />
      <details className="rounded-lg border bg-card p-3">
        <summary className="cursor-pointer text-sm font-medium">
          {t("settings.more")}
        </summary>
        <div className="mt-4 space-y-5">
          <ChoiceGroup
            label={t("settings.persona")}
            options={Persona.options.map((p) => ({ value: p, label: t(`persona.${p}`) }))}
            value={value.persona}
            onChange={(persona) => set({ persona })}
          />
          <ChoiceGroup
            label={t("settings.difficulty")}
            options={Difficulty.options.map((d) => ({
              value: d,
              label: t(`difficulty.${d}`),
            }))}
            value={value.difficulty}
            onChange={(difficulty) => set({ difficulty })}
          />
          {value.mode !== "drill" && (
            <ChoiceGroup
              label={t("settings.questionCount")}
              options={[2, 3].map((n) => ({ value: n, label: String(n) }))}
              value={value.questionCount}
              onChange={(questionCount) => set({ questionCount })}
            />
          )}
          <ChoiceGroup
            label={t("settings.prep")}
            options={[0, 1, 3].map((n) => ({
              value: n,
              label: n
                ? t("settings.prepMinutes", { count: String(n) })
                : t("settings.prepOff"),
            }))}
            value={value.prepMinutes}
            onChange={(prepMinutes) => set({ prepMinutes })}
          />
        </div>
      </details>
    </div>
  );
}
