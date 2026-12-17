import { z } from "zod";

// Single source of truth: every type of the app is inferred from these schemas.

export const Lang = z.enum(["ar", "fr", "en"]);
export const Mode = z.enum(["ticket", "defense", "drill"]);
export const Persona = z.enum(["strict", "friendly", "technical"]);
export const Difficulty = z.enum(["easy", "normal", "hard"]);
export type Lang = z.infer<typeof Lang>;
export type Mode = z.infer<typeof Mode>;
export type Persona = z.infer<typeof Persona>;
export type Difficulty = z.infer<typeof Difficulty>;

const Page = z.number().int().positive();

/** A list the model may overfill: keep the first items instead of failing. */
const firstItems = <T extends z.ZodType>(item: T, max: number, min = 0) =>
  z
    .array(item)
    .min(min)
    .transform((items) => items.slice(0, max));

// ---------- Plan ----------

export const Concept = z.object({
  id: z.string(),
  name: z.string(),
  summary: z.string(),
  pages: z.array(Page),
});
export type Concept = z.infer<typeof Concept>;

export const Question = z.object({
  id: z.string(),
  text: z.string().min(1),
  conceptIds: z.array(z.string()),
  pages: z.array(Page),
  expectedPoints: firstItems(z.string(), 6, 2),
});
export type Question = z.infer<typeof Question>;

export const Plan = z.object({
  concepts: firstItems(Concept, 12, 3),
  questions: firstItems(Question, 6, 1),
});
export type Plan = z.infer<typeof Plan>;

export const PlanResponse = z.union([
  Plan,
  z.object({ error: z.literal("insufficient_material") }),
]);

// ---------- Turn ----------

export const Evaluation = z.object({
  score: z.number().min(0).max(5),
  covered: z.array(z.string()),
  missing: z.array(z.string()),
  errors: z.array(
    z.object({
      claim: z.string(),
      correction: z.string(),
      page: Page.nullable(),
    }),
  ),
  comment: z.string(),
});
export type Evaluation = z.infer<typeof Evaluation>;

export const NextAction = z.enum([
  "follow_up",
  "clarify",
  "next_question",
  "finish",
]);
export type NextAction = z.infer<typeof NextAction>;

export const TurnResult = z.object({
  evaluation: Evaluation,
  nextAction: NextAction,
  examinerSays: z.string(),
});
export type TurnResult = z.infer<typeof TurnResult>;

// ---------- Report ----------

export const Level = z.enum(["strong", "medium", "weak"]);
export type Level = z.infer<typeof Level>;

/** What the model writes. overallScore is computed in code (lib/scoring.ts). */
export const ReportAI = z.object({
  perQuestion: z.array(z.object({ questionId: z.string(), summary: z.string() })),
  concepts: z.array(
    z.object({ conceptId: z.string(), level: Level, pages: z.array(Page) }),
  ),
  strengths: firstItems(z.string(), 4),
  improvements: firstItems(z.string(), 4),
  reviewPlan: z.array(z.object({ pages: z.array(Page), why: z.string() })),
  retryQuestions: firstItems(z.string(), 4),
});
export type ReportAI = z.infer<typeof ReportAI>;
export type Report = ReportAI & { overallScore: number };

// ---------- Session (stored in the browser) ----------

export const Settings = z.object({
  mode: Mode,
  examLang: Lang,
  feedbackLang: Lang,
  persona: Persona,
  difficulty: Difficulty,
  questionCount: z.number().int().min(1).max(6),
  prepMinutes: z.number().int().min(0).max(3),
});
export type Settings = z.infer<typeof Settings>;

export const Turn = z.object({
  questionId: z.string(),
  role: z.enum(["examiner", "student"]),
  text: z.string(),
  evaluation: Evaluation.optional(),
  at: z.string(),
});
export type Turn = z.infer<typeof Turn>;

export const Session = z.object({
  id: z.string(),
  createdAt: z.string(),
  source: z.object({
    kind: z.enum(["pdf", "text", "sample"]),
    name: z.string(),
  }),
  settings: Settings,
  /** Set when the session was started with "Practice my weak points". */
  focusQuestions: z.array(z.string()).optional(),
  plan: Plan.optional(),
  turns: z.array(Turn),
  report: ReportAI.extend({ overallScore: z.number() }).optional(),
});
export type Session = z.infer<typeof Session>;

/** One page of course material. */
export const MaterialPage = z.object({ page: Page, text: z.string() });
export type MaterialPage = z.infer<typeof MaterialPage>;

// ---------- API request bodies ----------

export const PlanRequest = z.object({
  material: z.string().min(1),
  pageNumbers: z.array(Page).min(1).max(1000),
  examLang: Lang,
  feedbackLang: Lang,
  mode: Mode,
  difficulty: Difficulty,
  questionCount: z.number().int().min(1).max(6),
  focusQuestions: z.array(z.string().max(1000)).max(4).optional(),
});
export type PlanRequest = z.infer<typeof PlanRequest>;

export const TurnRequest = z.object({
  question: Question,
  conceptNames: z.array(z.string().max(300)).max(12),
  excerpt: z.string(),
  examLang: Lang,
  feedbackLang: Lang,
  persona: Persona,
  history: z
    .array(z.object({ role: z.enum(["examiner", "student"]), text: z.string().max(5000) }))
    .max(10),
  answer: z.string().trim().min(1),
  followUpsUsed: z.number().int().min(0).max(2),
  isLastQuestion: z.boolean(),
});
export type TurnRequest = z.infer<typeof TurnRequest>;

export const ReportRequest = z.object({
  plan: Plan,
  turns: z.array(Turn).min(1).max(40),
  examLang: Lang,
  feedbackLang: Lang,
});
export type ReportRequest = z.infer<typeof ReportRequest>;
