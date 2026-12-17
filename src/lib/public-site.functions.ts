import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { leadSchema, slugSchema } from "./site";
import type { PublicSiteResult } from "./site-data";

export const getPublicSite = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ slug: slugSchema }).strict().parse(data))
  .handler(async ({ data }): Promise<PublicSiteResult> => {
    const { readPublicSite } = await import("./public-site.server");
    return readPublicSite(data.slug);
  });

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((data) => leadSchema.parse(data))
  .handler(async ({ data }) => {
    const { createPublicLead } = await import("./public-site.server");
    return createPublicLead(data);
  });

export const trackEvent = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ slug: slugSchema, type: z.enum(["visit", "whatsapp_click"]) }).parse(data),
  )
  .handler(async ({ data }) => {
    const { recordPublicEvent } = await import("./public-site.server");
    return recordPublicEvent(data);
  });
