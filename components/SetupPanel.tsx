"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ChoiceGroup } from "@/components/ChoiceGroup";
import { MaterialPreview } from "@/components/MaterialPreview";
import { Notice } from "@/components/Notice";
import { SettingsForm } from "@/components/SettingsForm";
import { DEFAULT_PAGE_COUNT } from "@/lib/config";
import {
  extractPdfPages,
  hasNoText,
  parseMarkedText,
  selectPages,
  splitPastedText,
} from "@/lib/pdf";
import { SAMPLES } from "@/lib/samples";
import { Lang, type MaterialPage, type Session, type Settings } from "@/lib/schemas";
import { startSession } from "@/lib/storage";

type Kind = Session["source"]["kind"];
const ALL_PAGES = { from: 1, to: DEFAULT_PAGE_COUNT };

/** The start panel of the home page: material + settings + "Start". */
export function SetupPanel({ maxMaterialChars }: { maxMaterialChars: number }) {
  const t = useTranslations();
  const router = useRouter();
  const locale = Lang.parse(useLocale());

  const [kind, setKind] = useState<Kind>("sample");
  const [sampleId, setSampleId] = useState(
    () => (SAMPLES.find((s) => s.lang === locale) ?? SAMPLES[0]).id,
  );
  const [text, setText] = useState("");
  const [pdf, setPdf] = useState<{ name: string; pages: MaterialPage[] } | null>(null);
  const [pdfStatus, setPdfStatus] = useState<"idle" | "reading" | "error">("idle");
  const [range, setRange] = useState(ALL_PAGES);
  const [settings, setSettings] = useState<Settings>({
    mode: "ticket",
    examLang: locale,
    feedbackLang: locale,
    persona: "friendly",
    difficulty: "normal",
    questionCount: 3,
    prepMinutes: 1,
  });

  async function onFile(file: File | undefined) {
    if (!file) return;
    setPdf(null);
    setPdfStatus("reading");
    try {
      const pages = await extractPdfPages(file);
      setPdf({ name: file.name, pages });
      setRange({ from: 1, to: Math.min(pages.length, DEFAULT_PAGE_COUNT) });
      setPdfStatus("idle");
    } catch {
      setPdfStatus("error");
    }
  }

  const sample = SAMPLES.find((s) => s.id === sampleId) ?? SAMPLES[0];
  const material = {
    sample: { name: sample.title, pages: parseMarkedText(sample.text) },
    pdf: pdf ?? { name: "", pages: [] },
    text: { name: t("material.textName"), pages: splitPastedText(text) },
  }[kind];
  const { pages } = material;
  // The range selector is only useful for PDFs and long texts.
  const { from, to } = kind === "sample" ? ALL_PAGES : range;
  const { kept, truncated } = selectPages(pages, from, to, maxMaterialChars);
  const canStart = kept.length > 0 && !hasNoText(pages);

  function start() {
    const source = { kind, name: material.name };
    if (startSession({ source, settings, pages: kept })) router.push("/exam");
    else toast.error(t("errors.storage"));
  }

  return (
    <Card id="start" className="scroll-mt-4 text-start">
      <CardHeader>
        <CardTitle>
          <h2>{t("material.title")}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs
          value={kind}
          onValueChange={(value) => {
            setKind(value as Kind);
            setRange(
              value === "pdf" && pdf
                ? { from: 1, to: Math.min(pdf.pages.length, DEFAULT_PAGE_COUNT) }
                : ALL_PAGES,
            );
          }}
        >
          <TabsList className="w-full group-data-horizontal/tabs:h-10">
            <TabsTrigger value="sample">{t("material.tabSample")}</TabsTrigger>
            <TabsTrigger value="pdf">{t("material.tabPdf")}</TabsTrigger>
            <TabsTrigger value="text">{t("material.tabText")}</TabsTrigger>
          </TabsList>

          <TabsContent value="sample" className="pt-3">
            <ChoiceGroup
              label={t("material.sampleHint")}
              options={SAMPLES.map((s) => ({ value: s.id, label: s.title }))}
              value={sampleId}
              onChange={setSampleId}
            />
          </TabsContent>

          <TabsContent value="pdf" className="space-y-3 pt-3">
            <Label htmlFor="pdf-file">{t("material.pdfLabel")}</Label>
            <Input
              id="pdf-file"
              type="file"
              accept="application/pdf,.pdf"
              className="h-auto py-2"
              aria-describedby="pdf-hint"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            <p id="pdf-hint" className="text-muted-foreground">
              {t("material.pdfHint")}
            </p>
            {pdfStatus === "reading" && (
              <p role="status" className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                {t("material.reading")}
              </p>
            )}
            {pdfStatus === "error" && <Notice>{t("material.pdfError")}</Notice>}
          </TabsContent>

          <TabsContent value="text" className="space-y-3 pt-3">
            <Label htmlFor="pasted">{t("material.textLabel")}</Label>
            <Textarea
              id="pasted"
              dir="auto"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="max-h-72 min-h-32"
              aria-describedby="text-hint"
            />
            <p id="text-hint" className="text-muted-foreground">
              {t("material.textHint")}
            </p>
          </TabsContent>
        </Tabs>

        {kind !== "sample" && pages.length > 0 && (
          <MaterialPreview
            pages={pages}
            kept={kept}
            truncated={truncated}
            range={range}
            onRangeChange={setRange}
          />
        )}

        <h2 className="border-t pt-6 text-base font-medium">{t("settings.title")}</h2>
        <SettingsForm value={settings} onChange={setSettings} />

        <Button size="lg" className="h-12 w-full text-base" disabled={!canStart} onClick={start}>
          <Play className="size-5 rtl:rotate-180" aria-hidden="true" />
          {t("action.start")}
        </Button>
      </CardContent>
    </Card>
  );
}
