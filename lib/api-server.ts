import { NextResponse } from "next/server";
import type { z } from "zod";
import { LLMError } from "@/lib/llm";
import { allowRequest } from "@/lib/rate-limit";

// Shared wrapper of the three API routes: rate limit, validation, errors.
// Errors are sent as codes; the browser translates them (messages: errors.*).

export class ApiError extends Error {
  constructor(
    public code: string,
    public status: number,
  ) {
    super(code);
  }
}

/** Reads a positive number from an env var, with a default. */
export function envNumber(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

const MAX_BODY_CHARS = 400_000;

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  return forwarded || "local";
}

export async function handlePost<T>(
  request: Request,
  schema: z.ZodType<T>,
  run: (body: T) => Promise<unknown>,
): Promise<NextResponse> {
  try {
    if (!allowRequest(clientIp(request), envNumber("RATE_LIMIT_PER_HOUR", 60))) {
      throw new ApiError("rate_limited", 429);
    }
    const raw = await request.text();
    if (raw.length > MAX_BODY_CHARS) throw new ApiError("too_long", 413);

    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      throw new ApiError("invalid_request", 400);
    }
    const body = schema.safeParse(json);
    if (!body.success) throw new ApiError("invalid_request", 400);

    return NextResponse.json(await run(body.data));
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.code }, { status: error.status });
    }
    const code = error instanceof LLMError ? error.code : "unknown";
    // Log the code only, never the course material or the answers.
    console.error(`[api] ${new URL(request.url).pathname}: ${code}`);
    return NextResponse.json({ error: code }, { status: 502 });
  }
}
