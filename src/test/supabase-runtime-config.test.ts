import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Runtime = { __SUPABASE_PUBLIC__?: { url: string; key: string } };

describe("cliente Supabase com config pública injetada em runtime", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
  });

  afterEach(() => {
    delete (globalThis as Runtime).__SUPABASE_PUBLIC__;
    vi.unstubAllEnvs();
  });

  it("cria o cliente usando window.__SUPABASE_PUBLIC__ quando não há VITE_* no build", async () => {
    (globalThis as Runtime).__SUPABASE_PUBLIC__ = {
      url: "https://runtime-proj.supabase.co",
      key: "sb_publishable_RUNTIME",
    };
    const { supabase } = await import("@/integrations/supabase/client");
    expect(typeof supabase.auth.getSession).toBe("function");
  });

  it("continua falhando de forma explícita quando não há nenhuma credencial", async () => {
    const { supabase } = await import("@/integrations/supabase/client");
    expect(() => supabase.auth).toThrow(/Missing Supabase environment variable/);
  });
});
