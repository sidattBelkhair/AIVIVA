"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Send } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { ExaminerCard } from "@/components/ExaminerCard";
import { MicButton } from "@/components/MicButton";
import { Notice } from "@/components/Notice";
import { TicketCard } from "@/components/TicketCard";
import { Transcript } from "@/components/Transcript";
import { MAX_ANSWER_CHARS, MAX_FOLLOW_UPS, SPEECH_LANG } from "@/lib/config";
import type { MaterialPage, Session } from "@/lib/schemas";
import { useDictation } from "@/lib/use-dictation";
import { useExam } from "@/lib/use-exam";
import { useSpeaker } from "@/lib/use-speaker";

/** Runs one exam from the plan to the report. */
export function ExamRoom({ session, pages }: { session: Session; pages: MaterialPage[] }) {
  const t = useTranslations();
  const router = useRouter();
  const { settings } = session;
  const speechLang = SPEECH_LANG[settings.examLang];

  const exam = useExam(session, pages);
  const { state } = exam;
  const [draft, setDraft] = useState("");
  const [muted, setMuted] = useState(false);
  const { speak, cancel, speaking, noVoice } = useSpeaker(speechLang);
  const mic = useDictation(speechLang, (text) =>
    setDraft(text.slice(0, MAX_ANSWER_CHARS)),
  );

  // Say every new examiner message once. (turns.length changes with each one.)
  const { examinerText, phase } = state;
  const examinerTurns = state.turns.filter((turn) => turn.role === "examiner").length;
  useEffect(() => {
    if (examinerText && !muted) speak(examinerText);
    // Un-muting must not repeat the message: "Listen again" does that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examinerText, examinerTurns, speak]);

  useEffect(() => {
    if (phase === "done") router.replace(`/report/${session.id}`);
  }, [phase, router, session.id]);

  function toggleMic() {
    if (mic.recording) {
      mic.stop();
      exam.answerReady();
    } else {
      cancel(); // the microphone must not hear the examiner
      exam.beginAnswer();
      mic.start(draft);
    }
  }

  function send(answer: string) {
    mic.stop();
    cancel();
    exam.submit(answer);
    setDraft("");
  }

  if (phase === "error" && state.error) {
    const key = `errors.${state.error.code}` as "errors.unknown";
    return (
      <div role="alert" className="mx-auto max-w-md space-y-4 py-12 text-center">
        <h1 className="text-xl font-semibold">{t("errors.title")}</h1>
        <p>{t.has(key) ? t(key) : t("errors.unknown")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={exam.retry}>
            {t("errors.retry")}
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
            {t("nav.backHome")}
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "planning" || phase === "reporting" || phase === "done") {
    return (
      <div role="status" className="flex flex-col items-center gap-4 py-20 text-center">
        <Loader2 className="size-10 animate-spin text-primary" aria-hidden="true" />
        {phase === "reporting" && examinerText && (
          <p dir="auto" className="text-lg">
            {examinerText}
          </p>
        )}
        <p className="text-muted-foreground">
          {phase === "planning" ? t("ticket.preparing") : t("exam.reporting")}
        </p>
      </div>
    );
  }

  if (!state.plan) return null;
  if (phase === "ticket") {
    return (
      <TicketCard
        plan={state.plan}
        prepMinutes={settings.prepMinutes}
        onReady={exam.startQuestions}
      />
    );
  }

  const total = state.plan.questions.length;
  const thinking = phase === "evaluating";

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <h1 className="font-semibold">
            {t("exam.question", {
              current: String(state.questionIndex + 1),
              total: String(total),
            })}
          </h1>
          <span className="text-muted-foreground">
            {t("exam.followUps", {
              used: String(state.followUpsUsed),
              max: String(MAX_FOLLOW_UPS),
            })}
          </span>
        </div>
        <Progress
          value={(state.questionIndex / total) * 100}
          aria-label={t("exam.question", {
            current: String(state.questionIndex + 1),
            total: String(total),
          })}
        />
      </div>

      <ExaminerCard
        persona={settings.persona}
        text={examinerText}
        thinking={thinking}
        speaking={speaking}
        muted={muted}
        onToggleMute={() => {
          if (!muted) cancel();
          setMuted(!muted);
        }}
        onReplay={() => speak(examinerText)}
      />
      {noVoice && !muted && <Notice>{t("exam.noVoice")}</Notice>}

      {!thinking && (
        <div className="space-y-3">
          <Label htmlFor="answer">{t("exam.yourAnswer")}</Label>
          <Textarea
            id="answer"
            dir="auto"
            value={draft}
            maxLength={MAX_ANSWER_CHARS}
            readOnly={mic.recording}
            placeholder={t("exam.placeholder")}
            className="max-h-60 min-h-24 bg-card"
            onChange={(e) => {
              setDraft(e.target.value);
              exam.answerReady();
            }}
          />
          {mic.problem === "unsupported" && <Notice>{t("exam.micUnsupported")}</Notice>}
          {mic.problem === "denied" && <Notice>{t("exam.micDenied")}</Notice>}
          {mic.problem === "failed" && <Notice>{t("exam.micFailed")}</Notice>}

          <div className="flex justify-center py-1">
            <MicButton recording={mic.recording} onClick={toggleMic} />
          </div>
          <p className="text-center text-sm text-muted-foreground">
            {t("exam.micHint")}
            {settings.examLang === "ar" && ` ${t("exam.micHintArabic")}`}
          </p>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="h-12 flex-1"
              onClick={() => send(t("action.dontKnow"))}
            >
              {t("action.dontKnow")}
            </Button>
            <Button className="h-12 flex-1" disabled={!draft.trim()} onClick={() => send(draft)}>
              <Send className="rtl:-scale-x-100" aria-hidden="true" />
              {t("action.send")}
            </Button>
          </div>
        </div>
      )}

      <Transcript turns={state.turns} />
    </div>
  );
}
