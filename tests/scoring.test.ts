import { describe, expect, it } from "vitest";
import type { Turn } from "@/lib/schemas";
import { cleanPlan, cleanReport, cleanTurn, keepValidPages, overallScore } from "@/lib/scoring";
import { plan, turnResult } from "./fixtures";

const graded = (questionId: string, score: number): Turn => ({
  questionId,
  role: "student",
  text: "x",
  at: "",
  evaluation: turnResult("follow_up", score).evaluation,
});

describe("overall score", () => {
  it("uses the last evaluation of each question", () => {
    expect(overallScore(plan, [graded("q1", 1), graded("q1", 5), graded("q2", 3)])).toBe(80);
  });
  it("counts an unanswered question as 0", () => {
    expect(overallScore(plan, [graded("q1", 5)])).toBe(50);
    expect(overallScore(plan, [])).toBe(0);
  });
});

describe("page references", () => {
  const valid = new Set([1, 2, 3]);

  it("drops unknown pages and duplicates", () => {
    expect(keepValidPages([3, 99, 1, 3], valid)).toEqual([1, 3]);
  });

  it("falls back to the concept pages when a question has no valid page", () => {
    const broken = { ...plan, questions: [{ ...plan.questions[0], pages: [42] }] };
    expect(cleanPlan(broken, valid).questions[0].pages).toEqual([1, 2]);
  });

  it("gives unique ids to the questions", () => {
    const same = { ...plan, questions: plan.questions.map((q) => ({ ...q, id: "q1" })) };
    expect(cleanPlan(same, valid).questions.map((q) => q.id)).toEqual(["q1", "q2"]);
  });

  it("removes an invalid page from an error but keeps the correction", () => {
    const result = turnResult("follow_up");
    result.evaluation.errors = [{ claim: "a", correction: "b", page: 12 }];
    expect(cleanTurn(result, valid).evaluation.errors).toEqual([
      { claim: "a", correction: "b", page: null },
    ]);
  });

  it("removes unknown concepts, questions and pages from the report", () => {
    const report = cleanReport(
      {
        perQuestion: [{ questionId: "q9", summary: "" }],
        concepts: [
          { conceptId: "c9", level: "weak", pages: [1] },
          { conceptId: "c3", level: "weak", pages: [77] },
        ],
        strengths: [],
        improvements: [],
        reviewPlan: [{ pages: [3, 77], why: "" }],
        retryQuestions: [],
      },
      plan,
    );
    expect(report.perQuestion).toEqual([]);
    expect(report.concepts).toEqual([{ conceptId: "c3", level: "weak", pages: [3] }]);
    expect(report.reviewPlan[0].pages).toEqual([3]);
  });
});
