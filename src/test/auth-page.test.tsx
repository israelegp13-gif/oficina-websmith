import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthPage } from "@/components/auth/AuthPage";
import { RECOVERY_SESSION_KEY } from "@/lib/auth-session";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  auth: {
    getSession: vi.fn(),
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updateUser: vi.fn(),
  },
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: mocks.auth } }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => mocks.navigate,
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  window.history.replaceState({}, "", "/");
  mocks.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
});
afterEach(cleanup);

function credentials() {
  fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "OWNER@example.com" } });
  fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "test-password" } });
}

describe("Autenticação por e-mail", () => {
  it("cadastro aguarda confirmação sem fingir que o usuário entrou", async () => {
    mocks.auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    render(<AuthPage mode="signup" />);
    credentials();
    fireEvent.submit(screen.getByRole("button", { name: "Criar conta" }).closest("form")!);
    expect(await screen.findByRole("status")).toHaveTextContent("Verifique sua caixa de entrada");
    expect(mocks.auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ email: "owner@example.com" }),
    );
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
  it("login com senha segue para o painel sem manter o formulário no histórico", async () => {
    mocks.auth.signInWithPassword.mockResolvedValue({ error: null });
    render(<AuthPage mode="login" />);
    credentials();
    fireEvent.submit(screen.getByRole("button", { name: "Entrar" }).closest("form")!);
    await waitFor(() =>
      expect(mocks.navigate).toHaveBeenCalledWith({ to: "/painel", replace: true }),
    );
    expect(mocks.auth.signInWithPassword).toHaveBeenCalledWith({
      email: "owner@example.com",
      password: "test-password",
    });
  });
  it("sessão restaurada dispensa novo login", async () => {
    mocks.auth.getSession.mockResolvedValue({
      data: { session: { user: { id: "owner" } } },
      error: null,
    });
    render(<AuthPage mode="login" />);
    await waitFor(() =>
      expect(mocks.navigate).toHaveBeenCalledWith({ to: "/painel", replace: true }),
    );
    expect(mocks.auth.signInWithPassword).not.toHaveBeenCalled();
  });
  it("recuperação aponta para a página pública de redefinição", async () => {
    mocks.auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    render(<AuthPage mode="recover" />);
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "owner@example.com" } });
    fireEvent.submit(screen.getByRole("button", { name: "Enviar link" }).closest("form")!);
    expect(await screen.findByRole("status")).toHaveTextContent("Se existir uma conta");
    expect(mocks.auth.resetPasswordForEmail).toHaveBeenCalledWith("owner@example.com", {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
  });
  it("link inválido não permite alterar senha", async () => {
    render(<AuthPage mode="reset" />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Link de recuperação inválido ou expirado",
    );
    expect(screen.getByRole("button", { name: "Salvar nova senha" })).toBeDisabled();
    expect(mocks.auth.updateUser).not.toHaveBeenCalled();
  });
  it("recuperação válida altera senha sem exigir a senha antiga", async () => {
    mocks.auth.getSession.mockResolvedValue({
      data: { session: { user: { id: "owner" } } },
      error: null,
    });
    mocks.auth.updateUser.mockResolvedValue({ error: null });
    sessionStorage.setItem(RECOVERY_SESSION_KEY, "owner");
    render(<AuthPage mode="reset" />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Salvar nova senha" })).toBeEnabled(),
    );
    fireEvent.change(screen.getByLabelText("Nova senha"), {
      target: { value: "new-test-password" },
    });
    fireEvent.change(screen.getByLabelText("Confirme a nova senha"), {
      target: { value: "new-test-password" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Salvar nova senha" }).closest("form")!);
    await waitFor(() =>
      expect(mocks.auth.updateUser).toHaveBeenCalledWith({ password: "new-test-password" }),
    );
    expect(sessionStorage.getItem(RECOVERY_SESSION_KEY)).toBeNull();
  });
});

describe("Cliente Supabase indisponível", () => {
  it("/entrar não derruba a página quando o cliente lança de forma síncrona", async () => {
    mocks.auth.getSession.mockImplementation(() => {
      throw new Error("Missing Supabase environment variable(s)");
    });
    render(<AuthPage mode="login" />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível verificar sua sessão",
    );
    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
  });
});
