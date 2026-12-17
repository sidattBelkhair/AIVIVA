import OpenAI from "openai";
import { z } from "zod";

// A typed error the API layer can translate for the UI.
export class LLMError extends Error {
  code: 
    | "not_configured"
    | "invalid_output"
    | "provider_busy"
    | "too_long"
    | "provider_error";
  constructor(code: LLMError["code"], message: string) {
    super(message);
    this.name = "LLMError";
    this.code = code;
  }
}

// The client is created lazily so the app can build and run pages that do not
// call the model even when no key is configured.
function getClient(): OpenAI {
  const apiKey = process.env.LLM_API_KEY;
  const baseURL = process.env.LLM_BASE_URL;
  if (!apiKey || !baseURL) {
    throw new LLMError("not_configured", "LLM_API_KEY or LLM_BASE_URL is missing");
  }
  return new OpenAI({ apiKey, baseURL, timeout: 40_000, maxRetries: 1 });
}

/** Model for /api/turn: the fast one if set, otherwise the main one. */
export function fastModel(): string | undefined {
  return process.env.LLM_MODEL_FAST || process.env.LLM_MODEL;
}

// Pull the first {...} block out of a text answer, for providers that wrap
// JSON in prose when response_format is not supported.
function extractJsonBlock(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return text;
  return text.slice(start, end + 1);
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

type ChatMessage = { role: "system" | "user"; content: string };

/**
 * Ask the model for JSON, validate it with a zod schema, and retry once on
 * invalid output. If the provider rejects response_format, fall back to
 * prompt-only JSON and extract the first {...} block.
 */
export async function askJSON<T>(
  system: string,
  user: string,
  schema: z.ZodType<T>,
  model?: string,
): Promise<T> {
  const client = getClient();
  const useModel = model || process.env.LLM_MODEL;
  if (!useModel) {
    throw new LLMError("not_configured", "LLM_MODEL is missing");
  }

  const messages: ChatMessage[] = [
    { role: "system", content: system },
    { role: "user", content: user },
  ];

  let useResponseFormat = true;

  for (let attempt = 0; attempt < 2; attempt++) {
    let content = "";
    try {
      const res = await client.chat.completions.create({
        model: useModel,
        ...(useResponseFormat
          ? { response_format: { type: "json_object" as const } }
          : {}),
        messages,
      });
      content = res.choices[0]?.message?.content ?? "";
    } catch (error) {
      const status = error instanceof OpenAI.APIError ? error.status : undefined;
      if (status === 429) {
        throw new LLMError("provider_busy", "The provider quota is reached");
      }
      if (status === 413) {
        throw new LLMError("too_long", "The request is too big for this model");
      }
      // 400/422: the provider may not support response_format. Retry without.
      if (useResponseFormat && (status === 400 || status === 422)) {
        useResponseFormat = false;
        attempt--; // this does not count as a validation attempt
        continue;
      }
      throw new LLMError("provider_error", "The model provider request failed");
    }

    const raw = safeJsonParse(extractJsonBlock(content));
    const parsed = schema.safeParse(raw);
    if (parsed.success) return parsed.data;
    if (attempt === 0) {
      messages.push({
        role: "user",
        content:
          "Your previous reply was not valid. Return only one JSON object with exactly the requested shape.",
      });
    }
  }

  throw new LLMError("invalid_output", "Model returned invalid JSON");
}
