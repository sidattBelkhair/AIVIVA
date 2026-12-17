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

## 1. Google Gemini — for longer PDFs (not tested with this app yet)

Key: https://aistudio.google.com → Get API key.

```
LLM_API_KEY=<your Google AI Studio key>
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
LLM_MODEL=gemini-3.5-flash-lite
LLM_MODEL_FAST=gemini-3.5-flash-lite
```

- `gemini-2.5-flash` was shut down on Dec 1, 2026; `gemini-3.5-flash-lite` is
  the replacement recommended on https://aistudio.google.com/docs/deprecations
- Check your free quota in AI Studio before sharing the demo link: one exam
  makes about 5 to 11 requests.
- Privacy: on a free tier the provider may use prompts to improve its products.

## 2. Groq — used and tested for the demo

Key: https://console.groq.com → API Keys.

```
LLM_API_KEY=<your Groq key>
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_MODEL=openai/gpt-oss-120b
LLM_MODEL_FAST=openai/gpt-oss-120b
MAX_MATERIAL_CHARS=12000
```

- The free plan allows about 8,000 tokens per minute, so a long PDF must be cut:
  that is why `MAX_MATERIAL_CHARS` is lower here. Your exact limits:
  https://console.groq.com/settings/limits
- In our tests `gpt-oss-20b` often ignored the feedback language, so the bigger
  model is used for every route.
- The Llama 3.1 / 3.3 models were retired on Aug 16, 2026. Current list:
  https://console.groq.com/docs/models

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
  unset).
