import type { User } from "@supabase/supabase-js";

export type UserProfile = {
  name: string;
  email: string | null;
  initials: string;
  avatarUrl: string | null;
};

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Só aceita fotos https, para nunca renderizar URLs de outros esquemas vindas de metadados. */
export function safeAvatarUrl(value: unknown): string | null {
  const raw = text(value);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function initialsFrom(name: string): string {
  const parts = name
    .replace(/[@._-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]!;
  const last = parts.length > 1 ? parts[parts.length - 1]! : "";
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

/**
 * Lê nome e foto do usuário. Login com Google preenche `avatar_url`/`picture` e `full_name`/`name`
 * em `user_metadata`; contas de e-mail e senha não têm foto e caem no fallback de iniciais.
 */
export function getUserProfile(user: {
  email?: string | undefined;
  user_metadata?: User["user_metadata"] | undefined;
}): UserProfile {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const email = text(user.email) || null;
  const name =
    text(meta["full_name"]) || text(meta["name"]) || email?.split("@")[0] || "Minha conta";
  return {
    name,
    email,
    initials: initialsFrom(name),
    avatarUrl: safeAvatarUrl(meta["avatar_url"]) ?? safeAvatarUrl(meta["picture"]),
  };
}
