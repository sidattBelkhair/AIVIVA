"use client";

import { useEffect, useReducer, useState } from "react";
import { ClientApiError, postJSON } from "@/lib/api-client";
import { MAX_ANSWER_CHARS, MAX_EXCERPT_CHARS } from "@/lib/config";
import {
  currentQuestion,
  examReducer,
  isLastQuestion,
  restoreState,
  type ExamAction,
  type ExamState,
} from "@/lib/exam-machine";
import { buildExcerpt, withMarkers } from "@/lib/pdf";
import {
  Plan,
  Session,
  TurnResult,
  type MaterialPage,
  type PlanRequest,
  type ReportRequest,
  type TurnRequest,
} from "@/lib/schemas";
import { saveSessions } from "@/lib/storage";
import { pushSession } from "@/lib/sync";

const ReportSchema = Session.shape.report.unwrap();
const now = () => new Date().toISOString();

/**
 * Connects the pure state machine to the outside world:
 * - calls the API when the phase is planning, evaluating or reporting;
 * - saves the session in localStorage after every change.
 */
export function useExam(initialSession: Session, pages: MaterialPage[]) {
  // The machine owns the session from now on, so we freeze the first value.
  const [session] = useState(initialSession);
  const [state, dispatch] = useReducer(examReducer, session, restoreState);

  useEffect(() => {
    const controller = new AbortController();
    runPhase(state, session, pages, controller.signal)
      .then((action) => {
        if (action && !controller.signal.aborted) dispatch(action);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        const code = error instanceof ClientApiError ? error.code : "unknown";
        dispatch({ type: "FAIL", code });
      });
    return () => controller.abort();
  }, [state, session, pages]);

  useEffect(() => {
    const { plan, turns, report } = state;
    const updated = { ...session, plan, turns, report };
    saveSessions([updated]);
    // Cloud copy for signed-in users only; a failure must not block the report.
    if (report) pushSession(updated).catch(() => {});
  }, [state, session]);

  return {
    state,
    startQuestions: () => dispatch({ type: "START_QUESTIONS", at: now() }),
    beginAnswer: () => dispatch({ type: "BEGIN_ANSWER" }),
    answerReady: () => dispatch({ type: "ANSWER_READY" }),
    submit: (answer: string) =>
      dispatch({ type: "SUBMIT", answer: answer.slice(0, MAX_ANSWER_CHARS), at: now() }),
    retry: () => dispatch({ type: "RETRY" }),
  };
}

/** Does the network call of a phase and returns the action it leads to. */
async function runPhase(
  state: ExamState,
  session: Session,
  pages: MaterialPage[],
  signal: AbortSignal,
): Promise<ExamAction | null> {
  const { settings } = session;
  const { examLang, feedbackLang } = settings;

  if (state.phase === "planning") {
    const body: PlanRequest = {
      material: withMarkers(pages),
      pageNumbers: pages.map((p) => p.page),
      examLang,
      feedbackLang,
      mode: settings.mode,
      difficulty: settings.difficulty,
      questionCount: settings.questionCount,
      focusQuestions: session.focusQuestions,
    };
    return { type: "PLAN_READY", plan: await postJSON("/api/plan", body, Plan, signal) };
  }

  const question = currentQuestion(state);
  if (state.phase === "evaluating" && state.plan && question) {
    const ofQuestion = state.turns.filter((t) => t.questionId === question.id);
    const body: TurnRequest = {
      question,
      conceptNames: state.plan.concepts
        .filter((c) => question.conceptIds.includes(c.id))
        .map((c) => c.name.slice(0, 300)),
      excerpt: buildExcerpt(pages, question.pages, MAX_EXCERPT_CHARS),
      examLang,
      feedbackLang,
      persona: settings.persona,
      history: ofQuestion.slice(0, -1).map(({ role, text }) => ({ role, text })),
      answer: ofQuestion.at(-1)?.text ?? "",
      followUpsUsed: state.followUpsUsed,
      isLastQuestion: isLastQuestion(state),
    };
    const result = await postJSON("/api/turn", body, TurnResult, signal);
    return { type: "TURN_RESULT", result, at: now() };
  }

  if (state.phase === "reporting" && state.plan) {
    const body: ReportRequest = {
      plan: state.plan,
      turns: state.turns,
      examLang,
      feedbackLang,
    };
    const report = await postJSON("/api/report", body, ReportSchema, signal);
    return { type: "REPORT_READY", report };
  }
  return null;
}
