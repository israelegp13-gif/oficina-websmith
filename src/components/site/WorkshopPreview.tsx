import { useState } from "react";
import { MapPin, Monitor, Smartphone, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TEMPLATES, formatAddress, hoursSummary, whatsappLink } from "@/lib/site";
import type { SiteData } from "@/lib/site-data";

type Props = {
  site: SiteData;
  onTemplateChange: (template: SiteData["template"]) => void;
  onSaveTemplate: () => void;
  saving: boolean;
  saved: boolean;
};

function ContactButton({ site }: { site: SiteData }) {
  const link = whatsappLink(site.whatsapp, `Olá! Encontrei a ${site.name} pelo site.`);
  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#FF6B35] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#E65322] active:scale-[0.99]"
      >
        Falar pelo WhatsApp
      </a>
    );
  }
  if (site.phone) {
    return (
      <a
        href={`tel:${site.phone.replace(/[^0-9+]/g, "")}`}
        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#FF6B35] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#E65322] active:scale-[0.99]"
      >
        Ligar para a oficina
      </a>
    );
  }
  return (
    <span className="inline-flex min-h-11 items-center rounded-lg bg-[#E2E8F0] px-5 text-sm font-semibold text-[#64748B]">
      Contato não informado
    </span>
  );
}

function ImagePlaceholder({ image, name }: { image: string | null; name: string }) {
  return image ? (
    <img src={image} alt={`Imagem de ${name}`} className="h-full w-full object-cover" />
  ) : (
    <div className="flex h-full min-h-44 items-center justify-center bg-[#E8EDF1] text-sm text-[#64748B]">
      Imagem da oficina não cadastrada
    </div>
  );
}

function Services({ site, variant }: { site: SiteData; variant: SiteData["template"] }) {
  if (!site.services.length) {
    return (
      <p className="text-sm text-slate-500">Os serviços cadastrados aparecerão nesta seção.</p>
    );
  }
  return (
    <div
      className={
        variant === "essencial" ? "divide-y divide-slate-200" : "grid gap-3 sm:grid-cols-2"
      }
    >
      {site.services.map((service) => (
        <article
          key={service.id}
          className={
            variant === "essencial" ? "py-4" : "rounded-xl border border-slate-200 bg-white p-4"
          }
        >
          <h3 className="font-semibold text-slate-900">{service.name}</h3>
          {service.description && (
            <p className="mt-1 text-sm leading-6 text-slate-600">{service.description}</p>
          )}
          {service.price_note && (
            <p className="mt-2 text-xs font-medium text-slate-500">{service.price_note}</p>
          )}
        </article>
      ))}
    </div>
  );
}

export function WorkshopPreview({ site, onTemplateChange, onSaveTemplate, saving, saved }: Props) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const address = formatAddress(site);
  const hours = hoursSummary(site.hours);
  const isPremium = site.template === "premium";
  const isProfessional = site.template === "profissional";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#111820]">Modelo do site</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Troque o modelo para comparar. Seus dados permanecem os mesmos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              aria-pressed={site.template === template.id}
              onClick={() => onTemplateChange(template.id)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2 ${site.template === template.id ? "border-[#FF6B35] bg-[#FFF4EE] text-[#A83C16]" : "border-[#E2E8F0] text-[#475569] hover:border-[#94A3B8]"}`}
            >
              {template.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#64748B]">Prévia do site · conteúdo ainda não publicado</p>
        <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-1">
          <button
            type="button"
            aria-pressed={viewport === "desktop"}
            onClick={() => setViewport("desktop")}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2 ${viewport === "desktop" ? "bg-[#111820] text-white" : "text-[#64748B]"}`}
          >
            <Monitor className="h-4 w-4" /> Desktop
          </button>
          <button
            type="button"
            aria-pressed={viewport === "mobile"}
            onClick={() => setViewport("mobile")}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2 ${viewport === "mobile" ? "bg-[#111820] text-white" : "text-[#64748B]"}`}
          >
            <Smartphone className="h-4 w-4" /> Celular
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#CBD5E1] bg-[#E8EDF1] p-3 sm:p-5">
        <div
          className={`mx-auto overflow-hidden bg-white shadow-sm transition-[max-width] duration-200 motion-reduce:transition-none ${viewport === "mobile" ? "max-w-[390px] rounded-[28px] border-[6px] border-[#111820]" : "max-w-[1100px] rounded-xl"}`}
        >
          {isPremium ? (
            <div className="font-sans text-[#17212B]">
              <header className="flex items-center justify-between border-b border-[#E7E5E4] px-6 py-5 sm:px-10">
                <div className="flex min-w-0 items-center gap-3">
                  {site.logo_url ? (
                    <img
                      src={site.logo_url}
                      alt={`Logo de ${site.name}`}
                      className="h-10 max-w-[144px] rounded-lg object-contain"
                    />
                  ) : null}
                  <span className="truncate text-lg font-bold tracking-tight">{site.name}</span>
                </div>
                <span className="text-xs text-[#64748B]">Oficina especializada</span>
              </header>
              <section className="grid md:grid-cols-[1.05fr_.95fr]">
                <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-16">
                  <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#D65A2D]">
                    Centro automotivo
                  </p>
                  <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
                    {site.tagline || site.name}
                  </h1>
                  {site.description && (
                    <p className="mt-5 max-w-lg text-sm leading-7 text-[#64748B]">
                      {site.description}
                    </p>
                  )}
                  <div className="mt-7">
                    <ContactButton site={site} />
                  </div>
                </div>
                <div className="min-h-64">
                  <ImagePlaceholder image={site.cover_url} name={site.name} />
                </div>
              </section>
              <section className="px-6 py-10 sm:px-10 sm:py-14">
                <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#E7E5E4] pb-4">
                  <h2 className="text-2xl font-semibold">Serviços</h2>
                  <span className="text-xs text-[#64748B]">O que fazemos</span>
                </div>
                <Services site={site} variant="premium" />
              </section>
            </div>
          ) : isProfessional ? (
            <div className="font-sans text-[#111820]">
              <header className="flex items-center justify-between bg-[#111820] px-6 py-5 text-white sm:px-10">
                <div className="flex items-center gap-3">
                  {site.logo_url ? (
                    <img
                      src={site.logo_url}
                      alt={`Logo de ${site.name}`}
                      className="h-10 max-w-[144px] rounded-lg bg-white object-contain"
                    />
                  ) : (
                    <Wrench className="h-7 w-7 text-[#FF6B35]" />
                  )}
                  <span className="font-semibold">{site.name}</span>
                </div>
                <span className="hidden text-xs text-slate-300 sm:block">Serviços automotivos</span>
              </header>
              <section className="grid bg-[#1B2632] text-white md:grid-cols-[1fr_.9fr]">
                <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14">
                  <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
                    {site.tagline || site.name}
                  </h1>
                  {site.description && (
                    <p className="mt-4 text-sm leading-7 text-slate-300">{site.description}</p>
                  )}
                  <div className="mt-6">
                    <ContactButton site={site} />
                  </div>
                </div>
                <div className="min-h-56">
                  <ImagePlaceholder image={site.cover_url} name={site.name} />
                </div>
              </section>
              <section className="px-6 py-10 sm:px-10">
                <h2 className="mb-5 text-2xl font-bold">Serviços e especialidades</h2>
                {site.specialties.length > 0 && (
                  <div className="mb-5 flex flex-wrap gap-2">
                    {site.specialties.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-[#F3F5F7] px-3 py-1.5 text-xs text-[#475569]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
                <Services site={site} variant="profissional" />
              </section>
            </div>
          ) : (
            <div className="font-sans text-[#111820]">
              <header className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-5 sm:px-10">
                <div className="flex items-center gap-3">
                  {site.logo_url ? (
                    <img
                      src={site.logo_url}
                      alt={`Logo de ${site.name}`}
                      className="h-10 max-w-[144px] rounded-md object-contain"
                    />
                  ) : (
                    <Wrench className="h-6 w-6 text-[#FF6B35]" />
                  )}
                  <span className="font-semibold">{site.name}</span>
                </div>
                <span className="hidden text-xs text-[#64748B] sm:block">
                  Manutenção automotiva
                </span>
              </header>
              <section className="px-6 py-10 sm:px-10 sm:py-14">
                <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                  {site.tagline || site.name}
                </h1>
                {site.description && (
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-[#64748B]">
                    {site.description}
                  </p>
                )}
                <div className="mt-6">
                  <ContactButton site={site} />
                </div>
                {site.cover_url && (
                  <div className="mt-8 max-h-72 overflow-hidden rounded-xl">
                    <img
                      src={site.cover_url}
                      alt={`Imagem de ${site.name}`}
                      className="max-h-72 w-full object-cover"
                    />
                  </div>
                )}
              </section>
              <section className="bg-[#F3F5F7] px-6 py-9 sm:px-10">
                <h2 className="mb-4 text-xl font-semibold">Serviços</h2>
                <Services site={site} variant="essencial" />
              </section>
            </div>
          )}
          {site.gallery.length > 0 && (
            <section className="border-t border-[#E2E8F0] px-6 py-8 sm:px-10">
              <h2 className="mb-4 text-lg font-semibold text-[#111820]">Estrutura da oficina</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {site.gallery.map((image, index) => (
                  <img
                    key={image.url}
                    src={image.url}
                    alt={image.alt || `Foto ${index + 1} de ${site.name}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-lg object-cover"
                  />
                ))}
              </div>
            </section>
          )}
          <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-8 sm:px-10">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h2 className="font-semibold">{site.name}</h2>
                {address && (
                  <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-[#64748B]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                    {address}
                  </p>
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold">Funcionamento</h3>
                {hours.length ? (
                  <ul className="mt-2 space-y-1 text-xs text-[#64748B]">
                    {hours.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-[#64748B]">Horários não cadastrados.</p>
                )}
              </div>
            </div>
            <p className="mt-6 text-[11px] text-[#94A3B8]">Prévia privada · Ainda não publicado</p>
          </footer>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#111820]">
            {saved
              ? "Modelo salvo"
              : "Modelo selecionado: " + TEMPLATES.find((item) => item.id === site.template)?.name}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Salvar o modelo não publica o site. Você poderá alterá-lo depois.
          </p>
        </div>
        <Button
          type="button"
          disabled={saving || saved}
          onClick={onSaveTemplate}
          className="bg-[#FF6B35] text-white hover:bg-[#E65322]"
        >
          {saving ? "Salvando..." : saved ? "Modelo salvo" : "Salvar modelo escolhido"}
        </Button>
      </div>
    </div>
  );
}
