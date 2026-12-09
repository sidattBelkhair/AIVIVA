"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { LogIn, LogOut } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

// Shows "Sign in" when signed out, or the email + "Sign out" when signed in.
// Auth is optional: renders nothing if Supabase is not configured.
export function AuthButton() {
  const t = useTranslations("auth");
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState<string | null>(null);
  // Ready immediately when Supabase is off (nothing to load).
  const [ready, setReady] = useState(!configured);

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setEmail(data.user?.email ?? null);
      setReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [configured]);

  if (!configured || !ready) return null;

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setEmail(null);
    router.refresh();
  }

  if (email) {
    return (
      <div className="flex items-center gap-2">
        <span
          dir="ltr"
          className="hidden max-w-[12ch] truncate text-xs text-muted-foreground sm:inline"
          title={email}
        >
          {email}
        </span>
        <Button variant="ghost" size="sm" onClick={signOut}>
          <LogOut className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t("signOut")}</span>
        </Button>
      </div>
    );
  }

  return (
    <Button variant="ghost" size="sm" onClick={() => router.push("/login")}>
      <LogIn className="size-4" aria-hidden="true" />
      <span className="hidden sm:inline">{t("signIn")}</span>
    </Button>
  );
}
