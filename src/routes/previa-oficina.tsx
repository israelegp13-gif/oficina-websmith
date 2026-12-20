import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { WorkshopPreview } from "@/components/site/WorkshopPreview";
import { Button } from "@/components/ui/button";
import { getWorkshopSetup, saveWorkshopDesign } from "@/lib/workshop-onboarding.functions";
import { parseHours, type TemplateId } from "@/lib/site";
import { resolveSiteTheme, type SiteTheme } from "@/lib/site-theme";
import type { SiteData } from "@/lib/site-data";
import { requireAuthenticatedUser } from "@/lib/auth-session";

export const Route = createFileRoute("/previa-oficina")({
  ssr: false,
  beforeLoad: requireAuthenticatedUser,
  head: () => ({
    meta: [
      { title: "Prévia do site | WebSmith" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: WorkshopSitePreviewPage,
});

function WorkshopSitePreviewPage() {
  const navigate = useNavigate();
  const loadSetup = useServerFn(getWorkshopSetup);
  const saveDesign = useServerFn(saveWorkshopDesign);
  const [site, setSite] = useState<SiteData | null>(null);
  const [savedTemplate, setSavedTemplate] = useState<TemplateId | null>(null);
  const [savedTheme, setSavedTheme] = useState<SiteTheme | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void loadSetup()
      .then((result) => {
        if (!active) return;
        const workshop = result.workshop;
        const data: SiteData = {
          slug: workshop.slug,
          name: workshop.name,
          tagline: workshop.tagline,
          description: workshop.description,
          phone: workshop.phone,
          whatsapp: workshop.whatsapp,
          email: workshop.email,
          instagram: workshop.instagram,
          facebook: workshop.facebook,
          google_maps_url: workshop.google_maps_url,
          google_place_id: workshop.google_place_id,
          street: workshop.street,
          neighborhood: workshop.neighborhood,
          city: workshop.city,
          state: workshop.state,
          postal_code: workshop.postal_code,
          hours: parseHours(workshop.hours),
          specialties: workshop.specialties ?? [],
          differentials: workshop.differentials ?? [],
          logo_url: result.media.find((asset) => asset.kind === "logo")?.preview_url ?? null,
          cover_url: result.media.find((asset) => asset.kind === "cover")?.preview_url ?? null,
          template: workshop.template,
          theme: resolveSiteTheme(workshop.site_theme),
          services: result.services
            .filter((service) => service.active)
            .map((service) => ({
              id: service.id,
              name: service.name,
              description: service.description,
              category: service.category,
              price_note: service.price_note,
            })),
          gallery: result.media
            .filter((asset) => asset.kind === "gallery")
            .map((asset) => ({ url: asset.preview_url ?? "", alt: asset.alt }))
            .filter((image) => image.url.length > 0),
        };
        setSite(data);
        setSavedTemplate(data.template);
        setSavedTheme(data.theme);
      })
      .catch((cause) => {
        if (active)
          setError(cause instanceof Error ? cause.message : "Não foi possível carregar a prévia.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadSetup]);

  async function onSaveTemplate() {
    if (!site) return;
    setSaving(true);
    setError("");
    try {
      await saveDesign({ data: { template: site.template, theme: site.theme } });
      setSavedTemplate(site.template);
      setSavedTheme(site.theme);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível salvar o modelo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F3F5F7] text-[#111820]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/painel" aria-label="Voltar ao painel">
            <Logo tone="dark" />
          </Link>
          <Link
            to="/configurar-oficina"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] transition-colors hover:text-[#111820]"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar à configuração
          </Link>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-7 max-w-2xl">
          <p className="text-sm font-semibold text-[#E65322]">PRÉ-VISUALIZAÇÃO PRIVADA</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Veja como sua oficina vai aparecer na internet.
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#64748B]">
            Compare os modelos com as informações que você já cadastrou. Esta página é privada e não
            publica seu site.
          </p>
        </div>
        {loading ? (
          <div
            className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-sm text-[#64748B]"
            role="status"
          >
            Preparando a prévia da sua oficina...
          </div>
        ) : error && !site ? (
          <div className="rounded-xl border border-red-200 bg-white p-6">
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
            <Button
              type="button"
              className="mt-4"
              onClick={() => void navigate({ to: "/configurar-oficina" })}
            >
              Voltar à configuração
            </Button>
          </div>
        ) : site ? (
          <>
            {error && (
              <p
                role="alert"
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}
            <WorkshopPreview
              site={site}
              onTemplateChange={(template) =>
                setSite((current) => (current ? { ...current, template } : current))
              }
              onThemeChange={(theme) =>
                setSite((current) => (current ? { ...current, theme } : current))
              }
              onSaveTemplate={() => void onSaveTemplate()}
              saving={saving}
              saved={
                savedTemplate === site.template &&
                JSON.stringify(savedTheme) === JSON.stringify(site.theme)
              }
            />
            <div className="mt-7 flex flex-wrap justify-between gap-3">
              <Link
                to="/configurar-oficina"
                className="inline-flex h-11 items-center rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC]"
              >
                Continuar configuração
              </Link>
              <Link
                to="/painel"
                className="inline-flex h-11 items-center rounded-lg bg-[#111820] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1B2632]"
              >
                Voltar ao painel
              </Link>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}
