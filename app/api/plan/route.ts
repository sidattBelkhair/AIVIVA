import { ApiError, envNumber, handlePost } from "@/lib/api-server";
import { askJSON } from "@/lib/llm";
import { planPrompt } from "@/lib/prompts";
import { PlanRequest, PlanResponse } from "@/lib/schemas";
import { cleanPlan } from "@/lib/scoring";

export const maxDuration = 60;

// Course material -> concepts + questions (the exam "ticket").
export function POST(request: Request) {
  return handlePost(request, PlanRequest, async (body) => {
    if (body.material.length > envNumber("MAX_MATERIAL_CHARS", 60000)) {
      throw new ApiError("too_long", 413);
    }
    const { system, user } = planPrompt(body);
    const plan = await askJSON(system, user, PlanResponse);
    if ("error" in plan) throw new ApiError("insufficient_material", 422);

    const cleaned = cleanPlan(plan, new Set(body.pageNumbers));
    return {
      ...cleaned,
      questions: cleaned.questions.slice(0, body.questionCount),
    };
  });
}
