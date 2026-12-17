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

  const { data: currentWorkshop, error: workshopReadError } = await context.supabase
    .from("workshops")
    .select("name,slug,whatsapp,phone,status,published_at")
    .eq("id", membership.workshop_id)
    .maybeSingle();

  if (workshopReadError || !currentWorkshop) {
    console.error(
      "updateWorkshopPublication workshop",
      workshopReadError?.message ?? "Workshop not found",
    );
    throw new Error("Não foi possível validar os dados da oficina.");
  }

  if (action === "publish") {
    const { count, error: servicesError } = await context.supabase
      .from("services")
      .select("id", { count: "exact", head: true })
      .eq("workshop_id", membership.workshop_id)
      .eq("active", true);

    if (servicesError) {
      console.error("updateWorkshopPublication services", servicesError.message);
      throw new Error("Não foi possível validar os serviços da oficina.");
    }

    const blockers = publishBlockers(currentWorkshop, count ?? 0);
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
            currentWorkshop.status === "published" && currentWorkshop.published_at
              ? currentWorkshop.published_at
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
