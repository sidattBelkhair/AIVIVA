import { handlePost } from "@/lib/api-server";
import { askJSON } from "@/lib/llm";
import { reportPrompt } from "@/lib/prompts";
import { ReportAI, ReportRequest } from "@/lib/schemas";
import { cleanReport, overallScore } from "@/lib/scoring";

export const maxDuration = 60;

// All turns -> written feedback. The mark is computed here in code.
export function POST(request: Request) {
  return handlePost(request, ReportRequest, async (body) => {
    const { system, user } = reportPrompt(body);
    const report = cleanReport(await askJSON(system, user, ReportAI), body.plan);
    return { ...report, overallScore: overallScore(body.plan, body.turns) };
  });
}
