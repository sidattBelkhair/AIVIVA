import type { z } from "zod";

/** Error whose code is a key of "errors" in the message files. */
export class ClientApiError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

/** POSTs JSON to one of our routes and validates the answer. */
export async function postJSON<T>(
  url: string,
  body: unknown,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    throw new ClientApiError("network");
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const code = (data as { error?: unknown } | null)?.error;
    throw new ClientApiError(typeof code === "string" ? code : "unknown");
  }
  const parsed = schema.safeParse(data);
  if (!parsed.success) throw new ClientApiError("invalid_output");
  return parsed.data;
}
