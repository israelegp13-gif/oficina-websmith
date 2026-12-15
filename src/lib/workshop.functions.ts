import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { slugSchema } from "@/lib/site";

const createWorkshopSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome da oficina.").max(120),
  slug: slugSchema,
});

export const getMyWorkshop = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: membership, error: membershipError } = await context.supabase
      .from("workshop_members")
      .select("workshop_id, role")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (membershipError) {
      console.error("getMyWorkshop membership", membershipError.message);
      throw new Error("Não foi possível carregar os dados da oficina.");
    }
    if (!membership) return { workshop: null };

    const { data: workshop, error } = await context.supabase
      .from("workshops")
      .select("id, name, slug, status, onboarding_done")
      .eq("id", membership.workshop_id)
      .maybeSingle();

    if (error) {
      console.error("getMyWorkshop workshop", error.message);
      throw new Error("Não foi possível carregar os dados da oficina.");
    }

    return { workshop: workshop ? { ...workshop, role: membership.role } : null };
  });

export const createWorkshop = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => createWorkshopSchema.parse(data))
  .handler(async ({ data, context }) => {
    const name = data.name.trim();
    const slug = data.slug.trim().toLowerCase();
    const { data: workshopId, error } = await context.supabase.rpc("create_workshop", {
      _name: name,
      _slug: slug,
    });

    if (error) {
      if (error.code === "23505") {
        return { ok: false as const, error: "Este endereço já está sendo usado. Escolha outro." };
      }
      if (error.message.toLowerCase().includes("already has a workshop")) {
        return { ok: false as const, error: "Sua conta já está vinculada a uma oficina." };
      }
      console.error("createWorkshop", error.message);
      return { ok: false as const, error: "Não foi possível criar a oficina. Tente novamente." };
    }

    return { ok: true as const, workshopId };
  });
