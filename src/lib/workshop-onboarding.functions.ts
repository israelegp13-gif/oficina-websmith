import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { siteThemeSchema } from "@/lib/site-theme";
import { googleMapsUrlSchema, googlePlaceIdSchema } from "@/lib/google-maps";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  addressSchema,
  hoursSchema,
  serviceSchema,
  templateIdSchema,
  workshopInfoSchema,
} from "@/lib/site";

const setupSchema = workshopInfoSchema
  .extend(addressSchema.shape)
  .extend({
    hours: hoursSchema,
    specialties: z.array(z.string().trim().min(1).max(60)).max(20),
    differentials: z.array(z.string().trim().min(1).max(100)).max(10),
    template: z.enum(["essencial", "profissional", "premium"]),
    google_maps_url: googleMapsUrlSchema,
    google_place_id: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || googlePlaceIdSchema.safeParse(value).success,
        "Identificador do Google Maps inválido.",
      ),
    onboarding_step: z.number().int().min(1).max(4),
  })
  .superRefine((data, issue) => {
    if (data.google_maps_url && !data.google_place_id) {
      issue.addIssue({
        code: "custom",
        path: ["google_maps_url"],
        message: "Busque e confirme o estabelecimento antes de salvar o link.",
      });
    }
  });

const serviceInputSchema = serviceSchema.extend({
  id: z.string().uuid().optional(),
  active: z.boolean().default(true),
});

async function getMembership(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data, error } = await context.supabase
    .from("workshop_members")
    .select("workshop_id, role")
    .eq("user_id", context.userId)
    .maybeSingle();
  if (error) {
    console.error("workshop onboarding membership", error.message);
    throw new Error("Não foi possível validar o acesso à oficina.");
  }
  if (!data) throw new Error("Crie ou vincule uma oficina antes de continuar.");
  return data as { workshop_id: string; role: "owner" | "editor" };
}

export const getWorkshopSetup = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const membership = await getMembership(context);
    const [initialWorkshopResult, themeResult, servicesResult, mediaResult] = await Promise.all([
      context.supabase
        .from("workshops")
        .select(
          "id, name, slug, tagline, description, phone, whatsapp, email, instagram, facebook, street, neighborhood, city, state, postal_code, hours, specialties, differentials, template, logo_url, cover_url, google_maps_url, google_place_id, onboarding_step, onboarding_done",
        )
        .eq("id", membership.workshop_id)
        .maybeSingle(),
      context.supabase
        .from("workshops")
        .select("site_theme")
        .eq("id", membership.workshop_id)
        .maybeSingle(),
      context.supabase
        .from("services")
        .select("id, name, description, category, price_note, active, position")
        .eq("workshop_id", membership.workshop_id)
        .order("position", { ascending: true }),
      context.supabase
        .from("media_assets")
        .select("id, path, url, alt, kind")
        .eq("workshop_id", membership.workshop_id)
        .order("created_at", { ascending: false }),
    ]);

    let workshopResult = initialWorkshopResult;
    const googleMapsColumnsMissing = Boolean(
      workshopResult.error &&
      (workshopResult.error.code === "42703" ||
        workshopResult.error.message.toLowerCase().includes("google_maps_url") ||
        workshopResult.error.message.toLowerCase().includes("google_place_id")),
    );
    if (googleMapsColumnsMissing) {
      const { data, error } = await context.supabase
        .from("workshops")
        .select(
          "id, name, slug, tagline, description, phone, whatsapp, email, instagram, facebook, street, neighborhood, city, state, postal_code, hours, specialties, differentials, template, logo_url, cover_url, onboarding_step, onboarding_done",
        )
        .eq("id", membership.workshop_id)
        .maybeSingle();
      workshopResult = {
        data: data ? { ...data, google_maps_url: null, google_place_id: null } : null,
        error,
      } as typeof workshopResult;
    }

    const themeColumnMissing = Boolean(
      themeResult.error &&
      (themeResult.error.code === "42703" ||
        themeResult.error.message.toLowerCase().includes("site_theme")),
    );
    if (
      workshopResult.error ||
      (!themeColumnMissing && themeResult.error) ||
      servicesResult.error ||
      mediaResult.error
    ) {
      console.error(
        "getWorkshopSetup",
        workshopResult.error?.message ??
          servicesResult.error?.message ??
          mediaResult.error?.message,
      );
      throw new Error("Não foi possível carregar a configuração da oficina.");
    }
    if (!workshopResult.data) throw new Error("Oficina não encontrada.");
    const media = await Promise.all(
      (mediaResult.data ?? []).map(async (asset) => {
        const { data: signed, error: signedError } = await context.supabase.storage
          .from("workshop-media")
          .createSignedUrl(asset.path, 15 * 60);
        if (signedError) {
          console.error("getWorkshopSetup media preview", signedError.message);
        }
        return { ...asset, preview_url: signed?.signedUrl ?? null };
      }),
    );

    return {
      workshop: {
        ...workshopResult.data,
        site_theme: themeColumnMissing ? null : (themeResult.data?.site_theme ?? null),
      },
      services: servicesResult.data ?? [],
      media,
      role: membership.role,
    };
  });

export const saveWorkshopSetup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data) => setupSchema.parse(data))
  .handler(async ({ data, context }) => {
    const membership = await getMembership(context);
    const { onboarding_step, ...profile } = data;
    const updateValues = {
      ...profile,
      google_maps_url: profile.google_maps_url || null,
      google_place_id: profile.google_place_id || null,
      onboarding_step,
    };
    let { error } = await context.supabase
      .from("workshops")
      .update(updateValues)
      .eq("id", membership.workshop_id);

    if (
      error &&
      (error.code === "42703" ||
        error.message.includes("google_maps_url") ||
        error.message.includes("google_place_id"))
    ) {
      if (profile.google_maps_url || profile.google_place_id) {
        throw new Error(
          "A estrutura do Google Maps ainda não foi ativada no banco de dados. Aplique a migration 0003_workshop_google_maps.sql e tente novamente.",
        );
      }
      const { google_maps_url, google_place_id, ...legacyProfile } = profile;
      void google_maps_url;
      void google_place_id;
      const retry = await context.supabase
        .from("workshops")
        .update({ ...legacyProfile, onboarding_step })
        .eq("id", membership.workshop_id);
      error = retry.error;
    }

    if (error) {
      console.error("saveWorkshopSetup", error.message);
      throw new Error("Não foi possível salvar os dados. Tente novamente.");
    }
    return { ok: true as const };
  });

export const saveWorkshopService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data) =>
    z
      .discriminatedUnion("action", [
        z.object({ action: z.literal("delete"), id: z.string().uuid() }),
        z.object({ action: z.literal("save") }).extend(serviceInputSchema.shape),
      ])
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const membership = await getMembership(context);
    if (data.action === "delete") {
      const { error } = await context.supabase
        .from("services")
        .delete()
        .eq("id", data.id)
        .eq("workshop_id", membership.workshop_id);
      if (error) {
        console.error("deleteWorkshopService", error.message);
        throw new Error("Não foi possível remover o serviço.");
      }
      return { ok: true as const };
    }

    const { id } = data;
    const service = {
      name: data.name,
      description: data.description,
      category: data.category,
      price_note: data.price_note,
      active: data.active,
    };
    if (id) {
      const { error } = await context.supabase
        .from("services")
        .update(service)
        .eq("id", id)
        .eq("workshop_id", membership.workshop_id);
      if (error) {
        console.error("updateWorkshopService", error.message);
        throw new Error("Não foi possível atualizar o serviço.");
      }
    } else {
      const { count, error: countError } = await context.supabase
        .from("services")
        .select("id", { count: "exact", head: true })
        .eq("workshop_id", membership.workshop_id);
      if (countError) throw new Error("Não foi possível validar os serviços.");
      const { error } = await context.supabase.from("services").insert({
        ...service,
        workshop_id: membership.workshop_id,
        position: count ?? 0,
      });
      if (error) {
        console.error("createWorkshopService", error.message);
        throw new Error("Não foi possível cadastrar o serviço.");
      }
    }
    return { ok: true as const };
  });

export const finishWorkshopOnboarding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const membership = await getMembership(context);
    const [{ data: workshop, error: workshopError }, { count, error: servicesError }] =
      await Promise.all([
        context.supabase
          .from("workshops")
          .select("name, whatsapp, phone")
          .eq("id", membership.workshop_id)
          .maybeSingle(),
        context.supabase
          .from("services")
          .select("id", { count: "exact", head: true })
          .eq("workshop_id", membership.workshop_id)
          .eq("active", true),
      ]);
    if (workshopError || servicesError || !workshop) {
      throw new Error("Não foi possível validar a configuração da oficina.");
    }
    const digits = (workshop.whatsapp || workshop.phone || "").replace(/\\D/g, "");
    if (workshop.name.trim().length < 2 || digits.length < 10 || (count ?? 0) < 1) {
      throw new Error("Informe um contato e cadastre pelo menos um serviço ativo.");
    }
    const { error } = await context.supabase
      .from("workshops")
      .update({ onboarding_done: true, onboarding_step: 4 })
      .eq("id", membership.workshop_id);
    if (error) {
      console.error("finishWorkshopOnboarding", error.message);
      throw new Error("Não foi possível concluir a configuração.");
    }
    return { ok: true as const };
  });

export const saveWorkshopTemplate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data) => z.object({ template: templateIdSchema }).parse(data))
  .handler(async ({ data, context }) => {
    const membership = await getMembership(context);
    const { error } = await context.supabase
      .from("workshops")
      .update({ template: data.template })
      .eq("id", membership.workshop_id);
    if (error) {
      console.error("saveWorkshopTemplate", error.message);
      throw new Error("Não foi possível salvar o modelo escolhido.");
    }
    return { ok: true as const };
  });

export const saveWorkshopDesign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data) => z.object({ template: templateIdSchema, theme: siteThemeSchema }).parse(data))
  .handler(async ({ data, context }) => {
    const membership = await getMembership(context);
    const { error } = await context.supabase
      .from("workshops")
      .update({ template: data.template, site_theme: data.theme as Json })
      .eq("id", membership.workshop_id);
    if (error) {
      console.error("saveWorkshopDesign", error.message);
      throw new Error("Não foi possível salvar o design do site.");
    }
    return { ok: true as const };
  });
