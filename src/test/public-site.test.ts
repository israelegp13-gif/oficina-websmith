import { describe, expect, it, vi } from "vitest";
import { createPublicLead, readPublicSite, recordPublicEvent } from "@/lib/public-site.server";
import { asSupabase, fakeDatabase, fakeQuery } from "./supabase-fake";
import { DEFAULT_SITE_THEME } from "@/lib/site-theme";

const workshop = {
  id: "workshop-a",
  slug: "oficina-central",
  name: "Oficina Central",
  tagline: "Manutenção completa",
  description: "Descrição real da oficina.",
  phone: "(19) 3200-0000",
  whatsapp: "(19) 99999-0000",
  email: "contato@oficina.test",
  instagram: null,
  facebook: null,
  google_maps_url: null,
  google_place_id: null,
  street: "Rua A, 10",
  neighborhood: "Centro",
  city: "Campinas",
  state: "SP",
  postal_code: "13000-000",
  hours: [],
  specialties: ["Freios"],
  differentials: [],
  logo_url: null,
  cover_url: null,
  template: "essencial",
  site_theme: null,
  seo_title: null,
  seo_description: null,
};

const lead = {
  slug: "oficina-central",
  name: "Ana Silva",
  phone: "19999990000",
  email: "",
  message: "Preciso de revisão.",
  consent: true as const,
};

describe("Leitura do site público", () => {
  it("retorna somente uma oficina publicada e seus dados públicos", async () => {
    const workshops = fakeQuery({ data: workshop, error: null });
    const services = fakeQuery({
      data: [
        { id: "service-a", name: "Freios", description: null, category: null, price_note: null },
      ],
      error: null,
    });
    const media = fakeQuery({ data: [], error: null });
    const db = fakeDatabase({ workshops, services, media_assets: media });

    const result = await readPublicSite("oficina-central", { publicDb: asSupabase(db) });

    expect(result.state).toBe("published");
    expect(result).toMatchObject({
      site: {
        slug: "oficina-central",
        theme: DEFAULT_SITE_THEME,
        google_place_id: null,
        google_maps_url: null,
        services: [{ name: "Freios" }],
      },
    });
    expect(workshops.eq).toHaveBeenCalledWith("status", "published");
  });

  it("distingue rascunho sem revelar seu nome ou conteúdo", async () => {
    const publicDb = fakeDatabase({ workshops: fakeQuery({ data: null, error: null }) });
    const adminDb = fakeDatabase({
      workshops: fakeQuery({ data: { id: "draft-a" }, error: null }),
    });
    const result = await readPublicSite("oficina-central", {
      publicDb: asSupabase(publicDb),
      adminDb: asSupabase(adminDb),
    });
    expect(result).toEqual({ state: "unpublished" });
  });

  it("retorna missing para slug inexistente ou inválido", async () => {
    const publicDb = fakeDatabase({ workshops: fakeQuery({ data: null, error: null }) });
    const adminDb = fakeDatabase({ workshops: fakeQuery({ data: null, error: null }) });
    await expect(
      readPublicSite("inexistente", {
        publicDb: asSupabase(publicDb),
        adminDb: asSupabase(adminDb),
      }),
    ).resolves.toEqual({ state: "missing" });
    await expect(
      readPublicSite("-invalido", { publicDb: asSupabase(fakeDatabase({})) }),
    ).resolves.toEqual({ state: "missing" });
  });

  it("não transforma falha de serviços em uma lista vazia aparentemente válida", async () => {
    const db = fakeDatabase({
      workshops: fakeQuery({ data: workshop, error: null }),
      services: fakeQuery({ data: null, error: { message: "falha" } }),
      media_assets: fakeQuery({ data: [], error: null }),
    });
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(readPublicSite("oficina-central", { publicDb: asSupabase(db) })).rejects.toThrow(
      "Não foi possível carregar o site.",
    );
    errorSpy.mockRestore();
  });
});

describe("Leads e eventos públicos", () => {
  it("deriva o tenant pelo slug publicado ao gravar um lead", async () => {
    const workshops = fakeQuery({ data: { id: "workshop-a" }, error: null });
    const leads = fakeQuery({ data: null, error: null });
    const events = fakeQuery({ data: null, error: null });
    const db = fakeDatabase({ workshops, leads, analytics_events: events });

    await expect(createPublicLead(lead, asSupabase(db))).resolves.toEqual({ ok: true });
    expect(workshops.eq).toHaveBeenCalledWith("status", "published");
    expect(leads.insert).toHaveBeenCalledWith(
      expect.objectContaining({ workshop_id: "workshop-a", consent: true }),
    );
  });

  it("não grava lead nem evento quando a oficina não está publicada", async () => {
    const db = fakeDatabase({ workshops: fakeQuery({ data: null, error: null }) });
    await expect(createPublicLead(lead, asSupabase(db))).resolves.toMatchObject({ ok: false });
    await expect(
      recordPublicEvent({ slug: "oficina-central", type: "visit" }, asSupabase(db)),
    ).resolves.toEqual({ ok: false });
  });

  it("não informa sucesso quando o evento falha", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const db = fakeDatabase({
      workshops: fakeQuery({ data: { id: "workshop-a" }, error: null }),
      analytics_events: fakeQuery({ data: null, error: { message: "falha" } }),
    });
    await expect(
      recordPublicEvent({ slug: "oficina-central", type: "whatsapp_click" }, asSupabase(db)),
    ).resolves.toEqual({ ok: false });
    errorSpy.mockRestore();
  });
});
