import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { getWorkshopMembership } from "./workshop-access.server";
import { publishBlockers } from "./site";

export type PublicationResult =
  | {
      ok: true;
      workshop: { slug: string; status: "draft" | "published"; published_at: string | null };
    }
  | { ok: false; code: "incomplete"; error: string; blockers: string[] }
  | { ok: false; code: "failed"; error: string; blockers: [] };

export async function updateWorkshopPublication(
  context: { supabase: SupabaseClient<Database>; userId: string },
  action: "publish" | "unpublish",
  now = new Date(),
): Promise<PublicationResult> {
  const membership = await getWorkshopMembership(context);

  if (action === "publish") {
    const [workshopResult, servicesResult] = await Promise.all([
      context.supabase
        .from("workshops")
        .select("name,slug,whatsapp,phone,status,published_at")
        .eq("id", membership.workshop_id)
        .maybeSingle(),
      context.supabase
        .from("services")
        .select("id", { count: "exact", head: true })
        .eq("workshop_id", membership.workshop_id)
        .eq("active", true),
    ]);

    if (workshopResult.error || servicesResult.error || !workshopResult.data) {
      console.error(
        "updateWorkshopPublication validation",
        workshopResult.error?.message ?? servicesResult.error?.message,
      );
      throw new Error("Não foi possível validar os dados para publicação.");
    }

    const blockers = publishBlockers(workshopResult.data, servicesResult.count ?? 0);
    if (blockers.length) {
      return {
        ok: false,
        code: "incomplete",
        error: "Complete os itens pendentes antes de publicar.",
        blockers,
      };
    }
  }

  const values =
    action === "publish"
      ? {
          status: "published" as const,
          // Preserve the original publication date when a site is republished.
          published_at:
            workshopResult.data?.status === "published" && workshopResult.data.published_at
              ? workshopResult.data.published_at
              : now.toISOString(),
        }
      : { status: "draft" as const, published_at: null };
  const { data: workshop, error } = await context.supabase
    .from("workshops")
    .update(values)
    .eq("id", membership.workshop_id)
    .select("slug,status,published_at")
    .single();

  if (error || !workshop) {
    console.error("updateWorkshopPublication", error?.message ?? "Nenhuma linha atualizada");
    return {
      ok: false,
      code: "failed",
      error: "Não foi possível alterar a publicação. Tente novamente.",
      blockers: [],
    };
  }

  return { ok: true, workshop };
}
