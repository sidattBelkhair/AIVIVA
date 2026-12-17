import { Session } from "@/lib/schemas";
import { saveSessions } from "@/lib/storage";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

// Optional history sync for signed-in students. Without an account (or without
// Supabase) every function does nothing and localStorage stays the only store.
// Row Level Security guarantees that each user only reaches their own rows.

async function signedIn() {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  return user ? { supabase, userId: user.id } : null;
}

/** Uploads one finished session. */
export async function pushSession(session: Session): Promise<void> {
  const auth = await signedIn();
  if (!auth || !session.report) return;
  await auth.supabase.from("sessions").upsert({
    id: session.id,
    user_id: auth.userId,
    created_at: session.createdAt,
    source: session.source,
    settings: session.settings,
    plan: session.plan,
    turns: session.turns,
    report: session.report,
    overall_score: session.report.overallScore,
  });
}

/** Downloads the latest sessions and merges them into the local history. */
export async function pullSessions(): Promise<void> {
  const auth = await signedIn();
  if (!auth) return;
  const { data } = await auth.supabase
    .from("sessions")
    .select("id, created_at, source, settings, plan, turns, report")
    .order("created_at", { ascending: false })
    .limit(10);
  const sessions = (data ?? []).flatMap((row) => {
    const parsed = Session.safeParse({
      ...row,
      createdAt: new Date(row.created_at).toISOString(),
    });
    return parsed.success ? [parsed.data] : [];
  });
  if (sessions.length > 0) saveSessions(sessions);
}

/** Deletes the cloud copy. Returns false if it could not be deleted. */
export async function deleteCloudSessions(): Promise<boolean> {
  const auth = await signedIn();
  if (!auth) return true;
  const { error } = await auth.supabase
    .from("sessions")
    .delete()
    .eq("user_id", auth.userId);
  return !error;
}
