import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { brokeredPreviewStorage } from "@/integrations/supabase/previewAuthStorage";
import {
  isIdentityEvent,
  canResetPassword,
  signOutSafely,
  requireAuthenticatedUser,
  signInWithGoogle,
} from "@/lib/auth-session";

const auth = vi.hoisted(() => ({ getUser: vi.fn(), getSession: vi.fn(), signOut: vi.fn() }));
const google = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: { signInWithOAuth: google } } }));

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

describe("Sessão persistente", () => {
  it("restaura a sessão ao recriar o armazenamento e a remove no logout", async () => {
    const first = brokeredPreviewStorage();
    expect(first).toBeDefined();
    await first!.setItem("test-session", "session-value");
    const reopened = brokeredPreviewStorage();
    expect(await reopened!.getItem("test-session")).toBe("session-value");
    await reopened!.removeItem("test-session");
    expect(await brokeredPreviewStorage()!.getItem("test-session")).toBeNull();
  });
  it("não reinicia páginas ou consultas quando o token renova", () => {
    expect(isIdentityEvent("TOKEN_REFRESHED")).toBe(false);
    expect(isIdentityEvent("INITIAL_SESSION")).toBe(false);
    expect(isIdentityEvent("SIGNED_IN")).toBe(true);
    expect(isIdentityEvent("SIGNED_OUT")).toBe(true);
  });
});

describe("Proteção e logout", () => {
  it("bloqueia páginas privadas sem usuário verificado", async () => {
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(requireAuthenticatedUser()).rejects.toMatchObject({ options: { to: "/entrar" } });
  });
  it("aceita usuário verificado", async () => {
    auth.getUser.mockResolvedValue({ data: { user: { id: "owner" } }, error: null });
    await expect(requireAuthenticatedUser()).resolves.toBeUndefined();
  });
  it("cancela consultas e apaga cache antes de revogar sessão", async () => {
    const client = new QueryClient();
    client.setQueryData(["private"], "private-data");
    const order: string[] = [];
    vi.spyOn(client, "cancelQueries").mockImplementation(async () => {
      order.push("cancel");
    });
    const clear = client.clear.bind(client);
    vi.spyOn(client, "clear").mockImplementation(() => {
      order.push("clear");
      clear();
    });
    auth.signOut.mockImplementation(async () => {
      order.push("signOut");
      return { error: null };
    });
    await signOutSafely(client);
    expect(order).toEqual(["cancel", "clear", "signOut"]);
    expect(client.getQueryData(["private"])).toBeUndefined();
  });
});

describe("Redefinição de senha", () => {
  it("não permite usar uma sessão comum ou inexistente como recuperação", () => {
    expect(canResetPassword(null, "#type=recovery", null)).toBe(false);
    expect(canResetPassword("owner", "", null)).toBe(false);
    expect(canResetPassword("owner", "", "other-user")).toBe(false);
  });
  it("aceita link de recuperação ou retomada da mesma recuperação nesta aba", () => {
    expect(canResetPassword("owner", "#type=recovery&access_token=test", null)).toBe(true);
    expect(canResetPassword("owner", "", "owner")).toBe(true);
  });
});

describe("Google", () => {
  it("retorna por página pública e não navega antes da sessão", async () => {
    google.mockResolvedValue({ redirected: true });
    expect(await signInWithGoogle("https://autosites.lovable.app")).toBe(false);
    expect(google).toHaveBeenCalledWith("google", {
      redirect_uri: "https://autosites.lovable.app/entrar",
    });
    expect(auth.getSession).not.toHaveBeenCalled();
  });
  it("confirma a sessão criada pelo helper antes de liberar o painel", async () => {
    google.mockResolvedValue({ redirected: false });
    auth.getSession.mockResolvedValue({
      data: { session: { user: { id: "owner" } } },
      error: null,
    });
    expect(await signInWithGoogle("https://autosites.lovable.app")).toBe(true);
  });
  it("não trata retorno sem sessão como login concluído", async () => {
    google.mockResolvedValue({ redirected: false });
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    await expect(signInWithGoogle("https://autosites.lovable.app")).rejects.toThrow(
      "Não foi possível confirmar sua sessão",
    );
  });
});
