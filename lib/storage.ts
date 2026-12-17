import { z } from "zod";
import { MAX_SESSIONS } from "@/lib/config";
import { MaterialPage, Session, type Settings } from "@/lib/schemas";

// Versioned localStorage store. History keeps settings, plan, turns and report.
// Page texts are big, so they are kept for the ACTIVE session only.

const SESSIONS_KEY = "aiviva:v1:sessions";
const ACTIVE_KEY = "aiviva:v1:active";

const Active = z.object({ sessionId: z.string(), pages: z.array(MaterialPage) });
export type Active = z.infer<typeof Active>;

const EMPTY: Session[] = [];
const listeners = new Set<() => void>();

// React's useSyncExternalStore needs the same object back while nothing
// changed, so we remember the last parsed value for each raw string.
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    // Storage blocked by the browser: behave as if it was empty.
  }
  const cached = cache.get(key);
  if (cached && cached.raw === raw) return cached.value as T;

  let value = fallback;
  if (raw) {
    try {
      value = schema.parse(JSON.parse(raw));
    } catch {
      // Corrupted or old data: ignore it.
    }
  }
  cache.set(key, { raw, value });
  return value;
}

/** Returns false when the browser refuses (storage full or blocked). */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  } finally {
    notify();
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener); // changes from other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function getSessions(): Session[] {
  return read(SESSIONS_KEY, z.array(Session), EMPTY);
}

export function getActive(): Active | null {
  return read<Active | null>(ACTIVE_KEY, Active, null);
}

/** Adds or updates sessions, newest first, 10 at most. */
export function mergeSessions(current: Session[], incoming: Session[]): Session[] {
  const byId = new Map(current.map((s) => [s.id, s]));
  for (const session of incoming) byId.set(session.id, session);
  return [...byId.values()]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, MAX_SESSIONS);
}

export function saveSessions(incoming: Session[]): boolean {
  return write(SESSIONS_KEY, mergeSessions(getSessions(), incoming));
}

/** Creates a session, makes it the active one and drops unfinished ones. */
export function startSession(input: {
  source: Session["source"];
  settings: Settings;
  pages: MaterialPage[];
  focusQuestions?: string[];
}): boolean {
  const { pages, ...rest } = input;
  const session: Session = {
    ...rest,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    turns: [],
  };
  const finished = getSessions().filter((s) => s.report);
  const savedActive = write(ACTIVE_KEY, { sessionId: session.id, pages });
  return savedActive && write(SESSIONS_KEY, mergeSessions(finished, [session]));
}

export function deleteAllData() {
  try {
    localStorage.removeItem(SESSIONS_KEY);
    localStorage.removeItem(ACTIVE_KEY);
  } catch {
    // Nothing was stored.
  }
  notify();
}

/**
 * Material for "Practice my weak points". The original pages when we still
 * have them, otherwise the concept summaries of the plan, page by page.
 */
export function materialForRetry(session: Session, active: Active | null): MaterialPage[] {
  if (active?.sessionId === session.id) return active.pages;
  const byPage = new Map<number, string[]>();
  for (const concept of session.plan?.concepts ?? []) {
    for (const page of concept.pages.length > 0 ? concept.pages : [1]) {
      const lines = byPage.get(page) ?? [];
      byPage.set(page, [...lines, `${concept.name}: ${concept.summary}`]);
    }
  }
  return [...byPage.entries()]
    .sort(([a], [b]) => a - b)
    .map(([page, lines]) => ({ page, text: lines.join("\n") }));
}
