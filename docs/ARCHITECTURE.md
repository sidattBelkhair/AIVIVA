# Architecture

```
Browser                                   Server (Next.js routes)      AI provider
-------                                   -----------------------      -----------
PDF / text / sample -> pages [p.N]
SetupPanel -> session in localStorage
ExamRoom (state machine)  -- /api/plan -->  concepts + questions   <->  LLM
  mic -> text -> answer   -- /api/turn -->  evaluation + next step <->  LLM
                          -- /api/report -> feedback + score       <->  LLM
ReportView <- localStorage
```

## The exam is a state machine

`lib/exam-machine.ts` is one pure function: `(state, action) -> new state`.

```
planning -> ticket -> asking -> listening -> reviewingAnswer -> evaluating
evaluating -> listening   (follow_up or clarify, at most 2 per question)
           -> asking      (next question)
           -> reporting -> done
any network step -> error -> retry the same step
```

`lib/use-exam.ts` connects it to the outside: it calls the API in the phases
`planning`, `evaluating` and `reporting`, and saves the session after each
change. `restoreState()` rebuilds the state from the saved session, so
reloading the page does not lose the exam.

## What the model decides, what the code decides

| Model | Code |
|---|---|
| Concepts, questions, expected points | Page numbers must exist (`lib/scoring.ts`) |
| Score 0-5 for one answer | Overall score: mean of the last score of each question |
| Proposes follow-up / next / finish | At most 2 follow-ups, finish only after the last question |
| Written feedback | Shape checked with zod, one retry if it is invalid |

## Files

| File | Role |
|---|---|
| `lib/schemas.ts` | Every data shape (zod); all types come from here |
| `lib/pdf.ts` | PDF to pages, `[p.N]` markers, page range, warnings |
| `lib/rtl.ts` | Puts backwards Arabic lines of some PDFs in reading order |
| `lib/prompts.ts` | The three prompts; material and answers are marked as data |
| `lib/llm.ts` | `askJSON()`: call, parse, validate, retry once |
| `lib/api-server.ts` | Rate limit, size and shape checks, error codes |
| `lib/storage.ts` | Versioned `localStorage`, 10 sessions at most |
| `lib/sync.ts` | Optional Supabase copy for signed-in students |
| `lib/use-dictation.ts`, `lib/use-speaker.ts` | Voice in and out |

## Security

- The API key is only read on the server.
- Every request is validated with zod and limited in size and in number. The
  rate limit is per server instance, so the provider's spending limit is still
  needed.
- Model output is rendered as plain text, never as HTML.
- Course material and answers are never logged, only error codes.
- `/api/health` answers 404 unless `DEBUG=true`.
