import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { WorkshopSiteRenderer } from "@/components/site/WorkshopSiteRenderer";
import { demoSite } from "@/lib/demo-data";
import type { TemplateId } from "@/lib/site";
import {
  DEFAULT_SITE_THEME,
  contrastRatio,
  contrastTextColor,
  paletteTheme,
  resolveSiteTheme,
} from "@/lib/site-theme";

const mocks = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("@tanstack/react-start", async (original) => ({
  ...(await original<typeof import("@tanstack/react-start")>()),
  useServerFn: () => mocks.send,
}));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.send.mockResolvedValue({ ok: true });
});
afterEach(cleanup);

describe("Renderer compartilhado dos sites", () => {
  it.each<TemplateId>(["essencial", "profissional", "premium"])(
    "renderiza o template %s com os dados da oficina",
    (template) => {
      render(<WorkshopSiteRenderer site={demoSite(template)} mode="preview" />);
      expect(screen.getAllByText("Centro Automotivo Braga").length).toBeGreaterThan(0);
      expect(screen.getByText("Revisão completa")).toBeInTheDocument();
      expect(screen.getByText(/Prévia privada/)).toBeInTheDocument();
    },
  );
  it("mantém navegação e ligação acessíveis durante a rolagem", () => {
    const site = { ...demoSite("profissional"), phone: "(19) 3200-0000" };
    render(<WorkshopSiteRenderer site={site} mode="preview" />);
    expect(document.querySelector("header")?.className).toContain("sticky");
    const call = document.querySelector<HTMLAnchorElement>(`a[href="tel:1932000000"]`);
    expect(call).not.toBeNull();
  });

  it("mostra mapa e avaliações do Google Maps quando a oficina vinculou um local", () => {
    const site = {
      ...demoSite("profissional"),
      google_maps_url: "https://maps.app.goo.gl/example",
      google_place_id: "ChIJN1t_tDeuEmsRUsoyG83frY4",
    };
    render(<WorkshopSiteRenderer site={site} mode="preview" />);
    expect(
      screen.getByTitle("Localização de Centro Automotivo Braga no Google Maps"),
    ).toBeInTheDocument();
    expect(screen.getByText("Encontre nossa oficina.")).toBeInTheDocument();
    expect(screen.getByText("AVALIAÇÕES DE CLIENTES")).toBeInTheDocument();
  });

  it("oferece orçamento contextual por serviço e não exibe aviso no site publicado", () => {
    const site = { ...demoSite("essencial"), whatsapp: "(19) 99999-0000" };
    const { unmount } = render(<WorkshopSiteRenderer site={site} mode="preview" />);
    expect(screen.getAllByRole("link", { name: /Orçamento pelo WhatsApp/ }).length).toBeGreaterThan(
      0,
    );
    const serviceLink = screen.getByRole("link", {
      name: /Solicitar orçamento para Revisão completa/,
    });
    expect(serviceLink.getAttribute("href")).toContain(encodeURIComponent("Revisão completa"));
    expect(screen.getByText(/Prévia privada/)).toBeInTheDocument();
    unmount();
    render(<WorkshopSiteRenderer site={site} mode="live" />);
    expect(screen.queryByText(/Prévia privada/)).toBeNull();
    expect(screen.getAllByRole("link", { name: /Orçamento pelo WhatsApp/ }).length).toBeGreaterThan(
      0,
    );
  });
});

describe("Temas de site", () => {
  it("usa o tema padrão para configurações ausentes ou inválidas", () => {
    expect(resolveSiteTheme(null)).toEqual(DEFAULT_SITE_THEME);
    expect(resolveSiteTheme({ paletteId: "invalid" })).toEqual(DEFAULT_SITE_THEME);
  });
  it("retorna a paleta selecionada e mantém contraste legível", () => {
    const theme = paletteTheme("azul-oficina");
    expect(theme.paletteId).toBe("azul-oficina");
    expect(contrastRatio(theme.colors.text, theme.colors.background)).toBeGreaterThan(4.5);
    for (const palette of ["azul-oficina", "classica", "racing", "tecnica", "clean"] as const) {
      const selected = paletteTheme(palette);
      expect(
        contrastRatio(contrastTextColor(selected.colors.accent), selected.colors.accent),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});
