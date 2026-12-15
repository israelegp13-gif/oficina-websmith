import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { leadSchema, parseHours, slugSchema, isTemplateId, formatAddress } from "./site";
import type { PublicSiteResult, SiteData } from "./site-data";

export const getPublicSite = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().max(60) }).parse(d))
  .handler(async ({ data }): Promise<PublicSiteResult> => {
    const slug = data.slug.toLowerCase();
    if (!slugSchema.safeParse(slug).success) return { state: "missing" };
    const { publicClient } = await import("./public-site.server");
    const sb = publicClient();
    const { data: w, error } = await sb
      .from("workshops")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) {
      console.error("getPublicSite", error.message);
      throw new Error("Não foi possível carregar o site.");
    }
    if (!w) {
      // Exists but draft? Ask through a narrow existence check that reveals only the name.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: draft } = await supabaseAdmin
        .from("workshops")
        .select("name")
        .eq("slug", slug)
        .maybeSingle();
      return draft ? { state: "unpublished", name: draft.name } : { state: "missing" };
    }
    const [{ data: services }, { data: media }] = await Promise.all([
      sb
        .from("services")
        .select("id,name,description,category,price_note")
        .eq("workshop_id", w.id)
        .eq("active", true)
        .order("position")
        .order("created_at"),
      sb
        .from("media_assets")
        .select("url,alt")
        .eq("workshop_id", w.id)
        .eq("kind", "gallery")
        .order("created_at"),
    ]);
    const site: SiteData = {
      slug: w.slug,
      name: w.name,
      tagline: w.tagline,
      description: w.description,
      phone: w.phone,
      whatsapp: w.whatsapp,
      email: w.email,
      instagram: w.instagram,
      facebook: w.facebook,
      street: w.street,
      neighborhood: w.neighborhood,
      city: w.city,
      state: w.state,
      postal_code: w.postal_code,
      hours: parseHours(w.hours),
      specialties: w.specialties,
      differentials: w.differentials,
      logo_url: w.logo_url,
      cover_url: w.cover_url,
      template: isTemplateId(w.template) ? w.template : "essencial",
      services: services ?? [],
      gallery: media ?? [],
    };
    const place = formatAddress({ city: w.city, state: w.state });
    return {
      state: "published",
      site,
      seoTitle: w.seo_title || `${w.name}${place ? ` | Oficina em ${place}` : ""}`,
      seoDescription:
        w.seo_description ||
        w.tagline ||
        w.description?.slice(0, 160) ||
        `Conheça os serviços da ${w.name}.`,
    };
  });

async function workshopIdForPublished(slug: string): Promise<string | null> {
  const { publicClient } = await import("./public-site.server");
  const { data } = await publicClient()
    .from("workshops")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  return data?.id ?? null;
}

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((d) => leadSchema.parse(d))
  .handler(async ({ data }) => {
    const id = await workshopIdForPublished(data.slug);
    if (!id)
      return { ok: false as const, error: "Este site não está recebendo mensagens no momento." };
    const { publicClient } = await import("./public-site.server");
    const sb = publicClient();
    const { error } = await sb.from("leads").insert({
      workshop_id: id,
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      message: data.message,
      consent: true,
    });
    if (error) {
      console.error("submitLead", error.message);
      return {
        ok: false as const,
        error: "Não foi possível enviar agora. Tente novamente em instantes.",
      };
    }
    await sb.from("analytics_events").insert({ workshop_id: id, type: "form_submit" });
    return { ok: true as const };
  });

export const trackEvent = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ slug: slugSchema, type: z.enum(["visit", "whatsapp_click"]) }).parse(d),
  )
  .handler(async ({ data }) => {
    const id = await workshopIdForPublished(data.slug);
    if (!id) return { ok: false };
    const { publicClient } = await import("./public-site.server");
    await publicClient().from("analytics_events").insert({ workshop_id: id, type: data.type });
    return { ok: true };
  });
