'use client';

import { useEffect, useState } from 'react';
import { createBrowserSupabaseClient } from '@/lib/db/client';
import { env } from '@/lib/env';

export function AuthButton() {
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = async () => {
    setBusy(true);
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      },
    });
  };

  const signOut = async () => {
    setBusy(true);
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    setBusy(false);
  };

  if (email) {
    return (
      <button
        onClick={signOut}
        disabled={busy}
        className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:bg-white/5"
      >
        Ieși ({email.split('@')[0]})
      </button>
    );
  }
  return (
    <button
      onClick={signIn}
      disabled={busy}
      className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-white/90"
    >
      Conectează-te cu Google
    </button>
  );
}
