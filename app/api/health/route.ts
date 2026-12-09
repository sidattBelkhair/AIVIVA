import { NextResponse } from "next/server";
import { z } from "zod";
import { askJSON, LLMError } from "@/lib/llm";

// Debug-only health check: calls the model once to confirm the provider works.
// Disabled in every environment unless DEBUG=true (section 10 of CLAUDE.md).
export async function GET() {
  if (process.env.DEBUG !== "true") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const schema = z.object({ ok: z.boolean() });

  try {
    const data = await askJSON(
      'You are a health check. Reply with this exact JSON: {"ok": true}',
      "ping",
      schema,
    );
    return NextResponse.json({
      status: "ok",
      model: process.env.LLM_MODEL ?? null,
      data,
    });
  } catch (error) {
    // Never log the model content; only the error code.
    const code = error instanceof LLMError ? error.code : "unknown";
    return NextResponse.json({ status: "error", code }, { status: 500 });
  }
}
