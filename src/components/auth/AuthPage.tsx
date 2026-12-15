import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/brand/Logo";

type AuthMode = "login" | "signup" | "recover" | "reset";

const copy: Record<AuthMode, { title: string; description: string; submit: string }> = {
  login: {
    title: "Acesse sua conta",
    description: "Entre para continuar configurando o site da sua oficina.",
    submit: "Entrar",
  },
  signup: {
    title: "Crie sua conta",
    description: "Comece a construir a presença digital da sua oficina.",
    submit: "Criar conta",
  },
  recover: {
    title: "Recupere seu acesso",
    description: "Enviaremos um link para o e-mail cadastrado.",
    submit: "Enviar link",
  },
  reset: {
    title: "Defina uma nova senha",
    description: "Escolha uma senha segura para sua conta.",
    submit: "Salvar nova senha",
  },
};

const fieldClass =
  "mt-2 h-12 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring";
const labelClass = "block text-sm font-medium text-foreground";

export function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();
    if (mode !== "reset" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Informe um e-mail válido.");
      return;
    }
    if ((mode === "login" || mode === "signup") && password.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (mode === "reset" && password.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (mode === "reset" && password !== confirmation) {
      setError("As senhas não coincidem.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { emailRedirectTo: `${window.location.origin}/entrar` },
        });
        if (authError) throw authError;
        if (data.session) {
          await navigate({ to: "/painel" });
        } else {
          setSuccess(
            "Conta criada. Verifique sua caixa de entrada para confirmar o e-mail antes de entrar.",
          );
        }
      } else if (mode === "login") {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (authError) throw authError;
        await navigate({ to: "/painel" });
      } else if (mode === "recover") {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: `${window.location.origin}/redefinir-senha`,
        });
        if (authError) throw authError;
        setSuccess(
          "Se existir uma conta com esse e-mail, você receberá as instruções para redefinir a senha.",
        );
      } else {
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setSuccess("Senha atualizada. Você já pode acessar sua conta.");
        window.setTimeout(() => navigate({ to: "/painel" }), 700);
      }
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Não foi possível concluir a solicitação.";
      setError(message === "Invalid login credentials" ? "E-mail ou senha incorretos." : message);
    } finally {
      setBusy(false);
    }
  }

  const current = copy[mode];
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <Link
          to="/"
          className="inline-flex items-center text-sm font-semibold tracking-tight text-foreground"
        >
          <Logo tone="dark" />
        </Link>
        <div className="mt-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{current.title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{current.description}</p>
        </div>

        <form className="mt-7 space-y-5" onSubmit={onSubmit}>
          {mode !== "reset" && (
            <div>
              <label className={labelClass} htmlFor="auth-email">
                E-mail
              </label>
              <input
                id="auth-email"
                className={fieldClass}
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          )}
          {(mode === "login" || mode === "signup" || mode === "reset") && (
            <div>
              <label className={labelClass} htmlFor="auth-password">
                {mode === "reset" ? "Nova senha" : "Senha"}
              </label>
              <input
                id="auth-password"
                className={fieldClass}
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">Use pelo menos 8 caracteres.</p>
            </div>
          )}
          {mode === "reset" && (
            <div>
              <label className={labelClass} htmlFor="auth-confirm">
                Confirme a nova senha
              </label>
              <input
                id="auth-confirm"
                className={fieldClass}
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
              />
            </div>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {success && (
            <p
              role="status"
              className="rounded-lg border border-emerald-600/30 bg-emerald-600/5 px-3 py-2 text-sm text-foreground"
            >
              {success}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#FF6B35] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#E65322] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Aguarde..." : current.submit}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-sm text-muted-foreground">
          {mode === "login" && (
            <>
              <Link
                className="font-medium text-foreground underline-offset-4 hover:underline"
                to="/recuperar-senha"
              >
                Esqueci minha senha
              </Link>
              <p>
                Ainda não tem conta?{" "}
                <Link
                  className="font-semibold text-foreground underline-offset-4 hover:underline"
                  to="/cadastro"
                >
                  Criar conta
                </Link>
              </p>
            </>
          )}
          {mode === "signup" && (
            <p>
              Já tem uma conta?{" "}
              <Link
                className="font-semibold text-foreground underline-offset-4 hover:underline"
                to="/entrar"
              >
                Entrar
              </Link>
            </p>
          )}
          {mode === "recover" && (
            <Link
              className="font-semibold text-foreground underline-offset-4 hover:underline"
              to="/entrar"
            >
              Voltar para o login
            </Link>
          )}
          {mode === "reset" && success && (
            <Link
              className="font-semibold text-foreground underline-offset-4 hover:underline"
              to="/entrar"
            >
              Ir para o login
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
