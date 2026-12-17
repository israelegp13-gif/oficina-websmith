import { describe, expect, it } from "vitest";
import {
  detectImageType,
  publishBlockers,
  slugify,
  slugSchema,
  whatsappLink,
  leadSchema,
  templateIdSchema,
} from "./site";

describe("slug", () => {
  it("removes accents and spaces", () =>
    expect(slugify("Centro Automotivo Brága ")).toBe("centro-automotivo-braga"));
  it("rejects leading hyphen", () => expect(slugSchema.safeParse("-abc").success).toBe(false));
});
describe("whatsapp", () => {
  it("adds 55 to local numbers", () =>
    expect(whatsappLink("(19) 99999-0000")).toBe("https://wa.me/5519999990000"));
  it("rejects short numbers", () => expect(whatsappLink("1234")).toBeNull());
});
describe("upload validation", () => {
  it("detects png by signature", () =>
    expect(detectImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe("image/png"));
  it("rejects executables disguised as images", () =>
    expect(detectImageType(new Uint8Array([0x4d, 0x5a, 0, 0]))).toBeNull());
});
describe("publishing", () => {
  it("does not block on optional data", () =>
    expect(
      publishBlockers(
        { name: "Oficina", slug: "oficina", whatsapp: "19999990000", phone: null },
        1,
      ),
    ).toEqual([]));
  it("blocks invalid public slugs", () =>
    expect(
      publishBlockers(
        { name: "Oficina", slug: "-oficina", whatsapp: "19999990000", phone: null },
        1,
      ),
    ).toContain("Defina um endereço válido para o site."));
  it("requires a contact and a service", () =>
    expect(
      publishBlockers({ name: "Oficina", slug: "oficina", whatsapp: null, phone: null }, 0),
    ).toHaveLength(2));
});
describe("lead form", () => {
  it("requires consent", () =>
    expect(
      leadSchema.safeParse({
        slug: "abc",
        name: "Ana",
        phone: "19999990000",
        email: "",
        message: "Oi",
        consent: false,
      }).success,
    ).toBe(false));
  it("rejects filled honeypot", () =>
    expect(
      leadSchema.safeParse({
        slug: "abc",
        name: "Ana",
        phone: "19999990000",
        email: "",
        message: "Oi",
        consent: true,
        website: "x",
      }).success,
    ).toBe(false));
});

describe("template selection", () => {
  it("accepts the three supported templates", () => {
    expect(templateIdSchema.safeParse("essencial").success).toBe(true);
    expect(templateIdSchema.safeParse("profissional").success).toBe(true);
    expect(templateIdSchema.safeParse("premium").success).toBe(true);
  });
  it("rejects unknown template identifiers", () => {
    expect(templateIdSchema.safeParse("custom-html").success).toBe(false);
  });
});
