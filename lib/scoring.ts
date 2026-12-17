import type { Plan, ReportAI, Turn, TurnResult } from "@/lib/schemas";

// Scores and page references are never trusted to the model: both are
// computed or checked here.

/** Score of a question = the LAST evaluation of that question (0-5). */
export function questionScore(turns: Turn[], questionId: string): number {
  const evaluated = turns.filter(
    (t) => t.questionId === questionId && t.evaluation,
  );
  return evaluated.at(-1)?.evaluation?.score ?? 0;
}

/** Mean of the question scores, as a mark out of 100. */
export function overallScore(plan: Plan, turns: Turn[]): number {
  if (plan.questions.length === 0) return 0;
  const total = plan.questions.reduce(
    (sum, q) => sum + questionScore(turns, q.id),
    0,
  );
  return Math.round((total / plan.questions.length / 5) * 100);
}

/** Keeps only the pages that exist, without duplicates, in order. */
export function keepValidPages(pages: number[], valid: Set<number>): number[] {
  return [...new Set(pages)].filter((p) => valid.has(p)).sort((a, b) => a - b);
}

export function cleanPlan(plan: Plan, valid: Set<number>): Plan {
  const concepts = plan.concepts.map((c) => ({
    ...c,
    pages: keepValidPages(c.pages, valid),
  }));
  const questions = plan.questions.map((q, i) => {
    const linked = concepts.filter((c) => q.conceptIds.includes(c.id));
    const pages = keepValidPages(q.pages, valid);
    return {
      ...q,
      id: `q${i + 1}`, // the app relies on unique ids, so we set them ourselves
      conceptIds: linked.map((c) => c.id),
      // No valid page on the question: use the pages of its concepts.
      pages:
        pages.length > 0
          ? pages
          : keepValidPages(linked.flatMap((c) => c.pages), valid),
    };
  });
  return { concepts, questions };
}

export function cleanTurn(result: TurnResult, valid: Set<number>): TurnResult {
  return {
    ...result,
    evaluation: {
      ...result.evaluation,
      errors: result.evaluation.errors.map((e) => ({
        ...e,
        page: e.page !== null && valid.has(e.page) ? e.page : null,
      })),
    },
  };
}

/** Every page mentioned in a plan (the plan itself was already cleaned). */
export function planPages(plan: Plan): Set<number> {
  return new Set([
    ...plan.concepts.flatMap((c) => c.pages),
    ...plan.questions.flatMap((q) => q.pages),
  ]);
}

export function cleanReport(report: ReportAI, plan: Plan): ReportAI {
  const valid = planPages(plan);
  return {
    ...report,
    perQuestion: report.perQuestion.filter((p) =>
      plan.questions.some((q) => q.id === p.questionId),
    ),
    concepts: report.concepts
      .filter((c) => plan.concepts.some((pc) => pc.id === c.conceptId))
      .map((c) => {
        const pages = keepValidPages(c.pages, valid);
        const concept = plan.concepts.find((pc) => pc.id === c.conceptId);
        return { ...c, pages: pages.length > 0 ? pages : (concept?.pages ?? []) };
      }),
    reviewPlan: report.reviewPlan.map((r) => ({
      ...r,
      pages: keepValidPages(r.pages, valid),
    })),
  };
}
