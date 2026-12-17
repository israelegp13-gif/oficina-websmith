import { useEffect } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { WorkshopSiteRenderer } from "@/components/site/WorkshopSiteRenderer";
import { getPublicSite, trackEvent } from "@/lib/public-site.functions";

export const Route = createFileRoute("/oficina/$slug")({
  loader: async ({ params }) => {
    const result = await getPublicSite({ data: { slug: params.slug } });
    if (result.state !== "published") throw notFound();
    return result;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.seoTitle ?? "Site da oficina" },
      { name: "description", content: loaderData?.seoDescription ?? "Conheça nossa oficina." },
      { property: "og:title", content: loaderData?.seoTitle ?? "Site da oficina" },
      {
        property: "og:description",
        content: loaderData?.seoDescription ?? "Conheça nossa oficina.",
      },
    ],
  }),
  component: PublicWorkshopPage,
});

function PublicWorkshopPage() {
  const { site } = Route.useLoaderData();
  const sendEvent = useServerFn(trackEvent);

  useEffect(() => {
    void sendEvent({ data: { slug: site.slug, type: "visit" } }).catch(() => {
      // Analytics must never prevent the public site from rendering.
    });
  }, [sendEvent, site.slug]);

  const handleWhatsAppClick = () => {
    void sendEvent({ data: { slug: site.slug, type: "whatsapp_click" } }).catch(() => {
      // Contact navigation remains available if analytics is unavailable.
    });
  };

  return <WorkshopSiteRenderer site={site} mode="live" onWhatsAppClick={handleWhatsAppClick} />;
}
