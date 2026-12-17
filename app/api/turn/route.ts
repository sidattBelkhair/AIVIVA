import { getTranslations } from "next-intl/server";
import { ApiError, envNumber, handlePost } from "@/lib/api-server";
import { MAX_EXCERPT_CHARS } from "@/lib/config";
import { enforceNextAction } from "@/lib/exam-machine";
import { askJSON, fastModel } from "@/lib/llm";
import { parseMarkedText } from "@/lib/pdf";
import { turnPrompt } from "@/lib/prompts";
import { TurnRequest, TurnResult } from "@/lib/schemas";
import { cleanTurn } from "@/lib/scoring";

export const maxDuration = 60;

// One student answer -> evaluation + what the examiner says next.
export function POST(request: Request) {
  return handlePost(request, TurnRequest, async (body) => {
    if (
      body.answer.length > envNumber("MAX_ANSWER_CHARS", 2000) ||
      body.excerpt.length > MAX_EXCERPT_CHARS
    ) {
      throw new ApiError("too_long", 413);
    }
    const { system, user } = turnPrompt(body);
    const result = await askJSON(system, user, TurnResult, fastModel());

    const pages = parseMarkedText(body.excerpt).map((p) => p.page);
    // A follow-up without words is useless: treat it as "next".
    if (!result.examinerSays.trim()) result.nextAction = "next_question";

    const cleaned = cleanTurn(result, new Set([...pages, ...body.question.pages]));

    const nextAction = enforceNextAction(
      cleaned.nextAction,
      body.followUpsUsed,
      body.isLastQuestion,
    );
    // The model wanted another follow-up but the limit is reached: replace its
    // question with a neutral transition in the exam language.
    const wantedMore = ["follow_up", "clarify"].includes(cleaned.nextAction);
    if (wantedMore && nextAction !== cleaned.nextAction) {
      const t = await getTranslations({ locale: body.examLang, namespace: "examiner" });
      return { ...cleaned, nextAction, examinerSays: t("moveOn") };
    }
    // A follow-up must be a question the student can answer.
    if (wantedMore && !/[?؟]/.test(cleaned.examinerSays)) {
      const t = await getTranslations({ locale: body.examLang, namespace: "examiner" });
      return { ...cleaned, nextAction, examinerSays: t("elaborate") };
    }
    return { ...cleaned, nextAction };
  });
}
