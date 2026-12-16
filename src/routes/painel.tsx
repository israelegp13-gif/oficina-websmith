import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createWorkshop, getMyWorkshop } from "@/lib/workshop.functions";
import { slugify } from "@/lib/site";
import { Logo } from "@/components/brand/Logo";
import { useQueryClient } from "@tanstack/react-query";
import { requireAuthenticatedUser, signOutSafely } from "@/lib/auth-session";
import { useUserProfile } from "@/hooks/use-user-profile";
import { UserAvatar } from "@/components/auth/UserAvatar";

export const Route = createFileRoute("/painel")({
  ssr: false,
  beforeLoad: requireAuthenticatedUser,
  head: () => ({ meta: [{ title: "Painel | WebSmith" }] }),
  component: Dashboard,
});

type Workshop = {
  id: string;
  name: string;
  slug: string;
  status: "draft" | "published";
  onboarding_done: boolean;
  role: "owner" | "editor";
};

function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = useUserProfile();
  const loadWorkshop = useServerFn(getMyWorkshop);
  const saveWorkshop = useServerFn(createWorkshop);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const result = await loadWorkshop();
        if (active) setWorkshop(result.workshop as Workshop | null);
      } catch {
        if (active)
          setError(
            "Não foi possível carregar seu painel. Atualize a página para tentar novamente.",
          );
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [loadWorkshop, navigate]);

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const result = await saveWorkshop({
        data: { name: name.trim(), slug: slug.trim().toLowerCase() },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const refreshed = await loadWorkshop();
      setWorkshop(refreshed.workshop as Workshop | null);
      setName("");
      setSlug("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível criar sua oficina.");
    } finally {
      setSaving(false);
    }
  }

  async function onSignOut() {
    try {
      await signOutSafely(queryClient);
      await navigate({ to: "/entrar", replace: true });
    } catch {
      setError("Não foi possível sair da conta. Tente novamente.");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
        <p className="text-sm text-muted-foreground">Carregando seu painel...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/40">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link to="/" aria-label="WebSmith — início">
            <Logo tone="dark" />
          </Link>
          <div className="flex items-center gap-3">
            {profile && <UserAvatar profile={profile} />}
            <button
              onClick={onSignOut}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              Sair
            </button>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
        <p className="text-sm font-medium text-[#E65322]">Seu espaço de trabalho</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
          Vamos colocar sua oficina na internet.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Aqui começa a configuração do seu site. Seus dados serão usados para montar uma
          apresentação profissional da oficina.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        {workshop ? (
          <div className="mt-8 rounded-xl border border-border bg-background p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-foreground">{workshop.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Seu endereço reservado:{" "}
                  <strong className="font-medium text-foreground">{workshop.slug}</strong>
                </p>
              </div>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {workshop.status === "published" ? "Publicado" : "Rascunho"}
              </span>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              A oficina foi vinculada à sua conta. Complete as informações, cadastre os serviços e
              escolha o modelo do site para preparar sua presença digital.
            </p>
            <Link
              to="/configurar-oficina"
              className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-[#FF6B35] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#E65322] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {workshop.onboarding_done ? "Editar site da oficina" : "Continuar configuração"}
            </Link>
          </div>
        ) : (
          <form
            onSubmit={onCreate}
            className="mt-8 space-y-5 rounded-xl border border-border bg-background p-6 shadow-sm"
          >
            <div>
              <label htmlFor="workshop-name" className="block text-sm font-medium text-foreground">
                Nome da oficina
              </label>
              <input
                id="workshop-name"
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(event) => {
                  const value = event.target.value;
                  setName(value);
                  if (!slugEdited) setSlug(slugify(value));
                }}
                placeholder="Ex.: Oficina Central"
                className="mt-2 h-12 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="workshop-slug" className="block text-sm font-medium text-foreground">
                Endereço do seu site
              </label>
              <div className="mt-2 flex min-h-12 items-center rounded-lg border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                <input
                  id="workshop-slug"
                  required
                  minLength={3}
                  maxLength={50}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  value={slug}
                  onChange={(event) => {
                    setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                    setSlugEdited(true);
                  }}
                  placeholder="oficina-central"
                  className="h-11 min-w-0 flex-1 rounded-l-lg bg-transparent px-3 text-sm outline-none"
                />
                <span className="pr-3 text-xs text-muted-foreground">endereço do site</span>
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Use letras minúsculas, números e hífens. O domínio final será confirmado antes da
                publicação.
              </p>
            </div>
            <button
              type="submit"
              disabled={saving || !name.trim() || !slug.trim()}
              className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#FF6B35] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#E65322] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Criando oficina..." : "Criar minha oficina"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
