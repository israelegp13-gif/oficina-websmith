import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export async function getWorkshopMembership(context: {
  supabase: SupabaseClient<Database>;
  userId: string;
}) {
  const { data, error } = await context.supabase
    .from("workshop_members")
    .select("workshop_id, role")
    .eq("user_id", context.userId)
    .maybeSingle();
  if (error) {
    console.error("workshop membership", error.message);
    throw new Error("Não foi possível validar o acesso à oficina.");
  }
  if (!data) throw new Error("Crie ou vincule uma oficina antes de continuar.");
  return data as { workshop_id: string; role: "owner" | "editor" };
}
