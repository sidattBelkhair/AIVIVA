import { describe, expect, it } from "vitest";
import {
  enforceNextAction,
  examReducer,
  restoreState,
  type ExamAction,
  type ExamState,
} from "@/lib/exam-machine";
import { plan, session, turnResult } from "./fixtures";

const at = "2026-12-17T10:00:00.000Z";
const run = (state: ExamState, ...actions: ExamAction[]) => actions.reduce(examReducer, state);
const answer = (text = "my answer"): ExamAction => ({ type: "SUBMIT", answer: text, at });
const result = (...args: Parameters<typeof turnResult>): ExamAction => ({
  type: "TURN_RESULT",
  result: turnResult(...args),
  at,
});

const planning = restoreState(session);
const asking = run(planning, { type: "PLAN_READY", plan }, { type: "START_QUESTIONS", at });

describe("exam state machine", () => {
  it("goes planning -> ticket -> asking", () => {
    expect(planning.phase).toBe("planning");
    expect(run(planning, { type: "PLAN_READY", plan }).phase).toBe("ticket");
    expect(asking.phase).toBe("asking");
    expect(asking.examinerText).toBe("Explain TCP.");
  });

  it("goes asking -> listening -> reviewingAnswer -> evaluating", () => {
    const listening = run(asking, { type: "BEGIN_ANSWER" });
    expect(listening.phase).toBe("listening");
    const reviewing = run(listening, { type: "ANSWER_READY" });
    expect(reviewing.phase).toBe("reviewingAnswer");
    expect(run(reviewing, answer()).phase).toBe("evaluating");
  });

  it("ignores an empty answer and an answer sent twice", () => {
    expect(run(asking, answer("   "))).toBe(asking);
    const sent = run(asking, answer());
    expect(run(sent, answer())).toBe(sent);
  });

  it("stays on the question for a follow-up and stores the evaluation", () => {
    const state = run(asking, answer(), result("follow_up", 2));
    expect(state).toMatchObject({ phase: "listening", questionIndex: 0, followUpsUsed: 1 });
    expect(state.turns[1].evaluation?.score).toBe(2);
    expect(state.turns.at(-1)).toMatchObject({ role: "examiner", text: "Why?" });
  });

  it("never allows more than 2 follow-ups, clarify included", () => {
    const state = run(
      asking,
      answer(),
      result("clarify"),
      answer(),
      result("follow_up"),
      answer(),
      result("follow_up"),
    );
    expect(state).toMatchObject({ phase: "asking", questionIndex: 1, followUpsUsed: 0 });
  });

  it("finishes after the last question, then shows the report", () => {
    const reporting = run(
      asking,
      answer(),
      result("next_question", 5, "Good."),
      answer(),
      result("next_question"),
    );
    expect(reporting.phase).toBe("reporting");
    const report = {
      perQuestion: [],
      concepts: [],
      strengths: [],
      improvements: [],
      reviewPlan: [],
      retryQuestions: [],
      overallScore: 80,
    };
    expect(run(reporting, { type: "REPORT_READY", report }).phase).toBe("done");
  });

  it("does not let the model finish before the last question", () => {
    expect(enforceNextAction("finish", 0, false)).toBe("next_question");
    expect(enforceNextAction("next_question", 0, true)).toBe("finish");
    expect(enforceNextAction("follow_up", 1, true)).toBe("follow_up");
  });

  it("retries the step that failed without losing the answer", () => {
    const failed = run(asking, answer(), { type: "FAIL", code: "network" });
    expect(failed.phase).toBe("error");
    const retried = run(failed, { type: "RETRY" });
    expect(retried.phase).toBe("evaluating");
    expect(retried.turns.at(-1)?.text).toBe("my answer");
  });
});

describe("restoreState after a page reload", () => {
  const reload = (state: ExamState) => restoreState({ ...session, plan, turns: state.turns });

  it("comes back to the same question with the same follow-ups", () => {
    const state = run(asking, answer(), result("next_question"), answer(), result("follow_up"));
    expect(reload(state)).toMatchObject({
      phase: "listening",
      questionIndex: 1,
      followUpsUsed: 1,
      examinerText: "Why?",
    });
  });

  it("sends again an answer that was not evaluated", () => {
    expect(reload(run(asking, answer())).phase).toBe("evaluating");
  });

  it("asks again for the report when the exam was over", () => {
    const state = run(asking, answer(), result("finish"), answer(), result("finish"));
    expect(reload(state).phase).toBe("reporting");
  });
});
