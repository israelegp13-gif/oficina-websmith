import type { AuthChangeEvent } from "@supabase/supabase-js";
import type { QueryClient } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export const RECOVERY_SESSION_KEY = "websmith-password-recovery";

export function isIdentityEvent(event: AuthChangeEvent) {
  return event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED";
}

export function canResetPassword(userId: string | null, hash: string, recoveryUser: string | null) {
  return Boolean(
    userId &&
    (new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery" ||
      recoveryUser === userId),
  );
}

// Client-only route checks: the server validates every private request separately.
export async function requireAuthenticatedUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw redirect({ to: "/entrar", replace: true });
}

export async function signInWithGoogle(origin: string) {
  const result = await lovable.auth.signInWithOAuth("google", {
    redirect_uri: `${origin}/entrar`,
  });
  if (result.error) throw result.error;
  if (result.redirected) return false;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!data.session) throw new Error("Não foi possível confirmar sua sessão. Tente novamente.");
  return true;
}

export async function signOutSafely(queryClient: QueryClient) {
  await queryClient.cancelQueries();
  queryClient.clear();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
