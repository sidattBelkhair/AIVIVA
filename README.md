# AI Viva

> **Rehearse your oral exam with an AI examiner.**
> _Entraîne-toi à l'oral avec un examinateur IA._ · _تدرّب على امتحانك الشفوي مع ممتحن ذكي._

AI Viva is a trilingual (Arabic / French / English) web app that lets students
rehearse oral exams and thesis defenses (soutenances) with an AI examiner,
grounded in their own course material.

Built for the **Ryze Hacks 2026** hackathon — theme: _AI in Education_.

> This README is a skeleton filled in during Phase 6. Sections marked _TODO_
> will be completed as the project is built.

## Inspiration

_TODO (my story as a Mauritanian student — I will edit this)._

## What it does

- Upload a course PDF (parsed in the browser), paste text, or pick a built-in
  sample course.
- The app builds an exam "ticket" grounded in the material.
- An AI examiner asks questions by voice, asks follow-up questions when an
  answer is incomplete, and ends with a report: mastered and weak concepts,
  mistakes with corrections, and the exact pages to review.
- Three independent language settings: UI, exam and feedback language.

## How we built it

- **Next.js 16** (App Router) + **TypeScript** (strict)
- **Tailwind CSS v4** + **shadcn/ui** + **lucide-react**
- **next-intl** for ar / fr / en and RTL
- **unpdf** for client-side PDF text extraction
- **Web Speech API** for speech-to-text and text-to-speech
- **openai** package pointed at an OpenAI-compatible provider
- **zod** for all schemas · **Vitest** for unit tests · deployed on **Vercel**

## Challenges

_TODO._

## Accomplishments

_TODO._

## What we learned

_TODO._

## What's next

_TODO._

## Built with

Next.js, TypeScript, Tailwind CSS, shadcn/ui, lucide-react, next-intl, unpdf,
Web Speech API, openai, zod, Vitest, Vercel.
**AI coding assistant:** Claude Code.

## AI usage disclosure

An AI coding assistant (Claude Code) was used to help build this project. Its
use is logged phase by phase in [`docs/AI_USAGE.md`](docs/AI_USAGE.md). I
understand the code and can explain every file.

## Run locally

```bash
npm install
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
| `DEBUG` | Enables `/api/health` |

## Privacy

No account, no stored audio. PDFs are parsed in the browser; only text excerpts
are sent to the AI provider. All session data lives in `localStorage` and can be
deleted from the app.

## License

MIT
