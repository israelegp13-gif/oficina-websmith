import { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkshopSiteRenderer } from "@/components/site/WorkshopSiteRenderer";
import { TEMPLATES } from "@/lib/site";
import type { SiteData } from "@/lib/site-data";

type Props = {
  site: SiteData;
  onTemplateChange: (template: SiteData["template"]) => void;
  onSaveTemplate: () => void;
  saving: boolean;
  saved: boolean;
};

export function WorkshopPreview({ site, onTemplateChange, onSaveTemplate, saving, saved }: Props) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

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
          <WorkshopSiteRenderer site={site} mode="preview" />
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
