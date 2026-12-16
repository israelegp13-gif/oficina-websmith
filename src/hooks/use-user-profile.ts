import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getUserProfile, type UserProfile } from "@/lib/user-profile";

/** Perfil do usuário logado (client-only). Lê a sessão local, sem requisição extra à rede. */
export function useUserProfile(): UserProfile | null {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    try {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (active) setProfile(session ? getUserProfile(session.user) : null);
      });
      unsubscribe = () => data.subscription.unsubscribe();
      void supabase.auth
        .getSession()
        .then(({ data: sessionData }) => {
          if (active && sessionData.session) setProfile(getUserProfile(sessionData.session.user));
        })
        .catch(() => {
          /* sem sessão legível: o painel segue sem avatar */
        });
    } catch {
      /* cliente indisponível: o painel segue sem avatar */
    }
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return profile;
}
