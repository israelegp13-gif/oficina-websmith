import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { isIdentityEvent, RECOVERY_SESSION_KEY } from "@/lib/auth-session";
import { getPublicSupabaseConfig } from "@/lib/public-supabase-config";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // URL + chave pública do backend lidas em runtime no servidor (o build publicado pode não tê-las).
  loader: () => getPublicSupabaseConfig(),
  head: ({ loaderData }) => ({
    scripts: loaderData
      ? [
          {
            // "<" escapado para o JSON nunca fechar a tag <script>.
            children: `window.__SUPABASE_PUBLIC__=${JSON.stringify(loaderData).replace(/</g, "\\u003c")};`,
          },
        ]
      : [],
    // Each content route sets its own head(). Never add og:image or twitter:image here:
    // every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "WebSmith — Sua oficina merece estar na internet" },
      {
        name: "description",
        content: "Crie um site profissional para sua oficina sem precisar programar.",
      },
      { name: "author", content: "WebSmith" },
      { property: "og:title", content: "WebSmith — Sua oficina merece estar na internet" },
      {
        property: "og:description",
        content: "Crie um site profissional para sua oficina sem precisar programar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    // O cliente Supabase é criado sob demanda e lança se a URL/chave pública ainda não estiverem
    // disponíveis. A landing page não depende de sessão, então tolera a falha e segue sem listener.
    let subscription: { unsubscribe: () => void } | undefined;
    try {
      subscription = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY" && session) {
          try {
            sessionStorage.setItem(RECOVERY_SESSION_KEY, session.user.id);
          } catch {
            /* storage blocked */
          }
          queueMicrotask(() => {
            void router.navigate({ to: "/redefinir-senha", replace: true });
          });
          return;
        }
        if (!isIdentityEvent(event)) return;
        // Never await SDK calls inside its auth callback (session lock).
        queueMicrotask(() => {
          if (event === "SIGNED_OUT") {
            try {
              sessionStorage.removeItem(RECOVERY_SESSION_KEY);
            } catch {
              /* storage blocked */
            }
            void queryClient.cancelQueries().then(() => queryClient.clear());
          } else {
            void queryClient.invalidateQueries();
          }
          void router.invalidate();
        });
      }).data.subscription;
    } catch (error) {
      console.warn("[auth] Supabase indisponível nesta carga; seguindo sem sessão.", error);
    }
    return () => subscription?.unsubscribe();
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
