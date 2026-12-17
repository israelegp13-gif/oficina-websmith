import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { WorkshopSiteRenderer } from "@/components/site/WorkshopSiteRenderer";
import { getPublicSite, trackEvent } from "@/lib/public-site.functions";

export const Route = createFileRoute("/oficina/$slug")({
  loader: ({ params }) => getPublicSite({ data: { slug: params.slug } }),
  head: ({ loaderData }) => {
    if (loaderData?.state !== "published") {
      return {
        meta: [
          { title: "Site indisponível | WebSmith" },
          { name: "robots", content: "noindex, nofollow" },
        ],
      };
    }

    return {
      meta: [
        { title: loaderData.seoTitle },
        { name: "description", content: loaderData.seoDescription },
        { property: "og:title", content: loaderData.seoTitle },
        { property: "og:description", content: loaderData.seoDescription },
        { property: "og:type", content: "website" },
        { name: "robots", content: "index, follow" },
      ],
    };
  },
  component: PublicWorkshopPage,
});

function PublicWorkshopPage() {
  const result = Route.useLoaderData();
  const sendEvent = useServerFn(trackEvent);
  const slug = Route.useParams().slug;

  useEffect(() => {
    if (result.state !== "published") return;
    void sendEvent({ data: { slug, type: "visit" } }).catch(() => {
      // Analytics must never prevent a visitor from using the public site.
    });
  }, [result.state, sendEvent, slug]);

  if (result.state !== "published") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3F5F7] px-5 py-16">
        <div className="max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-[#FF6B35]">WEBSMITH</p>
          <h1 className="mt-3 text-2xl font-semibold text-[#111820]">
            Este site não está disponível
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#64748B]">
            O endereço pode estar incorreto ou a oficina ainda não publicou seu site.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#111820] px-5 text-sm font-semibold text-white hover:bg-[#263544]"
          >
            Conhecer o WebSmith
          </Link>
        </div>
      </main>
    );
  }

  return (
    <WorkshopSiteRenderer
      site={result.site}
      mode="live"
      onWhatsAppClick={() => {
        void sendEvent({ data: { slug, type: "whatsapp_click" } }).catch(() => {
          // Analytics must never block the WhatsApp link.
        });
      }}
    />
  );
}
