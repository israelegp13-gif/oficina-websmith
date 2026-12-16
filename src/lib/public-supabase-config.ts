import { createServerFn } from "@tanstack/react-start";

export type PublicSupabaseConfig = { url: string; key: string };

declare global {
  // Preenchido por um script inline no <head> (ver __root.tsx) antes de o bundle iniciar.
  var __SUPABASE_PUBLIC__: PublicSupabaseConfig | undefined;
}

function isSecretKey(value: string): boolean {
  if (value.startsWith("sb_secret_")) return true;
  const payload = value.split(".")[1];
  if (!payload) return false;
  try {
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json)?.role === "service_role";
  } catch {
    return false;
  }
}

/**
 * Entrega ao navegador, em runtime, SOMENTE a URL e a chave pública (publishable/anon) do backend.
 * Cobre builds de publicação que não recebem `VITE_SUPABASE_*` em tempo de build. Nunca devolve
 * chaves secretas: se a "chave pública" parecer service_role/secret, devolve null.
 */
export const getPublicSupabaseConfig = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicSupabaseConfig | null> => {
    const url = process.env["SUPABASE_URL"] || process.env["VITE_SUPABASE_URL"];
    const key =
      process.env["SUPABASE_PUBLISHABLE_KEY"] || process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return null;
    if (isSecretKey(key)) {
      console.error("[supabase] A chave pública configurada parece secreta; não será exposta.");
      return null;
    }
    return { url, key };
  },
);
