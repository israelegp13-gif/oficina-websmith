import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LeadForm } from "@/components/site/LeadForm";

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

function fillValidLead() {
  fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Ana Silva" } });
  fireEvent.change(screen.getByLabelText("Telefone ou WhatsApp"), {
    target: { value: "(19) 99999-0000" },
  });
  fireEvent.change(screen.getByLabelText("Mensagem"), {
    target: { value: "Preciso de uma revisão." },
  });
  fireEvent.click(screen.getByLabelText(/Autorizo a oficina/));
}

describe("Formulário de contato", () => {
  it("prévia confirma a demonstração sem chamar o servidor", async () => {
    render(<LeadForm slug="oficina-teste" mode="preview" />);
    fillValidLead();
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
    expect(
      await screen.findByText("Isto é uma prévia: nenhuma mensagem foi enviada."),
    ).toBeVisible();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("site publicado envia o slug e os dados validados", async () => {
    render(<LeadForm slug="oficina-teste" mode="live" />);
    fillValidLead();
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
    expect(
      await screen.findByText(
        "A oficina recebeu seu contato e vai responder pelo telefone informado.",
      ),
    ).toBeVisible();
    expect(mocks.send).toHaveBeenCalledWith({
      data: expect.objectContaining({
        slug: "oficina-teste",
        name: "Ana Silva",
        consent: true,
      }),
    });
  });

  it("mostra falha do servidor sem apagar a mensagem", async () => {
    mocks.send.mockResolvedValue({
      ok: false,
      error: "Este site não está recebendo mensagens no momento.",
    });
    render(<LeadForm slug="oficina-teste" mode="live" />);
    fillValidLead();
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Este site não está recebendo mensagens no momento.",
    );
    expect(screen.getByLabelText("Mensagem")).toHaveValue("Preciso de uma revisão.");
  });
});
