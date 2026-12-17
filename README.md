# AI Viva

> **Rehearse your oral exam with an AI examiner.**
> _Entraîne-toi à l'oral avec un examinateur IA._ · _تدرّب على امتحانك الشفوي مع ممتحن ذكي._

AI Viva is a trilingual (Arabic / French / English) web app that lets students
rehearse oral exams and thesis defenses (soutenances) with an AI examiner,
grounded in their own course material.

Built for the **Ryze Hacks 2026** hackathon — theme: _AI in Education_.

![Home page](docs/screenshots/home-en.png)

| Ticket | Question | Report in Arabic for an exam in French |
|---|---|---|
| ![Ticket](docs/screenshots/ticket-fr.png) | ![Question](docs/screenshots/question-fr.png) | ![Report](docs/screenshots/report-ar.png) |

## Inspiration

I am a Mauritanian student in networks, systems and cybersecurity. Around me,
students study in Arabic and French, and many of our most important exams are
oral: thesis defenses (*soutenances*), oral exams, interviews. We revise by
silently re-reading our notes, and the first time we explain the subject out
loud is often the exam itself, sometimes in a second language. Nobody is
available to play the examiner every evening. AI Viva is that examiner.

## What it does

1. **Add your material:** upload a PDF, paste text, or pick one of three sample
   courses (no file needed to try the app).
2. **Get your ticket:** the app writes questions grounded in *your* material and
   gives you preparation time, like a real oral exam.
3. **Answer out loud:** the examiner speaks, listens, and asks up to two
   follow-up questions ("why?", "an example?") when an answer is incomplete.
   You can always edit the transcript, or type instead.
4. **Read your report:** a score, mastered and weak concepts, mistakes with
   corrections, and the exact pages to review. One button starts a new exam on
   your weak points.

The interface, the exam and the feedback each have their own language. For
example: interface in Arabic, exam in French, feedback in Arabic.

## How we built it

- **Next.js 16** (App Router) and **TypeScript** (strict), **Tailwind CSS v4**,
  **shadcn/ui**, **next-intl** with full right-to-left support.
- **unpdf** reads the PDF in the browser; the file is never uploaded.
- The exam is a **pure state machine** with unit tests. The model proposes the
  next step, the code enforces the rules.
- Three API routes (`plan`, `turn`, `report`) ask the model for JSON, and **zod**
  validates every answer.
- The score is computed in code, and page numbers that do not exist in the
  material are removed.
- The browser's **Web Speech API** handles the voice.

More in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Challenges

- **Backwards Arabic.** Some PDFs store Arabic letters from left to right, so
  extracted words came out reversed. We rebuild the reading order from the
  position of each letter, and keep Latin words and numbers intact.
- **Voice on Android.** Chrome on Android is known to repeat words in continuous
  recognition, so we chain short recognitions instead.
- **Trusting a model.** It can invent a page number or ask questions forever, so
  scoring, page references and follow-up limits live in code.

## Accomplishments

- A complete oral exam, from PDF to report, in three languages, including right
  to left.
- It works without an account.
- Feedback that points to a page instead of only saying "study more".

## What we learned

- Let the model judge meaning, and let the code enforce rules.
- Multilingual support is much more than translation: text direction, fonts,
  digits, voices and PDF extraction all change.

## What's next

- Jury mode for defenses, with three examiners taking turns.
- A "show this question in my feedback language" button.
- Answer timer and speaking-pace hints.
- More exam languages, and an installable app.

## Built with

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Base UI, lucide-react,
sonner, next-intl, unpdf, zod, openai (npm client), Web Speech API, Supabase
(optional accounts), Vitest, Vercel.

**AI model:** any OpenAI-compatible provider, chosen with environment variables
(see [`docs/PROVIDERS.md`](docs/PROVIDERS.md)). The demo uses OpenAI's open-weight
`gpt-oss-120b` model, served by Groq.

**AI coding assistant:** Claude Code.

## AI usage disclosure

Most of the code, translations and documentation was generated with an AI coding
assistant (Claude Code) under my direction. I defined the problem, the scope, the
rules and the architecture. The details are in
[`docs/AI_USAGE.md`](docs/AI_USAGE.md).

## Run locally

```bash
npm install                  # Node.js 20 or newer
cp .env.example .env.local   # then fill in your LLM provider values
npm run dev
```

Open http://localhost:3000 (it redirects to `/en`).

- `npm run lint` — lint
- `npm run build` — production build
- `npm test` — unit tests

## Environment variables

See [`.env.example`](.env.example). The LLM API key is **server-only** and must
never be committed or prefixed with `NEXT_PUBLIC_`.

| Variable | Purpose |
|---|---|
| `LLM_API_KEY` | API key for the OpenAI-compatible provider (server only) |
| `LLM_BASE_URL` | Base URL of the provider |
| `LLM_MODEL` | Main model (plan + report) |
| `LLM_MODEL_FAST` | Optional faster model for `/api/turn` |
| `MAX_MATERIAL_CHARS` | Cap on material characters sent to the model |
| `MAX_ANSWER_CHARS` | Cap on a single answer |
| `RATE_LIMIT_PER_HOUR` | Best-effort per-IP rate limit |
| `DEBUG` | `true` enables `/api/health` (checks the AI provider) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional: accounts and history sync. Leave empty to hide sign-in |

## Privacy

- No account needed. Exams are saved in the browser (`localStorage`) and can be
  deleted in one click.
- PDFs are read in the browser. Text excerpts and answers are sent to the AI
  provider.
- We never store audio. Speech recognition is done by the browser; some browsers,
  such as Chrome, use their own online service for it.
- If a student chooses to sign in, finished exams are also stored in Supabase,
  protected by Row Level Security.

## License

[MIT](LICENSE)
