import { NextResponse } from "next/server";
import { z } from "zod";
import { askJSON, LLMError } from "@/lib/llm";

// Setup check: is the AI provider answering, and does the database table exist?
// Answers 404 unless DEBUG=true (section 10 of CLAUDE.md).
export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.DEBUG !== "true") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const [ai, database] = await Promise.all([checkAI(), checkDatabase()]);
  return NextResponse.json({ ai, model: process.env.LLM_MODEL ?? null, database });
}

async function checkAI(): Promise<string> {
  try {
    await askJSON(
      'You are a health check. Reply with this exact JSON: {"ok": true}',
      "ping",
      z.object({ ok: z.boolean() }),
    );
    return "ok";
  } catch (error) {
    return error instanceof LLMError ? error.code : "unknown";
  }
}

async function checkDatabase(): Promise<string> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return "off";
  try {
    const response = await fetch(`${url}/rest/v1/sessions?select=id&limit=1`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return "ok"; // visitors see an empty list, thanks to RLS
    const { code } = (await response.json()) as { code?: string };
    // 42501 = "permission denied": the table exists and is closed to visitors.
    if (code === "42501") return "ok";
    if (code === "PGRST205") return "table_missing";
    return response.status === 401 ? "wrong_key" : "error";
  } catch {
    return "unreachable";
  }
}
