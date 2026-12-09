# LLM providers — switch with env vars only

AI Viva talks to the model through the **OpenAI-compatible** API (`openai`
package + `LLM_BASE_URL`). So you can switch provider by editing **only**
`.env.local` — **no code change**. `lib/llm.ts` asks for JSON and, if a provider
rejects `response_format`, falls back to prompt-only JSON, so it works across
providers.

Pick one block below, paste it into `.env.local`, restart `npm run dev`.

> `.env.local` is never committed (`.gitignore`). Never put a real key in
> `.env.example` or anywhere in git.

---

## 1. Groq — free, very fast (good fr/en, weaker Arabic)

Key: https://console.groq.com → API Keys.

```
LLM_API_KEY=<your Groq key>
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_MODEL=llama-3.3-70b-versatile
LLM_MODEL_FAST=llama-3.1-8b-instant
```

- Free tier is **ongoing** (not a time trial); limited by rate limits, no card.
- Best for development and the fr/en demo. Check current model names at
  https://console.groq.com/docs/models

## 2. Google Gemini — free, good Arabic & French

Key: https://aistudio.google.com → Get API key.

```
LLM_API_KEY=<your Google AI Studio key>
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
LLM_MODEL=gemini-2.5-flash
LLM_MODEL_FAST=gemini-2.5-flash
```

- Free tier, strong in Arabic and French (good for the real audience).
- Privacy note: on the free tier Google may use prompts to improve products.
  We only send course-text excerpts, never personal data — fine for the demo.
- Verify the current "flash" model name in AI Studio.

## 3. Claude (Anthropic) — paid, best Arabic quality, very cheap per use

Key: https://platform.claude.com (a **Console** account — separate from a
claude.ai subscription; add prepaid credits and set a **spending limit**).

```
LLM_API_KEY=<your Anthropic API key>
LLM_BASE_URL=https://api.anthropic.com/v1/
LLM_MODEL=claude-sonnet-5-5
LLM_MODEL_FAST=claude-haiku-5-5
```

- Excellent in Arabic and French. Cost is tiny: with Haiku ≈ 1 cent per full
  exam (~$10 per 1000 exams). The `/v1/` suffix is required (the OpenAI SDK
  appends `/chat/completions`).
- This OpenAI-compatibility layer is great for testing. Its limits: no prompt
  caching, no thinking output. For production we can later add Anthropic's
  **native SDK** path for best integration.

---

## Which model does each route use?

- `LLM_MODEL` → `/api/plan` and `/api/report` (quality matters).
- `LLM_MODEL_FAST` → `/api/turn` (speed matters; falls back to `LLM_MODEL` if
  unset). Wired in Phase 2.

## Recommended path

1. **Now:** Groq (free) for development.
2. **Before the demo:** switch to Gemini or Claude to check Arabic quality.
3. **Real production:** Claude Haiku 5.5 — best Arabic for ~$10 per 1000 exams.
