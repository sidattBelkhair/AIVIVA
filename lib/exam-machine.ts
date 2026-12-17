import { MAX_FOLLOW_UPS } from "@/lib/config";
import type {
  NextAction,
  Plan,
  Question,
  Report,
  Session,
  Turn,
  TurnResult,
} from "@/lib/schemas";

// The exam as a pure state machine: (state, action) -> new state.
// No fetch, no timers, no clock here, so every transition is easy to test.
//
// planning -> ticket -> asking -> listening -> reviewingAnswer -> evaluating
// evaluating -> listening (follow_up / clarify) | asking (next) | reporting
// reporting -> done. Any network step can go to "error" and be retried.
// ("setup" is the home page: it creates the session the machine starts from.)

export type Phase =
  | "planning"
  | "ticket"
  | "asking" //          a new question has just been asked
  | "listening" //       the student is answering
  | "reviewingAnswer" // the transcript can be edited before sending
  | "evaluating"
  | "reporting"
  | "done"
  | "error";

export type ExamState = {
  phase: Phase;
  plan?: Plan;
  turns: Turn[];
  questionIndex: number;
  followUpsUsed: number;
  /** What the examiner said last (shown as text and spoken). */
  examinerText: string;
  report?: Report;
  error?: { code: string; from: Phase };
};

export type ExamAction =
  | { type: "PLAN_READY"; plan: Plan }
  | { type: "START_QUESTIONS"; at: string }
  | { type: "BEGIN_ANSWER" }
  | { type: "ANSWER_READY" }
  | { type: "SUBMIT"; answer: string; at: string }
  | { type: "TURN_RESULT"; result: TurnResult; at: string }
  | { type: "REPORT_READY"; report: Report }
  | { type: "FAIL"; code: string }
  | { type: "RETRY" };

export function currentQuestion(state: ExamState): Question | undefined {
  return state.plan?.questions[state.questionIndex];
}

export function isLastQuestion(state: ExamState): boolean {
  return state.questionIndex >= (state.plan?.questions.length ?? 0) - 1;
}

/**
 * The model proposes the next action, the code has the last word:
 * never more than 2 follow-ups, and "finish" only on the last question.
 */
export function enforceNextAction(
  proposed: NextAction,
  followUpsUsed: number,
  isLast: boolean,
): NextAction {
  const wantsMore = proposed === "follow_up" || proposed === "clarify";
  if (wantsMore && followUpsUsed < MAX_FOLLOW_UPS) return proposed;
  return isLast ? "finish" : "next_question";
}

/** Rebuilds the state from a saved session, so a page reload loses nothing. */
export function restoreState(session: Session): ExamState {
  const { plan, turns, report } = session;
  const base = { plan, turns, questionIndex: 0, followUpsUsed: 0, examinerText: "" };
  if (report) return { ...base, phase: "done", report };
  if (!plan) return { ...base, phase: "planning" };

  const last = turns.at(-1);
  if (!last) return { ...base, phase: "ticket" };

  const questionIndex = Math.max(
    0,
    plan.questions.findIndex((q) => q.id === last.questionId),
  );
  // First examiner turn = the question itself, the others are follow-ups.
  const examinerTurns = turns.filter(
    (t) => t.role === "examiner" && t.questionId === last.questionId,
  );
  const state = {
    ...base,
    questionIndex,
    followUpsUsed: Math.max(0, examinerTurns.length - 1),
    examinerText: examinerTurns.at(-1)?.text ?? "",
  };
  if (last.role === "examiner") return { ...state, phase: "listening" };
  // An evaluated student turn with nothing after it: the exam was over.
  return { ...state, phase: last.evaluation ? "reporting" : "evaluating" };
}

export function examReducer(state: ExamState, action: ExamAction): ExamState {
  switch (action.type) {
    case "PLAN_READY":
      if (state.phase !== "planning") return state;
      return { ...state, phase: "ticket", plan: action.plan };

    case "START_QUESTIONS": {
      const question = currentQuestion(state);
      if (state.phase !== "ticket" || !question) return state;
      return {
        ...state,
        phase: "asking",
        examinerText: question.text,
        turns: [examinerTurn(question, question.text, action.at)],
      };
    }

    case "BEGIN_ANSWER":
      return canAnswer(state) ? { ...state, phase: "listening" } : state;

    case "ANSWER_READY":
      if (state.phase === "reviewingAnswer") return state; // typing continues
      return canAnswer(state) ? { ...state, phase: "reviewingAnswer" } : state;

    case "SUBMIT": {
      const question = currentQuestion(state);
      const answer = action.answer.trim();
      if (!canAnswer(state) || !question || !answer) return state;
      return {
        ...state,
        phase: "evaluating",
        turns: [
          ...state.turns,
          { questionId: question.id, role: "student", text: answer, at: action.at },
        ],
      };
    }

    case "TURN_RESULT":
      return state.phase === "evaluating" ? applyTurn(state, action) : state;

    case "REPORT_READY":
      if (state.phase !== "reporting") return state;
      return { ...state, phase: "done", report: action.report };

    case "FAIL":
      return {
        ...state,
        phase: "error",
        error: { code: action.code, from: state.phase },
      };

    case "RETRY":
      if (state.phase !== "error" || !state.error) return state;
      return { ...state, phase: state.error.from, error: undefined };
  }
}

function canAnswer(state: ExamState): boolean {
  return ["asking", "listening", "reviewingAnswer"].includes(state.phase);
}

function examinerTurn(question: Question, text: string, at: string): Turn {
  return { questionId: question.id, role: "examiner", text, at };
}

function applyTurn(
  state: ExamState,
  { result, at }: { result: TurnResult; at: string },
): ExamState {
  const question = currentQuestion(state);
  if (!question || !state.plan) return state;

  // Attach the evaluation to the answer that was just graded.
  const turns = state.turns.map((turn, i) =>
    i === state.turns.length - 1 ? { ...turn, evaluation: result.evaluation } : turn,
  );
  const next = enforceNextAction(
    result.nextAction,
    state.followUpsUsed,
    isLastQuestion(state),
  );

  if (next === "finish") {
    return { ...state, phase: "reporting", turns, examinerText: result.examinerSays };
  }
  if (next === "next_question") {
    const nextQuestion = state.plan.questions[state.questionIndex + 1];
    const text = `${result.examinerSays} ${nextQuestion.text}`.trim();
    return {
      ...state,
      phase: "asking",
      questionIndex: state.questionIndex + 1,
      followUpsUsed: 0,
      examinerText: text,
      turns: [...turns, examinerTurn(nextQuestion, text, at)],
    };
  }
  // follow_up or clarify: same question, one more follow-up used.
  return {
    ...state,
    phase: "listening",
    followUpsUsed: state.followUpsUsed + 1,
    examinerText: result.examinerSays,
    turns: [...turns, examinerTurn(question, result.examinerSays, at)],
  };
}
