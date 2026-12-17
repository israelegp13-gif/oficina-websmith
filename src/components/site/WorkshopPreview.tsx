import { useState } from "react";
import { Monitor, Smartphone, Palette, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkshopSiteRenderer } from "@/components/site/WorkshopSiteRenderer";
import { TEMPLATES } from "@/lib/site";
import { SITE_PALETTES, paletteTheme, contrastRatio, type SiteTheme } from "@/lib/site-theme";
import type { SiteData } from "@/lib/site-data";

type Props = {
  site: SiteData;
  onTemplateChange: (template: SiteData["template"]) => void;
  onThemeChange: (theme: SiteTheme) => void;
  onSaveTemplate: () => void;
  saving: boolean;
  saved: boolean;
};

export function WorkshopPreview({
  site,
  onTemplateChange,
  onThemeChange,
  onSaveTemplate,
  saving,
  saved,
}: Props) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const colors = site.theme.colors;
  const colorFields: { key: keyof SiteTheme["colors"]; label: string }[] = [
    { key: "primary", label: "Principal" },
    { key: "accent", label: "Destaque" },
    { key: "surface", label: "Superfície" },
    { key: "background", label: "Fundo" },
    { key: "text", label: "Texto" },
    { key: "muted", label: "Texto secundário" },
  ];
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="mb-4">
          <p className="text-sm font-semibold text-[#111820]">Escolha a experiência do site</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Três composições distintas: Essencial (direto), Profissional (assimétrico) e Premium
            (editorial). Seus dados permanecem os mesmos ao trocar de modelo.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {TEMPLATES.map((template, index) => (
            <button
              key={template.id}
              type="button"
              aria-pressed={site.template === template.id}
              onClick={() => onTemplateChange(template.id)}
              className={`rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] ${site.template === template.id ? "border-[#FF6B35] bg-[#FFF7F2] shadow-sm" : "border-[#E2E8F0] hover:border-slate-400"}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold text-[#E65322]">0{index + 1}</span>
                {site.template === template.id && <Check className="h-4 w-4 text-[#E65322]" />}
              </div>
              <span className="block text-sm font-bold text-[#111820]">{template.name}</span>
              <span className="mt-1 block text-xs leading-5 text-[#64748B]">{template.short}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Palette className="h-4 w-4 text-[#E65322]" />
          <div>
            <p className="text-sm font-semibold text-[#111820]">Identidade visual</p>
            <p className="text-xs text-[#64748B]">
              Comece por uma paleta e ajuste cada cor se quiser.
            </p>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {SITE_PALETTES.map((palette) => (
            <button
              key={palette.id}
              type="button"
              aria-pressed={site.theme.paletteId === palette.id}
              onClick={() => onThemeChange(paletteTheme(palette.id))}
              className={`rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] ${site.theme.paletteId === palette.id ? "border-[#FF6B35] bg-[#FFF7F2]" : "border-[#E2E8F0] hover:border-slate-400"}`}
            >
              <span className="mb-2 flex h-7 overflow-hidden rounded-md">
                {[
                  palette.colors.primary,
                  palette.colors.accent,
                  palette.colors.surface,
                  palette.colors.background,
                ].map((color) => (
                  <span key={color} className="flex-1" style={{ backgroundColor: color }} />
                ))}
              </span>
              <span className="block text-xs font-semibold text-[#111820]">{palette.name}</span>
              <span className="mt-0.5 block text-[11px] text-[#64748B]">{palette.description}</span>
            </button>
          ))}
        </div>
        <div className="mt-5 border-t border-[#E2E8F0] pt-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#111820]">Personalizar cores</p>
            <button
              type="button"
              onClick={() => onThemeChange(paletteTheme(site.theme.paletteId))}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#111820]"
            >
              <RotateCcw className="h-3 w-3" /> Restaurar paleta
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {colorFields.map(({ key, label }) => (
              <label
                key={key}
                className="flex min-w-0 items-center gap-2 rounded-lg border border-[#E2E8F0] p-2"
              >
                <input
                  aria-label={label}
                  type="color"
                  value={colors[key]}
                  onChange={(event) =>
                    onThemeChange({
                      ...site.theme,
                      colors: { ...colors, [key]: event.target.value },
                    })
                  }
                  className="h-8 w-8 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-medium text-[#334155]">
                    {label}
                  </span>
                  <span className="block text-[10px] uppercase text-[#94A3B8]">{colors[key]}</span>
                </span>
              </label>
            ))}
          </div>
          <label className="mt-4 block max-w-xs text-xs font-medium text-[#475569]">
            Tipografia
            <select
              value={site.theme.fontFamily}
              onChange={(event) =>
                onThemeChange({
                  ...site.theme,
                  fontFamily: event.target.value as SiteTheme["fontFamily"],
                })
              }
              className="mt-1 block h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#111820]"
            >
              <option value="inter">Inter</option>
              <option value="system">Padrão do dispositivo</option>
            </select>
          </label>
          {contrastRatio(colors.text, colors.background) < 4.5 && (
            <p
              role="status"
              className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800"
            >
              A combinação de texto e fundo pode dificultar a leitura. Ajuste as cores para melhorar
              o contraste.
            </p>
          )}
        </div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#64748B]">
          Prévia ao vivo · suas alterações ainda não foram salvas
        </p>
        <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-1">
          <button
            type="button"
            aria-pressed={viewport === "desktop"}
            onClick={() => setViewport("desktop")}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium ${viewport === "desktop" ? "bg-[#111820] text-white" : "text-[#64748B]"}`}
          >
            <Monitor className="h-4 w-4" /> Desktop
          </button>
          <button
            type="button"
            aria-pressed={viewport === "mobile"}
            onClick={() => setViewport("mobile")}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium ${viewport === "mobile" ? "bg-[#111820] text-white" : "text-[#64748B]"}`}
          >
            <Smartphone className="h-4 w-4" /> Celular
          </button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#CBD5E1] bg-[#E8EDF1] p-3 sm:p-5">
        <div
          className={`mx-auto overflow-hidden shadow-sm transition-[max-width] duration-200 motion-reduce:transition-none ${viewport === "mobile" ? "max-w-[390px] rounded-[28px] border-[6px] border-[#111820]" : "max-w-[1100px] rounded-xl"}`}
        >
          <WorkshopSiteRenderer site={site} mode="preview" />
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#111820]">
            {saved ? "Design salvo" : "Design pronto para salvar"}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            O modelo e a identidade visual serão aplicados à prévia e ao site publicado.
          </p>
        </div>
        <Button
          type="button"
          disabled={saving || saved}
          onClick={onSaveTemplate}
          className="bg-[#FF6B35] text-white hover:bg-[#E65322]"
        >
          {saving ? "Salvando..." : saved ? "Design salvo" : "Salvar design do site"}
        </Button>
      </div>
    </div>
  );
}
