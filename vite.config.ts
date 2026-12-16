// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

/**
 * O config do Lovable já embute (define estático) todo `VITE_*` que existir no ambiente de build.
 * O Lovable Cloud, porém, pode expor as credenciais apenas com os nomes de servidor
 * (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`). Sem os `VITE_*`, o bundle do navegador sai sem
 * URL/chave e o cliente Supabase falha na hidratação. Aqui usamos os nomes de servidor como
 * fallback e embutimos SOMENTE a URL e a chave pública (publishable/anon).
 */
const PUBLIC_SUPABASE_ENV = [
  ["VITE_SUPABASE_URL", "SUPABASE_URL"],
  ["VITE_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_PUBLISHABLE_KEY"],
] as const;

function isSecretKey(value: string): boolean {
  if (value.startsWith("sb_secret_")) return true;
  const payload = value.split(".")[1];
  if (!payload) return false;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return claims?.role === "service_role";
  } catch {
    return false;
  }
}

function publicSupabaseDefine(): Record<string, string> {
  const mode = process.env["NODE_ENV"] === "development" ? "development" : "production";
  const loaded = loadEnv(mode, process.cwd(), "VITE_");
  const define: Record<string, string> = {};
  for (const [viteKey, serverKey] of PUBLIC_SUPABASE_ENV) {
    if (loaded[viteKey]) continue; // já embutido pelo config do Lovable
    const value = process.env[serverKey];
    if (!value) continue;
    if (isSecretKey(value)) {
      throw new Error(
        `${serverKey} contém uma chave secreta (service_role); não será embutida no bundle.`,
      );
    }
    define[`import.meta.env.${viteKey}`] = JSON.stringify(value);
  }
  return define;
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    define: publicSupabaseDefine(),
  },
});
