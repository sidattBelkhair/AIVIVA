// Best-effort limiter, in memory: each server instance has its own counters
// and they reset on restart. Enough to stop accidental loops and casual abuse;
// the real cost protection is the spending limit at the LLM provider.

const HOUR = 60 * 60 * 1000;
const MAX_TRACKED = 5000;
const hits = new Map<string, { count: number; resetAt: number }>();

/** Returns true when this key may make one more request. */
export function allowRequest(key: string, limit: number, now = Date.now()): boolean {
  if (hits.size > MAX_TRACKED) {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    if (hits.size > MAX_TRACKED) hits.clear(); // never grow without bound
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + HOUR });
    return true;
  }
  entry.count++;
  return entry.count <= limit;
}
