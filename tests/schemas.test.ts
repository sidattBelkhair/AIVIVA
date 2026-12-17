import { describe, expect, it } from "vitest";
import { PlanResponse, ReportAI, TurnResult } from "@/lib/schemas";
import { plan, turnResult } from "./fixtures";

describe("model outputs", () => {
  it("accepts a valid plan and the insufficient_material error", () => {
    expect(PlanResponse.parse(plan)).toEqual(plan);
    expect(PlanResponse.parse({ error: "insufficient_material" })).toEqual({
      error: "insufficient_material",
    });
  });
  it("rejects a plan without questions", () => {
    expect(PlanResponse.safeParse({ ...plan, questions: [] }).success).toBe(false);
  });
  it("rejects a score above 5 and an unknown action", () => {
    expect(TurnResult.safeParse(turnResult("follow_up", 9)).success).toBe(false);
    expect(TurnResult.safeParse({ ...turnResult("finish"), nextAction: "stop" }).success).toBe(false);
  });
  it("keeps the first 4 items when the model writes too many", () => {
    const report = ReportAI.parse({
      perQuestion: [],
      concepts: [],
      strengths: ["1", "2", "3", "4", "5"],
      improvements: [],
      reviewPlan: [],
      retryQuestions: [],
    });
    expect(report.strengths).toHaveLength(4);
  });
});
