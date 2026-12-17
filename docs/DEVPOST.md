# AI Viva

**Tagline:** Rehearse your oral exam with an AI examiner.

## Inspiration

In Mauritania, students study in Arabic and French, and many important exams are
oral: thesis defenses, oral exams, interviews. Most of us prepare by re-reading
notes in silence. The first time we explain the subject out loud is often the
exam itself, sometimes in a second language. Nobody is available every evening to
ask "why?" or "give me an example". I built AI Viva to be that examiner.

## What it does

You add your own course (a PDF, pasted text, or a built-in sample) and AI Viva
prepares an exam ticket from it. The examiner asks questions out loud, listens to
your answers, and asks up to two follow-up questions when something is missing.

At the end you get a report: a score, your mastered and weak concepts, your
mistakes with corrections, and the exact pages to review. One button starts a new
exam on your weak points.

The interface, the exam and the feedback each have their own language: Arabic,
French or English. A student can take an exam in French and read the feedback in
Arabic.

**Try it in 10 seconds:** open the demo, keep the sample course, press "Start the
exam". No account needed. Use Chrome for voice, or type your answers.

## How I built it

Next.js and TypeScript, with Tailwind CSS, shadcn/ui and next-intl. The PDF is
read in the browser and never uploaded; only text excerpts go to the AI. The exam
is a state machine with unit tests. The model suggests what to do next, but the
code enforces the rules: it limits follow-ups, computes the score and removes page
numbers that do not exist. Voice uses the browser's Web Speech API. Supabase
provides optional accounts and history sync.

## Challenges I ran into

- Some Arabic PDFs store their letters from left to right, so the extracted words
  came out backwards. The app rebuilds the reading order from letter positions.
- A smaller model ignored the feedback language. I moved to a larger one and made
  the language rule explicit.
- Students mix languages, so the examiner grades the content, not the language.

## Accomplishments that I'm proud of

A complete oral exam, from PDF to report, in three languages with full
right-to-left support, and feedback that points to a page instead of only saying
"study more".

## What I learned

Let the model judge meaning, and let the code enforce rules. Supporting Arabic is
much more than translation: direction, fonts, voices and PDFs all change.

## What's next

Jury mode with three examiners for thesis defenses, an answer timer, and more exam
languages.

## Built with

next.js, react, typescript, tailwindcss, shadcn/ui, next-intl, unpdf, zod,
web-speech-api, groq, gpt-oss-120b, supabase, vitest, vercel

**AI disclosure:** most of the code, translations and documentation was generated
with Claude Code (Anthropic) under my direction. Details: `docs/AI_USAGE.md`.
