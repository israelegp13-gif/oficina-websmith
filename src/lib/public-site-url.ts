import type { slugSchema } from "@/lib/site";
import type { z } from "zod";

export const PUBLIC_SITE_ORIGIN = "https://autosites.lovable.app";

type WorkshopSlug = z.infer<typeof slugSchema>;

export function publicWorkshopPath(slug: WorkshopSlug): string {
  return `/oficina/${slug}`;
}

export function publicWorkshopUrl(slug: WorkshopSlug): string {
  return `${PUBLIC_SITE_ORIGIN}${publicWorkshopPath(slug)}`;
}
