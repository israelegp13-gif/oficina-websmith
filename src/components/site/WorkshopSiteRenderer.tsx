import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  CalendarCheck,
  CarFront,
  CheckCircle2,
  Clock3,
  Disc3,
  Droplets,
  Gauge,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Snowflake,
  Wrench,
  X,
  Zap,
  Star,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import { LeadForm } from "@/components/site/LeadForm";
import { useServerFn } from "@tanstack/react-start";
import {
  getPublicGooglePlaceDetails,
  getWorkshopGooglePlaceDetails,
} from "@/lib/google-maps.functions";
import type { GooglePlaceDetails, GooglePlaceReview } from "@/lib/google-maps";
import { formatAddress, hoursSummary, whatsappLink } from "@/lib/site";
import { resolveSiteTheme } from "@/lib/site-theme";
import type { SiteData, SiteService } from "@/lib/site-data";
import type { CSSProperties } from "react";

type Props = {
  site: SiteData;
  mode: "live" | "preview";
  onWhatsAppClick?: (() => void) | undefined;
};

const NAV_ITEMS = [
  { href: "#inicio", label: "Início" },
  { href: "#servicos", label: "Serviços" },
  { href: "#sobre", label: "Sobre" },
  { href: "#contato", label: "Contato" },
];

const WHATSAPP = "#15803D";
const WHATSAPP_HOVER = "#166534";

function serviceIcon(name: string): LucideIcon {
  const value = name.toLocaleLowerCase("pt-BR");
  if (/freio|disco|pastilha/.test(value)) return Disc3;
  if (/ar.?condicionado|climatiza/.test(value)) return Snowflake;
  if (/elétr|eletrôn|bateria|injeção/.test(value)) return Zap;
  if (/óleo|filtro|lubrifica/.test(value)) return Droplets;
  if (/diagnóstico|scanner|motor|revisão/.test(value)) return Gauge;
  if (/suspensão|direção|alinhamento|pneu/.test(value)) return CarFront;
  return Wrench;
}

function ContactButton({
  site,
  onWhatsAppClick,
  message,
  compact = false,
}: {
  site: SiteData;
  onWhatsAppClick?: (() => void) | undefined;
  message?: string;
  compact?: boolean;
}) {
  const link = whatsappLink(
    site.whatsapp,
    message ?? `Olá! Encontrei a ${site.name} pelo site e gostaria de solicitar um orçamento.`,
  );
  const className = `group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-white shadow-lg shadow-emerald-950/20 transition-[transform,background-color,box-shadow] duration-150 motion-reduce:transition-none hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 motion-reduce:transform-none ${compact ? "min-h-10 px-4 text-xs" : ""}`;
  const style = { backgroundColor: WHATSAPP };
  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        onClick={onWhatsAppClick}
        style={style}
        onMouseEnter={(event) => (event.currentTarget.style.backgroundColor = WHATSAPP_HOVER)}
        onMouseLeave={(event) => (event.currentTarget.style.backgroundColor = WHATSAPP)}
        className={className}
      >
        <MessageCircle className="h-4 w-4" />
        {compact ? "Pedir orçamento" : "Orçamento pelo WhatsApp"}
        <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
    );
  }
  if (site.phone) {
    return (
      <a href={`tel:${site.phone.replace(/[^0-9+]/g, "")}`} style={style} className={className}>
        <Phone className="h-4 w-4" /> Ligar para a oficina
      </a>
    );
  }
  return (
    <a
      href="#contato"
      className="inline-flex min-h-12 items-center rounded-xl bg-slate-200 px-5 text-sm font-semibold text-slate-700"
    >
      Fale com a oficina
    </a>
  );
}

function FloatingCallButton({ site }: { site: SiteData }) {
  if (!site.phone) return null;
  const phone = site.phone.replace(/[^0-9+]/g, "");
  if (!phone) return null;

  return (
    <a
      href={`tel:${phone}`}
      aria-label={`Ligar para ${site.name}`}
      className="fixed bottom-5 right-4 z-[60] inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#15803D] px-5 text-sm font-bold text-white shadow-[0_12px_32px_rgba(0,0,0,0.35)] transition-[transform,background-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[#166534] hover:shadow-xl active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 motion-reduce:transform-none motion-reduce:transition-none sm:bottom-6 sm:right-6"
    >
      <Phone className="h-4 w-4" />
      Ligar para oficina
    </a>
  );
}

function Cover({
  site,
  className = "",
  priority = false,
}: {
  site: SiteData;
  className?: string;
  priority?: boolean;
}) {
  return site.cover_url ? (
    <img
      src={site.cover_url}
      alt={`Estrutura e serviços da ${site.name}`}
      width={1600}
      height={1000}
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
      className={`h-full w-full object-cover ${className}`}
    />
  ) : (
    <div
      aria-hidden="true"
      className={`relative flex h-full min-h-64 items-center justify-center overflow-hidden ${className}`}
      style={{
        background:
          "radial-gradient(ellipse at 72% 35%, color-mix(in srgb, var(--site-accent) 35%, transparent), transparent 42%), linear-gradient(135deg, var(--site-primary), var(--site-bg) 72%)",
      }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[var(--site-accent)] shadow-2xl">
        <Gauge className="h-14 w-14" strokeWidth={1.1} />
      </div>
    </div>
  );
}

function SiteHeader({
  site,
  onWhatsAppClick,
  premium = false,
}: {
  site: SiteData;
  onWhatsAppClick?: (() => void) | undefined;
  premium?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("#inicio");
  const navItems = useMemo(
    () =>
      site.google_place_id
        ? [
            ...NAV_ITEMS.slice(0, 3),
            { href: "#localizacao", label: "Localização" },
            ...NAV_ITEMS.slice(3),
          ]
        : NAV_ITEMS,
    [site.google_place_id],
  );

  useEffect(() => {
    const sections = navItems
      .map(({ href }) => document.querySelector(href))
      .filter((section): section is Element => section !== null);
    if (!("IntersectionObserver" in window) || sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-22% 0px -62% 0px", threshold: [0, 0.15, 0.4] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [navItems]);

  const linkClass = (href: string) =>
    `relative py-2 text-sm font-semibold transition-colors duration-150 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-[var(--site-accent)] after:transition-transform after:duration-200 ${active === href ? "text-white after:scale-x-100" : "text-white/65 after:scale-x-0 hover:text-white"}`;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-white/10 backdrop-blur-xl ${premium ? "bg-slate-950/75" : "bg-[color-mix(in_srgb,var(--site-primary)_94%,transparent)]"}`}
    >
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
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
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: "var(--site-surface)", color: "var(--site-accent)" }}
            >
              <Wrench className="h-5 w-5" />
            </span>
          )}
          <span className="truncate text-base font-extrabold tracking-tight">{site.name}</span>
        </a>
        <nav aria-label="Navegação principal" className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={active === item.href ? "location" : undefined}
              className={linkClass(item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="hidden sm:block">
          <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} compact />
        </div>
        <button
          type="button"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-accent)] lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {menuOpen && (
        <nav
          id="mobile-site-navigation"
          aria-label="Navegação móvel"
          className="border-t border-white/10 bg-[var(--site-primary)] px-5 py-4 lg:hidden"
        >
          <div className="mx-auto grid max-w-7xl gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 sm:hidden">
              <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

function SectionHeading({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy?: string | undefined;
}) {
  return (
    <div className="mb-8 max-w-2xl" data-scroll-reveal>
      <p className="mb-3 flex items-center gap-3 text-xs font-bold tracking-[0.14em] text-[var(--site-accent)]">
        <span className="h-px w-8 bg-[var(--site-accent)]" />
        {eyebrow}
      </p>
      <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.035em] sm:text-4xl">
        {title}
      </h2>
      {copy && (
        <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--site-muted)] sm:text-base">
          {copy}
        </p>
      )}
    </div>
  );
}

function Services({
  site,
  compact = false,
  onWhatsAppClick,
}: {
  site: SiteData;
  compact?: boolean;
  onWhatsAppClick?: (() => void) | undefined;
}) {
  if (!site.services.length) {
    return (
      <p className="text-sm text-[var(--site-muted)]">Os serviços cadastrados aparecerão aqui.</p>
    );
  }
  return (
    <div
      className={compact ? "grid gap-2 sm:grid-cols-2" : "grid gap-3 sm:grid-cols-2 xl:grid-cols-3"}
    >
      {site.services.map((service, index) => (
        <ServiceCard
          key={service.id}
          site={site}
          service={service}
          index={index}
          compact={compact}
          onWhatsAppClick={onWhatsAppClick}
        />
      ))}
    </div>
  );
}

function ServiceCard({
  site,
  service,
  index,
  compact,
  onWhatsAppClick,
}: {
  site: SiteData;
  service: SiteService;
  index: number;
  compact: boolean;
  onWhatsAppClick?: (() => void) | undefined;
}) {
  const Icon = serviceIcon(service.name);
  const href = whatsappLink(
    site.whatsapp,
    `Olá! Gostaria de solicitar um orçamento para ${service.name} na ${site.name}.`,
  );
  const content = (
    <>
      <span
        className={`flex shrink-0 items-center justify-center rounded-xl text-[var(--site-accent)] transition-colors duration-150 group-hover:bg-[var(--site-accent)] group-hover:text-slate-950 ${compact ? "h-10 w-10 bg-white/[0.06]" : "h-12 w-12 bg-[var(--site-primary)]"}`}
      >
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold tracking-tight">{service.name}</span>
        {service.description && (
          <span className="mt-1 block text-sm leading-6 text-[var(--site-muted)]">
            {service.description}
          </span>
        )}
        {service.price_note && (
          <span className="mt-2 block text-xs font-semibold text-[var(--site-accent)]">
            {service.price_note}
          </span>
        )}
      </span>
      {!compact && (
        <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--site-muted)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      )}
    </>
  );
  const className = `group flex min-h-full items-start gap-4 rounded-2xl border border-white/10 p-4 transition-[border-color,background-color,transform] duration-200 motion-reduce:transition-none hover:-translate-y-1 hover:border-[var(--site-accent)]/45 hover:bg-white/[0.06] active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-accent)] motion-reduce:transform-none ${compact ? "bg-white/[0.025] py-3" : "bg-[var(--site-surface)]/55 p-5"}`;
  if (href)
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={onWhatsAppClick}
        aria-label={`Solicitar orçamento para ${service.name} pelo WhatsApp`}
        className={className}
      >
        {content}
      </a>
    );
  return (
    <a href="#contato" className={className} aria-label={`Consultar sobre ${service.name}`}>
      {content}
    </a>
  );
}

function About({ site }: { site: SiteData }) {
  if (!site.description && !site.differentials.length && !site.specialties.length) return null;
  return (
    <section
      id="sobre"
      className="scroll-mt-24 border-t border-white/10 px-5 py-14 sm:px-8 lg:py-20"
    >
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow="A oficina" title="Confiança construída em cada serviço." />
          {site.city && (
            <p className="flex items-center gap-2 text-sm text-[var(--site-muted)]">
              <MapPin className="h-4 w-4 text-[var(--site-accent)]" />
              {[site.city, site.state].filter(Boolean).join(" — ")}
            </p>
          )}
        </div>
        <div>
          {site.description && (
            <p className="max-w-2xl text-base leading-8 text-[var(--site-muted)]">
              {site.description}
            </p>
          )}
          {site.differentials.length > 0 && (
            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {site.differentials.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-6">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--site-accent)]" />
                  {item}
                </li>
              ))}
            </ul>
          )}
          {site.specialties.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-2">
              {site.specialties.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-[var(--site-muted)]"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function PreventiveBanner({
  site,
  onWhatsAppClick,
}: {
  site: SiteData;
  onWhatsAppClick?: (() => void) | undefined;
}) {
  return (
    <section className="px-5 py-8 sm:px-8 lg:py-12" data-scroll-reveal>
      <div className="relative mx-auto flex max-w-7xl flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-[var(--site-primary)] sm:flex-row sm:items-center">
        <div className="relative z-10 flex-1 p-6 sm:p-9 lg:p-12">
          <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--site-accent)]/15 text-[var(--site-accent)]">
            <CalendarCheck className="h-5 w-5" />
          </span>
          <p className="text-xs font-bold tracking-[0.14em] text-[var(--site-accent)]">
            CUIDE ANTES DE PRECISAR
          </p>
          <h2 className="mt-3 max-w-lg text-2xl font-extrabold leading-tight tracking-[-0.03em] sm:text-3xl">
            Manutenção preventiva é tranquilidade na estrada.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--site-muted)]">
            Revisões periódicas ajudam a identificar desgastes, preservar o desempenho e evitar
            surpresas no caminho.
          </p>
          <div className="mt-6">
            <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} compact />
          </div>
        </div>
        <div className="relative h-48 w-full shrink-0 sm:h-auto sm:min-h-[300px] sm:w-[38%]">
          <Cover site={site} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--site-primary)] via-[var(--site-primary)]/35 to-transparent sm:bg-gradient-to-r" />
        </div>
      </div>
    </section>
  );
}

function GoogleMapsSection({ site, mode }: { site: SiteData; mode: "live" | "preview" }) {
  const loadPublicDetails = useServerFn(getPublicGooglePlaceDetails);
  const loadPreviewDetails = useServerFn(getWorkshopGooglePlaceDetails);
  const [place, setPlace] = useState<GooglePlaceDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!site.google_place_id) return;
    let active = true;
    let requested = false;

    const load = async () => {
      if (requested) return;
      requested = true;
      setLoading(true);
      setError("");
      try {
        const result =
          mode === "live"
            ? await loadPublicDetails({ data: { slug: site.slug } })
            : await loadPreviewDetails({ data: { placeId: site.google_place_id! } });
        if (!active) return;
        if (result.ok) setPlace(result.place);
        else setError(result.error);
      } catch {
        if (active) setError("Não foi possível carregar as avaliações do Google Maps agora.");
      } finally {
        if (active) setLoading(false);
      }
    };

    const target = sectionRef.current;
    if (!target || typeof IntersectionObserver === "undefined") {
      void load();
      return () => {
        active = false;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void load();
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px", threshold: 0.01 },
    );
    observer.observe(target);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [site.google_place_id, site.slug, mode, loadPublicDetails, loadPreviewDetails]);

  if (!site.google_place_id) return null;
  const mapsUrl = place?.googleMapsUrl ?? site.google_maps_url ?? undefined;
  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(`place_id:${site.google_place_id}`)}&output=embed`;

  return (
    <section
      id="localizacao"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-white/10 px-5 py-14 sm:px-8 lg:py-20"
      data-scroll-reveal
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Onde estamos"
            title="Encontre nossa oficina."
            copy="Veja nossa localização e confira as experiências compartilhadas por clientes no Google Maps."
          />
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-4 text-xs font-semibold transition hover:border-[var(--site-accent)] hover:text-white"
            >
              Abrir no Google Maps <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
        <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="min-h-[280px] overflow-hidden rounded-2xl border border-white/10 bg-[var(--site-surface)]">
            {place && (
              <div className="border-b border-white/10 p-4">
                <p className="text-sm font-bold">{place.name}</p>
                {place.address && (
                  <p className="mt-1 text-xs leading-5 text-[var(--site-muted)]">{place.address}</p>
                )}
              </div>
            )}
            <iframe
              title={`Localização de ${site.name} no Google Maps`}
              src={mapEmbedUrl}
              width="100%"
              height="100%"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="min-h-[280px] w-full border-0"
              allowFullScreen
            />
          </div>
          <div className="rounded-2xl border border-white/10 bg-[var(--site-surface)]/65 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[var(--site-accent)]">
                  AVALIAÇÕES DE CLIENTES
                </p>
                <h3 className="mt-1 text-lg font-bold">O que dizem sobre nós</h3>
              </div>
            </div>
            {loading && (
              <p role="status" className="mt-5 text-sm text-[var(--site-muted)]">
                Carregando avaliações atualizadas...
              </p>
            )}
            {error && (
              <p role="status" className="mt-5 text-sm text-[var(--site-muted)]">
                {error}{" "}
                {mapsUrl && (
                  <a href={mapsUrl} target="_blank" rel="noreferrer" className="underline">
                    Ver no Google Maps.
                  </a>
                )}
              </p>
            )}
            {place && (
              <>
                <div className="mt-5 flex flex-wrap items-center gap-3 border-b border-white/10 pb-5">
                  {place.rating !== null && (
                    <span className="text-3xl font-black tabular-nums">
                      {place.rating.toFixed(1).replace(".", ",")}
                    </span>
                  )}
                  <span>
                    <span
                      className="flex items-center gap-0.5 text-amber-400"
                      aria-label={`Nota ${place.rating ?? "não disponível"} de 5`}
                    >
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          className={`h-4 w-4 ${place.rating !== null && index < Math.round(place.rating) ? "fill-current" : ""}`}
                        />
                      ))}
                    </span>
                    <span className="mt-1 block text-xs text-[var(--site-muted)]">
                      {place.reviewCount.toLocaleString("pt-BR")} avaliações no Google
                    </span>
                  </span>
                </div>
                {place.reviews.length > 0 ? (
                  <div className="mt-4 space-y-4">
                    {place.reviews.map((review, index) => (
                      <GoogleReviewCard
                        key={`${review.authorName}-${index}`}
                        review={review}
                        fallbackUrl={mapsUrl}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-[var(--site-muted)]">
                    Ainda não há avaliações públicas disponíveis para exibir.
                  </p>
                )}
                <p className="mt-5 border-t border-white/10 pt-4 text-[11px] leading-5 text-[var(--site-muted)]">
                  Avaliações exibidas por relevância, conforme fornecidas pelo Google Maps. O Google
                  verifica e remove conteúdo falso quando identificado, mas não verifica
                  individualmente todas as avaliações.
                </p>
              </>
            )}
            {!loading && !error && !place && (
              <p className="mt-5 text-sm text-[var(--site-muted)]">
                As avaliações serão carregadas quando esta seção aparecer na tela.
              </p>
            )}
            <p
              className="mt-4 whitespace-nowrap border-t border-white/10 pt-3 font-sans text-xs font-normal text-white"
              translate="no"
            >
              Google Maps
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function GoogleReviewCard({
  review,
  fallbackUrl,
}: {
  review: GooglePlaceReview;
  fallbackUrl?: string | undefined;
}) {
  const sourceUrl = review.googleMapsUrl ?? fallbackUrl;
  return (
    <article className="border-b border-white/10 pb-4 last:border-b-0 last:pb-0">
      <div className="flex items-start gap-3">
        {review.authorPhotoUrl ? (
          <img
            src={review.authorPhotoUrl}
            alt=""
            loading="lazy"
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-bold"
          >
            {review.authorName.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {review.authorProfileUrl ? (
              <a
                href={review.authorProfileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold hover:underline"
              >
                {review.authorName}
              </a>
            ) : (
              <span className="text-sm font-semibold">{review.authorName}</span>
            )}
            {review.relativeDate && (
              <span className="text-[11px] text-[var(--site-muted)]">{review.relativeDate}</span>
            )}
          </div>
          <span
            className="mt-1 flex items-center gap-0.5 text-amber-400"
            aria-label={`Avaliação de ${review.rating} de 5`}
          >
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                className={`h-3 w-3 ${index < review.rating ? "fill-current" : ""}`}
              />
            ))}
          </span>
        </div>
      </div>
      {review.text && (
        <p className="mt-3 text-sm leading-6 text-[var(--site-muted)]">{review.text}</p>
      )}
      {review.isTranslated && (
        <p className="mt-1 text-[11px] text-[var(--site-muted)]">
          Traduzida pelo Google. Consulte o original no Google Maps.
        </p>
      )}
      {sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--site-accent)] hover:underline"
        >
          Ver avaliação no Google Maps <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </article>
  );
}

function ContactSection({
  site,
  mode,
  onWhatsAppClick,
}: {
  site: SiteData;
  mode: "live" | "preview";
  onWhatsAppClick?: (() => void) | undefined;
}) {
  const address = formatAddress(site);
  const hours = hoursSummary(site.hours);
  return (
    <section
      id="contato"
      className="scroll-mt-24 border-t border-white/10 px-5 py-14 sm:px-8 lg:py-20"
    >
      <div className="mx-auto grid max-w-7xl gap-9 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Vamos conversar"
            title="Seu próximo cuidado começa aqui."
            copy="Conte o que seu veículo precisa. Nossa equipe pode orientar você sobre o próximo passo."
          />
          <div className="mt-6">
            <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} />
          </div>
          <div className="mt-8 space-y-4 text-sm text-[var(--site-muted)]">
            {address && (
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--site-accent)]" />
                <span>{address}</span>
              </p>
            )}
            {site.phone && (
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-[var(--site-accent)]" />
                <a className="hover:text-white" href={`tel:${site.phone.replace(/[^0-9+]/g, "")}`}>
                  {site.phone}
                </a>
              </p>
            )}
            {site.email && (
              <p className="flex items-center gap-3">
                <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--site-accent)]" />
                <a className="break-all hover:text-white" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </p>
            )}
          </div>
          {hours.length > 0 && (
            <div className="mt-8 border-t border-white/10 pt-5">
              <h3 className="flex items-center gap-2 text-sm font-bold">
                <Clock3 className="h-4 w-4 text-[var(--site-accent)]" />
                Horário de funcionamento
              </h3>
              <ul className="mt-3 grid gap-2 text-xs text-[var(--site-muted)] sm:grid-cols-2">
                {hours.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="rounded-2xl border border-white/10 bg-[var(--site-surface)]/65 p-4 sm:p-7">
          <LeadForm slug={site.slug} mode={mode} />
        </div>
      </div>
    </section>
  );
}

export function WorkshopSiteRenderer({ site, mode, onWhatsAppClick }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const elements = root.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
    if (!elements.length) return;

    root.classList.add("site-reveal-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      root.classList.remove("site-reveal-ready");
    };
  }, [site.slug, site.template]);

  const theme = resolveSiteTheme(site.theme);
  const isPremium = site.template === "premium";
  const isProfessional = site.template === "profissional";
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
    <div
      id="inicio"
      ref={rootRef}
      style={css}
      className={`min-w-0 overflow-x-clip motion-safe:scroll-smooth [scrollbar-color:var(--site-accent)_var(--site-bg)] ${site.phone ? "pb-16" : ""}`}
    >
      <SiteHeader site={site} onWhatsAppClick={onWhatsAppClick} premium={isPremium} />
      <FloatingCallButton site={site} />

      {isPremium ? (
        <section className="relative isolate min-h-[560px] overflow-hidden lg:min-h-[680px]">
          <div className="absolute inset-y-0 right-0 w-full lg:w-[66%]">
            <Cover site={site} className="absolute inset-0" priority />
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--site-bg)] via-[var(--site-bg)]/75 to-transparent lg:hidden" />
            <div className="absolute inset-0 hidden bg-gradient-to-r from-[var(--site-bg)] via-[var(--site-bg)]/55 to-transparent lg:block" />
            <div className="absolute inset-0 hidden bg-gradient-to-t from-[var(--site-bg)]/55 to-transparent lg:block" />
          </div>
          <div className="relative mx-auto flex min-h-[560px] max-w-7xl items-end px-5 pb-14 pt-24 sm:px-8 lg:min-h-[680px] lg:items-center lg:pb-20">
            <div className="max-w-2xl" data-scroll-reveal>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3 py-2 text-xs font-semibold text-white/85 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-[var(--site-accent)]" />
                Atendimento especializado{site.city ? ` · ${site.city}` : ""}
              </p>
              <h1 className="max-w-3xl text-5xl font-black leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
                {site.tagline || site.name}
              </h1>
              {site.description && (
                <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
                  {site.description}
                </p>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} />
                <a
                  href="#servicos"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-accent)]"
                >
                  Conhecer serviços <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs font-medium text-white/65">
                {site.specialties.slice(0, 3).map((item) => (
                  <span key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[var(--site-accent)]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[var(--site-bg)] to-transparent" />
        </section>
      ) : isProfessional ? (
        <section className="relative isolate overflow-hidden bg-[var(--site-primary)]">
          <div className="mx-auto grid min-h-[480px] max-w-7xl lg:grid-cols-[0.92fr_1.08fr]">
            <div
              className="relative z-10 flex flex-col justify-center px-5 py-14 sm:px-8 lg:py-20"
              data-scroll-reveal
            >
              <p className="mb-4 flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[var(--site-accent)]">
                <Wrench className="h-4 w-4" />
                Mecânica e cuidado automotivo
              </p>
              <h1 className="max-w-xl text-4xl font-extrabold leading-[1.04] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                {site.tagline || site.name}
              </h1>
              {site.description && (
                <p className="mt-5 max-w-lg text-sm leading-7 text-[var(--site-muted)] sm:text-base">
                  {site.description}
                </p>
              )}
              <div className="mt-7">
                <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} />
              </div>
              {site.city && (
                <p className="mt-7 flex items-center gap-2 text-xs text-[var(--site-muted)]">
                  <MapPin className="h-4 w-4 text-[var(--site-accent)]" />
                  {[site.neighborhood, site.city, site.state].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
            <div className="relative min-h-[300px] overflow-hidden lg:min-h-[520px]">
              <Cover site={site} className="absolute inset-0" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--site-primary)]/65 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[var(--site-primary)]/60 lg:via-transparent lg:to-transparent" />
              <div className="absolute bottom-6 right-6 hidden rounded-2xl border border-white/20 bg-slate-950/55 p-4 backdrop-blur-md lg:block">
                <Gauge className="h-7 w-7 text-[var(--site-accent)]" />
                <p className="mt-2 text-xs font-semibold text-white">Precisão em cada detalhe</p>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-[var(--site-primary)]">
          <div className="mx-auto grid max-w-7xl gap-7 px-5 py-9 sm:px-8 sm:py-12 md:grid-cols-[1fr_0.8fr] md:items-center lg:gap-12 lg:py-16">
            <div data-scroll-reveal>
              <p className="mb-3 text-xs font-bold tracking-[0.12em] text-[var(--site-accent)]">
                Oficina mecânica{site.city ? ` · ${site.city}` : ""}
              </p>
              <h1 className="max-w-xl text-3xl font-extrabold leading-tight tracking-[-0.04em] sm:text-4xl">
                {site.tagline || site.name}
              </h1>
              {site.description && (
                <p className="mt-3 max-w-lg text-sm leading-6 text-[var(--site-muted)]">
                  {site.description}
                </p>
              )}
              <div className="mt-5">
                <ContactButton site={site} onWhatsAppClick={onWhatsAppClick} compact />
              </div>
            </div>
            <div className="h-52 overflow-hidden rounded-2xl border border-white/10 sm:h-64 md:h-72">
              <Cover site={site} priority />
            </div>
          </div>
        </section>
      )}

      <main>
        <section
          id="servicos"
          className="scroll-mt-24 mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="O que fazemos"
              title={
                isPremium
                  ? "Especialistas no cuidado do seu veículo."
                  : "Serviços para seguir com confiança."
              }
              copy={
                isPremium
                  ? "Soluções automotivas com atenção aos detalhes, do diagnóstico à manutenção."
                  : undefined
              }
            />
            {site.services.length > 0 && (
              <span className="pb-8 text-xs text-[var(--site-muted)]">
                {site.services.length}{" "}
                {site.services.length === 1 ? "serviço cadastrado" : "serviços cadastrados"}
              </span>
            )}
          </div>
          <Services
            site={site}
            compact={!isProfessional && !isPremium}
            onWhatsAppClick={onWhatsAppClick}
          />
        </section>

        {(isProfessional || isPremium) && (
          <PreventiveBanner site={site} onWhatsAppClick={onWhatsAppClick} />
        )}
        <About site={site} />

        {site.gallery.length > 0 && (
          <section
            className="border-t border-white/10 px-5 py-12 sm:px-8 lg:py-16"
            data-scroll-reveal
          >
            <div className="mx-auto max-w-7xl">
              <SectionHeading
                eyebrow="Nossa estrutura"
                title="Um espaço preparado para cuidar do seu carro."
              />
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {site.gallery.map((image, index) => (
                  <img
                    key={image.url}
                    src={image.url}
                    alt={image.alt || `Foto ${index + 1} da ${site.name}`}
                    width={800}
                    height={600}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-2xl border border-white/10 object-cover transition-transform duration-300 hover:scale-[1.015] motion-reduce:transform-none"
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        <GoogleMapsSection site={site} mode={mode} />
        <ContactSection site={site} mode={mode} onWhatsAppClick={onWhatsAppClick} />
      </main>

      <footer className="border-t border-white/10 bg-[var(--site-primary)] px-5 py-7 text-center sm:px-8">
        <p className="text-sm font-bold">{site.name}</p>
        <p className="mt-2 text-xs text-[var(--site-muted)]">Cuidado automotivo com confiança.</p>
        <p className="mt-4 text-[11px] text-[var(--site-muted)]">
          © {new Date().getFullYear()} {site.name}. Todos os direitos reservados.
          {mode === "preview" && <span className="ml-2">· Prévia privada</span>}
        </p>
      </footer>
    </div>
  );
}
