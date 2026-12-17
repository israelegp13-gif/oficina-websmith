import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const publicationActionSchema = z
  .object({ action: z.enum(["publish", "unpublish"]) })
  .strict();

export const setWorkshopPublication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => publicationActionSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { updateWorkshopPublication } = await import("./workshop-publication.server");
    return updateWorkshopPublication(context, data.action);
  });
