import { MapPin, Wrench, ArrowUpRight, Clock3, ShieldCheck, Gauge } from "lucide-react";
import { LeadForm } from "@/components/site/LeadForm";
import { formatAddress, hoursSummary, whatsappLink } from "@/lib/site";
import { contrastTextColor, resolveSiteTheme } from "@/lib/site-theme";
import type { SiteData } from "@/lib/site-data";
import type { CSSProperties } from "react";

type Props = {
  site: SiteData;
  mode: "live" | "preview";
  onWhatsAppClick?: (() => void) | undefined;
};

function ContactButton({
  site,
  onWhatsAppClick,
}: {
  site: SiteData;
  onWhatsAppClick?: (() => void) | undefined;
}) {
  const link = whatsappLink(site.whatsapp, `Olá! Encontrei a ${site.name} pelo site.`);
  const className =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold shadow-lg transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  const style = {
    backgroundColor: "var(--site-accent)",
    color: contrastTextColor(site.theme.colors.accent),
  };
  if (link)
    return (
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        onClick={onWhatsAppClick}
        style={style}
        className={className}
      >
        Falar pelo WhatsApp <ArrowUpRight className="h-4 w-4" />
      </a>
    );
  if (site.phone)
    return (
      <a href={`tel:${site.phone.replace(/[^0-9+]/g, "")}`} style={style} className={className}>
        Ligar para a oficina <ArrowUpRight className="h-4 w-4" />
      </a>
    );
  return (
    <span className="inline-flex min-h-12 items-center rounded-xl bg-slate-200 px-5 text-sm font-semibold text-slate-600">
      Contato não informado
    </span>
  );
}
function Cover({ site, className = "" }: { site: SiteData; className?: string }) {
  return site.cover_url ? (
    <img
      src={site.cover_url}
      alt={`Imagem de ${site.name}`}
      width={1600}
      height={1000}
      fetchPriority="high"
      className={`h-full w-full object-cover ${className}`}
    />
  ) : (
    <div
      className={`flex h-full min-h-56 items-center justify-center bg-[var(--site-surface)] text-sm text-[var(--site-muted)] ${className}`}
    >
      Adicione uma foto da sua oficina
    </div>
  );
}
function Services({ site, compact = false }: { site: SiteData; compact?: boolean }) {
  if (!site.services.length)
    return (
      <p className="text-sm" style={{ color: "var(--site-muted)" }}>
        Os serviços cadastrados aparecerão aqui.
      </p>
    );
  return (
    <div
      className={compact ? "divide-y divide-white/10" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}
    >
      {site.services.map((service, index) => (
        <article
          key={service.id}
          className={
            compact
              ? "flex items-start gap-4 py-4"
              : "rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:bg-white/[0.08]"
          }
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
            style={{ backgroundColor: "var(--site-primary)", color: "var(--site-accent)" }}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold">{service.name}</h3>
            {service.description && (
              <p className="mt-1 text-sm leading-6" style={{ color: "var(--site-muted)" }}>
                {service.description}
              </p>
            )}
            {service.price_note && (
              <p className="mt-2 text-xs font-semibold" style={{ color: "var(--site-accent)" }}>
                {service.price_note}
              </p>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
function SiteHeader({ site }: { site: SiteData }) {
  return (
    <header className="relative z-10 flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-8">
      <a
        href="#inicio"
        className="flex min-w-0 items-center gap-3"
        aria-label={`Início — ${site.name}`}
      >
        {site.logo_url ? (
          <img
            src={site.logo_url}
            alt={`Logo de ${site.name}`}
            width={150}
            height={48}
            className="h-10 max-w-36 object-contain"
          />
        ) : (
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ backgroundColor: "var(--site-primary)", color: "var(--site-accent)" }}
          >
            <Wrench className="h-5 w-5" />
          </span>
        )}
        <span className="truncate text-base font-bold tracking-tight">{site.name}</span>
      </a>
      <nav
        aria-label="Navegação principal"
        className="hidden items-center gap-6 text-xs font-semibold sm:flex"
      >
        <a href="#servicos" className="opacity-80 transition-opacity hover:opacity-100">
          Serviços
        </a>
        <a href="#sobre" className="opacity-80 transition-opacity hover:opacity-100">
          Sobre
        </a>
        <a href="#contato" className="opacity-80 transition-opacity hover:opacity-100">
          Contato
        </a>
      </nav>
      <a
        href="#contato"
        className="inline-flex min-h-10 items-center rounded-lg px-4 text-xs font-bold"
        style={{
          backgroundColor: "var(--site-accent)",
          color: contrastTextColor(site.theme.colors.accent),
        }}
      >
        Orçamento
      </a>
    </header>
  );
}
function About({ site }: { site: SiteData }) {
  if (!site.description && !site.differentials.length) return null;
  return (
    <section
      id="sobre"
      className="grid gap-8 border-t border-white/10 px-5 py-12 sm:px-8 md:grid-cols-[.8fr_1.2fr]"
    >
      <div>
        <p
          className="text-xs font-bold uppercase tracking-[.2em]"
          style={{ color: "var(--site-accent)" }}
        >
          Confiança em cada serviço
        </p>
        <h2 className="mt-3 text-2xl font-bold">Cuidado técnico, atendimento transparente.</h2>
      </div>
      <div>
        {site.description && (
          <p className="text-sm leading-7" style={{ color: "var(--site-muted)" }}>
            {site.description}
          </p>
        )}
        {site.differentials.length > 0 && (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {site.differentials.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--site-accent)" }}
                />
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
export function WorkshopSiteRenderer({ site, mode, onWhatsAppClick }: Props) {
  const theme = resolveSiteTheme(site.theme);
  const address = formatAddress(site);
  const hours = hoursSummary(site.hours);
  const css = {
    "--site-primary": theme.colors.primary,
    "--site-accent": theme.colors.accent,
    "--site-surface": theme.colors.surface,
    "--site-bg": theme.colors.background,
    "--site-text": theme.colors.text,
    "--site-muted": theme.colors.muted,
    fontFamily: theme.fontFamily === "system" ? "system-ui, sans-serif" : "Inter, sans-serif",
    backgroundColor: theme.colors.background,
    color: theme.colors.text,
  } as CSSProperties;
  return (
    <div id="inicio" style={css} className="min-w-0 overflow-hidden">
      {site.template === "premium" ? (
        <>
          <div className="relative min-h-[520px]">
            <Cover site={site} className="absolute inset-0" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, var(--site-bg) 0%, color-mix(in srgb, var(--site-bg) 82%, transparent) 48%, transparent 100%)",
              }}
            />
            <div className="relative">
              <SiteHeader site={site} />
            </div>
            <div className="relative mx-auto flex min-h-[420px] max-w-7xl items-end px-5 pb-12 pt-16 sm:px-8 sm:pb-16">
              <div className="max-w-3xl">
                <p
                  className="text-xs font-bold uppercase tracking-[.24em]"
                  style={{ color: "var(--site-accent)" }}
                >
                  Excelência automotiva
                </p>
                <h1 className="mt-5 text-5xl font-black leading-[.98] tracking-[-.04em] sm:text-7xl">
                  {site.tagline || site.name}
                </h1>
                {site.description && (
                  <p
                    className="mt-5 max-w-xl text-sm leading-7"
                    style={{ color: "var(--site-muted)" }}
                  >
                    {site.description}
                  </p>
                )}
                <div className="mt-7">
                  <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} />
                </div>
              </div>
            </div>
          </div>
          <section id="servicos" className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p
                  className="text-xs font-bold uppercase tracking-[.2em]"
                  style={{ color: "var(--site-accent)" }}
                >
                  Especialidades
                </p>
                <h2 className="mt-2 text-3xl font-bold">Serviços com padrão elevado.</h2>
              </div>
              <span className="text-xs" style={{ color: "var(--site-muted)" }}>
                01 — {String(site.services.length).padStart(2, "0")}
              </span>
            </div>
            <Services site={site} />
          </section>
          <About site={site} />
        </>
      ) : site.template === "profissional" ? (
        <>
          <div style={{ backgroundColor: "var(--site-primary)" }}>
            <SiteHeader site={site} />
            <section className="grid min-h-[400px] md:grid-cols-[.9fr_1.1fr]">
              <div className="flex flex-col justify-center px-5 py-12 sm:px-8 md:py-16">
                <p
                  className="text-xs font-bold uppercase tracking-[.2em]"
                  style={{ color: "var(--site-accent)" }}
                >
                  Manutenção e performance
                </p>
                <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">
                  {site.tagline || site.name}
                </h1>
                {site.description && (
                  <p
                    className="mt-4 max-w-lg text-sm leading-7"
                    style={{ color: "var(--site-muted)" }}
                  >
                    {site.description}
                  </p>
                )}
                <div className="mt-7">
                  <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} />
                </div>
              </div>
              <div className="min-h-64">
                <Cover site={site} />
              </div>
            </section>
          </div>
          <section id="servicos" className="px-5 py-12 sm:px-8">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p
                  className="text-xs font-bold uppercase tracking-[.2em]"
                  style={{ color: "var(--site-accent)" }}
                >
                  O que fazemos
                </p>
                <h2 className="mt-2 text-2xl font-bold">Serviços e especialidades</h2>
              </div>
              <Gauge className="h-8 w-8" style={{ color: "var(--site-accent)" }} />
            </div>
            {site.specialties.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {site.specialties.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/10 px-3 py-2 text-xs"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
            <Services site={site} />
          </section>
          <About site={site} />
        </>
      ) : (
        <>
          <div style={{ backgroundColor: "var(--site-primary)" }}>
            <SiteHeader site={site} />
            <section className="grid gap-6 px-5 py-8 sm:px-8 sm:py-10 md:grid-cols-[1fr_.8fr] md:items-center">
              <div>
                <p
                  className="text-xs font-bold uppercase tracking-[.2em]"
                  style={{ color: "var(--site-accent)" }}
                >
                  Oficina mecânica
                </p>
                <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
                  {site.tagline || site.name}
                </h1>
                {site.description && (
                  <p className="mt-3 text-sm leading-6" style={{ color: "var(--site-muted)" }}>
                    {site.description}
                  </p>
                )}
                <div className="mt-5">
                  <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} />
                </div>
              </div>
              <div className="h-48 overflow-hidden rounded-2xl border border-white/10 sm:h-64">
                <Cover site={site} />
              </div>
            </section>
          </div>
          <section id="servicos" className="px-5 py-9 sm:px-8">
            <h2 className="mb-4 text-xl font-bold">Nossos serviços</h2>
            <Services site={site} compact />
          </section>
        </>
      )}
      {site.gallery.length > 0 && (
        <section className="border-t border-white/10 px-5 py-10 sm:px-8">
          <p
            className="text-xs font-bold uppercase tracking-[.2em]"
            style={{ color: "var(--site-accent)" }}
          >
            Estrutura e resultados
          </p>
          <h2 className="mb-5 mt-2 text-2xl font-bold">Conheça nossa oficina</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {site.gallery.map((image, index) => (
              <img
                key={image.url}
                src={image.url}
                alt={image.alt || `Foto ${index + 1} de ${site.name}`}
                width={800}
                height={600}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
            ))}
          </div>
        </section>
      )}
      <section id="contato" className="border-t border-white/10 px-5 py-12 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[.8fr_1.2fr]">
          <div>
            <p
              className="text-xs font-bold uppercase tracking-[.2em]"
              style={{ color: "var(--site-accent)" }}
            >
              Próximo passo
            </p>
            <h2 className="mt-3 text-3xl font-bold">Seu veículo merece atenção.</h2>
            <p className="mt-3 text-sm leading-6" style={{ color: "var(--site-muted)" }}>
              Fale com nossa equipe e conte o que você precisa.
            </p>
            <div className="mt-5">
              <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} />
            </div>
            {address && (
              <p
                className="mt-6 flex gap-2 text-xs leading-5"
                style={{ color: "var(--site-muted)" }}
              >
                <MapPin className="h-4 w-4 shrink-0" />
                {address}
              </p>
            )}
            {hours.length > 0 && (
              <div className="mt-5">
                <h3 className="flex items-center gap-2 text-sm font-bold">
                  <Clock3 className="h-4 w-4" />
                  Funcionamento
                </h3>
                <ul className="mt-2 space-y-1 text-xs" style={{ color: "var(--site-muted)" }}>
                  {hours.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div
            className="rounded-2xl p-4 sm:p-6"
            style={{ backgroundColor: "var(--site-surface)" }}
          >
            <LeadForm slug={site.slug} mode={mode} />
          </div>
        </div>
      </section>
      <footer
        className="border-t border-white/10 px-5 py-5 text-center text-xs sm:px-8"
        style={{ backgroundColor: "var(--site-primary)", color: "var(--site-muted)" }}
      >
        {site.name} · Todos os direitos reservados{" "}
        {mode === "preview" && <span className="ml-2">· Prévia privada</span>}
      </footer>
    </div>
  );
}
