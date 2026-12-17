import { describe, expect, it, vi } from "vitest";
import { publicationActionSchema } from "@/lib/workshop-publication.functions";
import { updateWorkshopPublication } from "@/lib/workshop-publication.server";
import { asSupabase, fakeDatabase, fakeQuery } from "./supabase-fake";

const now = new Date("2026-12-17T12:00:00.000Z");

function context(db: ReturnType<typeof fakeDatabase>) {
  return { supabase: asSupabase(db), userId: "user-a" };
}

describe("Validação da publicação", () => {
  it("não aceita ID, papel ou status como autoridade do navegador", () => {
    expect(
      publicationActionSchema.safeParse({
        action: "publish",
        workshopId: "workshop-b",
        role: "owner",
        status: "published",
      }).success,
    ).toBe(false);
  });

  it.each(["owner", "editor"] as const)("permite publicar para membership %s", async (role) => {
    const membership = fakeQuery({ data: { workshop_id: "workshop-a", role }, error: null });
    const read = fakeQuery({
      data: {
        name: "Oficina",
        slug: "oficina",
        whatsapp: "19999990000",
        phone: null,
        status: "draft",
        published_at: null,
      },
      error: null,
    });
    const services = fakeQuery({ data: null, error: null, count: 1 });
    const update = fakeQuery({
      data: { slug: "oficina", status: "published", published_at: now.toISOString() },
      error: null,
    });
    const db = fakeDatabase({ workshop_members: membership, workshops: [read, update], services });

    const result = await updateWorkshopPublication(context(db), "publish", now);

    expect(result).toMatchObject({ ok: true, workshop: { status: "published" } });
    expect(membership.eq).toHaveBeenCalledWith("user_id", "user-a");
    expect(update.update).toHaveBeenCalledWith({
      status: "published",
      published_at: now.toISOString(),
    });
    expect(update.eq).toHaveBeenCalledWith("id", "workshop-a");
    expect(update.eq).not.toHaveBeenCalledWith("id", "workshop-b");
  });

  it("bloqueia publicação incompleta antes de atualizar", async () => {
    const db = fakeDatabase({
      workshop_members: fakeQuery({
        data: { workshop_id: "workshop-a", role: "owner" },
        error: null,
      }),
      workshops: fakeQuery({
        data: { name: "Oficina", slug: "oficina", whatsapp: null, phone: null },
        error: null,
      }),
      services: fakeQuery({ data: null, error: null, count: 0 }),
    });
    const result = await updateWorkshopPublication(context(db), "publish", now);
    expect(result).toMatchObject({ ok: false, code: "incomplete" });
    expect(result.ok === false && result.blockers).toHaveLength(2);
  });

  it("despublica sem apagar dados e limpa published_at", async () => {
    const membership = fakeQuery({
      data: { workshop_id: "workshop-a", role: "owner" },
      error: null,
    });
    const update = fakeQuery({
      data: { slug: "oficina", status: "draft", published_at: null },
      error: null,
    });
    const read = fakeQuery({
      data: {
        name: "Oficina",
        slug: "oficina",
        whatsapp: "19999990000",
        phone: null,
        status: "published",
        published_at: now.toISOString(),
      },
      error: null,
    });
    const db = fakeDatabase({ workshop_members: membership, workshops: [read, update] });
    const result = await updateWorkshopPublication(context(db), "unpublish", now);
    expect(result).toMatchObject({ ok: true, workshop: { status: "draft" } });
    expect(update.update).toHaveBeenCalledWith({ status: "draft", published_at: null });
  });

  it("rejeita usuário sem membership antes de qualquer update", async () => {
    const db = fakeDatabase({ workshop_members: fakeQuery({ data: null, error: null }) });
    await expect(updateWorkshopPublication(context(db), "publish", now)).rejects.toThrow(
      "Crie ou vincule uma oficina",
    );
    expect(db.from).toHaveBeenCalledTimes(1);
  });

  it("não comunica sucesso quando o update falha", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const db = fakeDatabase({
      workshop_members: fakeQuery({
        data: { workshop_id: "workshop-a", role: "owner" },
        error: null,
      }),
      workshops: [
        fakeQuery({
          data: {
            name: "Oficina",
            slug: "oficina",
            whatsapp: "19999990000",
            phone: null,
            status: "published",
            published_at: now.toISOString(),
          },
          error: null,
        }),
        fakeQuery({ data: null, error: { message: "falha" } }),
      ],
    });
    const result = await updateWorkshopPublication(context(db), "unpublish", now);
    expect(result).toMatchObject({ ok: false, code: "failed" });
    errorSpy.mockRestore();
  });
});

describe("Integridade da publicação", () => {
  it("preserva published_at ao publicar novamente um site já publicado", async () => {
    const originalDate = "2026-11-01T09:00:00.000Z";
    const membership = fakeQuery({
      data: { workshop_id: "workshop-a", role: "owner" },
      error: null,
    });
    const read = fakeQuery({
      data: {
        name: "Oficina",
        slug: "oficina",
        whatsapp: "19999990000",
        phone: null,
        status: "published",
        published_at: originalDate,
      },
      error: null,
    });
    const services = fakeQuery({ data: null, error: null, count: 1 });
    const update = fakeQuery({
      data: { slug: "oficina", status: "published", published_at: originalDate },
      error: null,
    });
    const db = fakeDatabase({ workshop_members: membership, workshops: [read, update], services });

    const result = await updateWorkshopPublication(context(db), "publish", now);

    expect(result).toMatchObject({
      ok: true,
      workshop: { status: "published", published_at: originalDate },
    });
    expect(update.update).toHaveBeenCalledWith({
      status: "published",
      published_at: originalDate,
    });
  });
});
