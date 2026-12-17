import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { WorkshopSiteRenderer } from "@/components/site/WorkshopSiteRenderer";
import { demoSite } from "@/lib/demo-data";
import type { TemplateId } from "@/lib/site";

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
    "mantém os mesmos dados no template %s sem controles de edição",
    (template) => {
      render(<WorkshopSiteRenderer site={demoSite(template)} mode="preview" />);
      expect(screen.getAllByText("Centro Automotivo Braga").length).toBeGreaterThan(0);
      expect(screen.getByText("Revisão completa")).toBeInTheDocument();
      expect(screen.queryByText("Modelo do site")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Salvar modelo escolhido" })).toBeNull();
    },
  );

  it("identifica a prévia e não apresenta esse aviso no site público", () => {
    const { unmount } = render(
      <WorkshopSiteRenderer site={demoSite("essencial")} mode="preview" />,
    );
    expect(screen.getByText("Prévia privada · Ainda não publicado")).toBeInTheDocument();
    unmount();
    render(<WorkshopSiteRenderer site={demoSite("essencial")} mode="live" />);
    expect(screen.queryByText("Prévia privada · Ainda não publicado")).toBeNull();
  });

  it("registra o clique do WhatsApp somente pelo callback do modo público", () => {
    const onWhatsAppClick = vi.fn();
    const site = { ...demoSite("essencial"), whatsapp: "(19) 99999-0000" };
    render(<WorkshopSiteRenderer site={site} mode="live" onWhatsAppClick={onWhatsAppClick} />);
    fireEvent.click(screen.getByRole("link", { name: "Falar pelo WhatsApp" }));
    expect(onWhatsAppClick).toHaveBeenCalledTimes(1);
  });
});
