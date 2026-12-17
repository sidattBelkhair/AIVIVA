import type { Plan, Session, TurnResult } from "@/lib/schemas";

export const plan: Plan = {
  concepts: [
    { id: "c1", name: "TCP", summary: "Reliable transport", pages: [1, 2] },
    { id: "c2", name: "UDP", summary: "Fast transport", pages: [2] },
    { id: "c3", name: "SYN flood", summary: "An attack", pages: [3] },
  ],
  questions: [
    { id: "q1", text: "Explain TCP.", conceptIds: ["c1"], pages: [1], expectedPoints: ["a", "b"] },
    { id: "q2", text: "Explain UDP.", conceptIds: ["c2"], pages: [2], expectedPoints: ["a", "b"] },
  ],
};

export function turnResult(
  nextAction: TurnResult["nextAction"],
  score = 3,
  examinerSays = "Why?",
): TurnResult {
  return {
    evaluation: { score, covered: [], missing: [], errors: [], comment: "ok" },
    nextAction,
    examinerSays,
  };
}

export const session: Session = {
  id: "s1",
  createdAt: "2026-12-17T10:00:00.000Z",
  source: { kind: "sample", name: "Sample" },
  settings: {
    mode: "ticket",
    examLang: "fr",
    feedbackLang: "ar",
    persona: "strict",
    difficulty: "normal",
    questionCount: 2,
    prepMinutes: 0,
  },
  turns: [],
};
