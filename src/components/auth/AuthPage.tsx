import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { canResetPassword, RECOVERY_SESSION_KEY, signInWithGoogle } from "@/lib/auth-session";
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
  const [recoveryReady, setRecoveryReady] = useState(false);

  useEffect(() => {
    if (mode === "recover") return;
    let active = true;
    // Capture before the SDK consumes and removes the recovery hash.
    const hash = window.location.hash;
    // Promise.resolve().then: um throw síncrono do cliente (sem credenciais) vira rejeição tratada abaixo.
    void Promise.resolve()
      .then(() => supabase.auth.getSession())
      .then(async ({ data, error: sessionError }) => {
        if (!active) return;
        if (sessionError) throw sessionError;
        if (mode === "reset") {
          let recoveryUser: string | null = null;
          try {
            recoveryUser = sessionStorage.getItem(RECOVERY_SESSION_KEY);
          } catch {
            /* storage blocked */
          }
          const ready = canResetPassword(data.session?.user.id ?? null, hash, recoveryUser);
          setRecoveryReady(ready);
          if (ready && data.session) {
            try {
              sessionStorage.setItem(RECOVERY_SESSION_KEY, data.session.user.id);
            } catch {
              /* link still works */
            }
          } else {
            setError("Link de recuperação inválido ou expirado. Solicite um novo link.");
          }
        } else if (data.session) {
          await navigate({ to: "/painel", replace: true });
        }
      })
      .catch(() => {
        if (active) setError("Não foi possível verificar sua sessão. Tente novamente.");
      });
    return () => {
      active = false;
    };
  }, [mode, navigate]);

  async function onGoogleSignIn() {
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const signedIn = await signInWithGoogle(window.location.origin);
      if (!signedIn) return;
      await navigate({ to: "/painel", replace: true });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível continuar com o Google. Tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (mode === "reset" && !recoveryReady) {
      setError("Link de recuperação inválido ou expirado. Solicite um novo link.");
      return;
    }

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
          await navigate({ to: "/painel", replace: true });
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
        await navigate({ to: "/painel", replace: true });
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
        try {
          sessionStorage.removeItem(RECOVERY_SESSION_KEY);
        } catch {
          /* storage blocked */
        }
        setSuccess("Senha atualizada. Você já pode acessar sua conta.");
        await navigate({ to: "/painel", replace: true });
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

        {(mode === "login" || mode === "signup") && (
          <>
            <button
              type="button"
              onClick={() => void onGoogleSignIn()}
              disabled={busy}
              className="mt-7 inline-flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-input bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted/60 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                  transform="translate(0 4)"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.99 46.98 31.93 46.98 24.55Z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19Z"
                  transform="translate(0 4)"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.18 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                />
              </svg>
              Continuar com o Google
            </button>
            <div className="my-6 flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium text-muted-foreground">
                ou continue com e-mail
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>
          </>
        )}

        <form className="mt-0 space-y-5" onSubmit={onSubmit}>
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
            disabled={busy || (mode === "reset" && !recoveryReady)}
            className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#FF6B35] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#E65322] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Aguarde..." : current.submit}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-sm text-muted-foreground">
          {mode === "reset" && !recoveryReady && (
            <Link
              className="font-medium text-foreground underline-offset-4 hover:underline"
              to="/recuperar-senha"
            >
              Solicitar novo link
            </Link>
          )}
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
