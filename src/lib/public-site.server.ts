import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { formatAddress, isTemplateId, leadSchema, parseHours, slugSchema } from "./site";
import type { PublicSiteResult } from "./site-data";
import { resolveSiteTheme } from "./site-theme";

export function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend not configured");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

type Db = SupabaseClient<Database>;
type LeadInput = z.infer<typeof leadSchema>;
type EventInput = { slug: string; type: "visit" | "whatsapp_click" };

const publicWorkshopColumns =
  "id,slug,name,tagline,description,phone,whatsapp,email,instagram,facebook,google_maps_url,google_place_id,street,neighborhood,city,state,postal_code,hours,specialties,differentials,logo_url,cover_url,template,site_theme,seo_title,seo_description";
const publicWorkshopColumnsWithoutTheme = publicWorkshopColumns.replace(",site_theme", "");
const publicWorkshopColumnsWithoutGoogleMaps = publicWorkshopColumns.replace(",google_maps_url,google_place_id", "");

function isMissingGoogleMapsColumns(error: { code?: string; message?: string } | null) {
  return Boolean(
    error &&
      (error.code === "42703" ||
        error.message?.toLowerCase().includes("google_maps_url") ||
        error.message?.toLowerCase().includes("google_place_id")),
  );
}

function isMissingSiteThemeColumn(error: { code?: string; message?: string } | null) {
  return Boolean(
    error &&
    (error.code === "42703" ||
      error.message?.toLowerCase().includes("site_theme") ||
      error.message?.toLowerCase().includes("column workshops.site_theme")),
  );
}

export async function readPublicSite(
  slugValue: string,
  clients: { publicDb?: Db; adminDb?: Db } = {},
): Promise<PublicSiteResult> {
  const slug = slugValue.toLowerCase();
  if (!slugSchema.safeParse(slug).success) return { state: "missing" };

  const sb = clients.publicDb ?? publicClient();
  let workshopResult = await sb
    .from("workshops")
    .select(publicWorkshopColumns)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  const googleMapsColumnsMissing = isMissingGoogleMapsColumns(workshopResult.error);
  if (googleMapsColumnsMissing) {
    workshopResult = (await sb
      .from("workshops")
      .select(publicWorkshopColumnsWithoutGoogleMaps)
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle()) as typeof workshopResult;
  }
  if (isMissingSiteThemeColumn(workshopResult.error)) {
    // Keep the public site available before optional theme or Maps migrations are applied.
    const columns = googleMapsColumnsMissing
      ? publicWorkshopColumnsWithoutGoogleMaps.replace(",site_theme", "")
      : publicWorkshopColumnsWithoutTheme;
    workshopResult = (await sb
      .from("workshops")
      .select(columns)
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle()) as typeof workshopResult;
  }
  const { data: workshop, error } = workshopResult;

  if (error) {
    console.error("readPublicSite workshop", error.message);
    throw new Error("Não foi possível carregar o site.");
  }

  if (!workshop) {
    const admin =
      clients.adminDb ?? (await import("@/integrations/supabase/client.server")).supabaseAdmin;
    const { data: draft, error: draftError } = await admin
      .from("workshops")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (draftError) {
      console.error("readPublicSite publication state", draftError.message);
      throw new Error("Não foi possível carregar o site.");
    }
    return draft ? { state: "unpublished" } : { state: "missing" };
  }

  const [servicesResult, mediaResult] = await Promise.all([
    sb
      .from("services")
      .select("id,name,description,category,price_note")
      .eq("workshop_id", workshop.id)
      .eq("active", true)
      .order("position")
      .order("created_at"),
    sb
      .from("media_assets")
      .select("url,alt")
      .eq("workshop_id", workshop.id)
      .eq("kind", "gallery")
      .order("created_at"),
  ]);

  if (servicesResult.error || mediaResult.error) {
    console.error(
      "readPublicSite content",
      servicesResult.error?.message ?? mediaResult.error?.message,
    );
    throw new Error("Não foi possível carregar o site.");
  }

  const place = formatAddress({ city: workshop.city, state: workshop.state });
  return {
    state: "published",
    site: {
      slug: workshop.slug,
      name: workshop.name,
      tagline: workshop.tagline,
      description: workshop.description,
      phone: workshop.phone,
      whatsapp: workshop.whatsapp,
      email: workshop.email,
      instagram: workshop.instagram,
      facebook: workshop.facebook,
      google_maps_url: workshop.google_maps_url ?? null,
      google_place_id: workshop.google_place_id ?? null,
      street: workshop.street,
      neighborhood: workshop.neighborhood,
      city: workshop.city,
      state: workshop.state,
      postal_code: workshop.postal_code,
      hours: parseHours(workshop.hours),
      specialties: workshop.specialties,
      differentials: workshop.differentials,
      logo_url: workshop.logo_url,
      cover_url: workshop.cover_url,
      template: isTemplateId(workshop.template) ? workshop.template : "essencial",
      theme: resolveSiteTheme(workshop.site_theme),
      services: servicesResult.data ?? [],
      gallery: mediaResult.data ?? [],
    },
    seoTitle: workshop.seo_title || `${workshop.name}${place ? ` | Oficina em ${place}` : ""}`,
    seoDescription:
      workshop.seo_description ||
      workshop.tagline ||
      workshop.description?.slice(0, 160) ||
      `Conheça os serviços da ${workshop.name}.`,
  };
}

async function workshopIdForPublished(slug: string, db: Db): Promise<string | null> {
  const { data, error } = await db
    .from("workshops")
    .select("id")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) {
    console.error("workshopIdForPublished", error.message);
    throw new Error("Não foi possível validar o site.");
  }
  return data?.id ?? null;
}

export async function createPublicLead(data: LeadInput, db: Db = publicClient()) {
  const id = await workshopIdForPublished(data.slug, db);
  if (!id) {
    return { ok: false as const, error: "Este site não está recebendo mensagens no momento." };
  }

  const { error } = await db.from("leads").insert({
    workshop_id: id,
    name: data.name,
    phone: data.phone,
    email: data.email || null,
    message: data.message,
    consent: true,
  });
  if (error) {
    console.error("createPublicLead", error.message);
    return {
      ok: false as const,
      error: "Não foi possível enviar agora. Tente novamente em instantes.",
    };
  }

  const { error: eventError } = await db
    .from("analytics_events")
    .insert({ workshop_id: id, type: "form_submit" });
  if (eventError) console.error("createPublicLead analytics", eventError.message);
  return { ok: true as const };
}

export async function recordPublicEvent(data: EventInput, db: Db = publicClient()) {
  const id = await workshopIdForPublished(data.slug, db);
  if (!id) return { ok: false as const };
  const { error } = await db.from("analytics_events").insert({ workshop_id: id, type: data.type });
  if (error) {
    console.error("recordPublicEvent", error.message);
    return { ok: false as const };
  }
  return { ok: true as const };
}
