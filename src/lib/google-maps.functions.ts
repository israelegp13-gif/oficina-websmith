import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getWorkshopMembership } from "@/lib/workshop-access.server";
import { googleMapsUrlSchema, googlePlaceIdSchema } from "@/lib/google-maps";
import { slugSchema } from "@/lib/site";

function messageFrom(error: unknown): string {
  return error instanceof Error ? error.message : "Não foi possível consultar o Google Maps.";
}

export const resolveWorkshopGoogleMapsLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data) => z.object({ url: googleMapsUrlSchema.min(1) }).parse(data))
  .handler(async ({ data, context }) => {
    await getWorkshopMembership(context);
    try {
      const { resolveGoogleMapsLink } = await import("@/lib/google-maps.server");
      return { ok: true as const, ...(await resolveGoogleMapsLink(data.url)) };
    } catch (error) {
      return { ok: false as const, error: messageFrom(error) };
    }
  });

export const getWorkshopGooglePlaceDetails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data) => z.object({ placeId: googlePlaceIdSchema }).parse(data))
  .handler(async ({ data, context }) => {
    const membership = await getWorkshopMembership(context);
    const { data: workshop, error } = await context.supabase
      .from("workshops")
      .select("google_place_id")
      .eq("id", membership.workshop_id)
      .maybeSingle();
    if (error) throw new Error("Não foi possível validar a localização da oficina.");
    if (workshop?.google_place_id && workshop.google_place_id !== data.placeId) {
      throw new Error("Esse local não corresponde ao link selecionado para sua oficina.");
    }
    try {
      const { getGooglePlaceDetails } = await import("@/lib/google-maps.server");
      return { ok: true as const, place: await getGooglePlaceDetails(data.placeId) };
    } catch (error) {
      return { ok: false as const, error: messageFrom(error) };
    }
  });

export const getPublicGooglePlaceDetails = createServerFn({ method: "GET" })
  .validator((data) => z.object({ slug: slugSchema }).parse(data))
  .handler(async ({ data }) => {
    const { publicClient } = await import("@/lib/public-site.server");
    const { data: workshop, error } = await publicClient()
      .from("workshops")
      .select("google_place_id")
      .eq("slug", data.slug)
      .eq("status", "published")
      .maybeSingle();
    if (error || !workshop?.google_place_id) {
      return { ok: false as const, error: "As avaliações não estão disponíveis no momento." };
    }
    try {
      const { getGooglePlaceDetails } = await import("@/lib/google-maps.server");
      return { ok: true as const, place: await getGooglePlaceDetails(workshop.google_place_id) };
    } catch (error) {
      console.error("getPublicGooglePlaceDetails", messageFrom(error));
      return { ok: false as const, error: "Não foi possível carregar as avaliações agora." };
    }
  });
