import { z } from "zod";

export const TEMPLATES = [
  {
    id: "essencial",
    name: "Essencial",
    short:
      "Compacto, rápido e objetivo. Ideal para apresentar serviços e facilitar o primeiro contato.",
  },
  {
    id: "profissional",
    name: "Profissional",
    short: "Hero assimétrico, serviços em destaque e faixa de manutenção preventiva.",
  },
  {
    id: "premium",
    name: "Premium",
    short: "Experiência editorial com fotografia dominante, narrativa visual e conversão avançada.",
  },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]["id"];
export const templateIdSchema = z.enum(["essencial", "profissional", "premium"]);
export function isTemplateId(v: string): v is TemplateId {
  return TEMPLATES.some((t) => t.id === v);
}

export const WEEKDAYS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
] as const;

export const hourSchema = z.object({
  day: z.number().int().min(0).max(6),
  open: z.boolean(),
  from: z.string().regex(/^\d{2}:\d{2}$/),
  to: z.string().regex(/^\d{2}:\d{2}$/),
});
export type Hour = z.infer<typeof hourSchema>;
export const hoursSchema = z.array(hourSchema).max(7);

export function defaultHours(): Hour[] {
  return WEEKDAYS.map((_, day) => ({
    day,
    open: day >= 1 && day <= 5 ? true : day === 6,
    from: "08:00",
    to: day === 6 ? "12:00" : "18:00",
  }));
}

export function parseHours(v: unknown): Hour[] {
  const r = hoursSchema.safeParse(v);
  return r.success && r.data.length ? r.data : [];
}

/** Turn a business name into a URL slug: lowercase, no accents, hyphens. */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/g, "");
}

export const slugSchema = z
  .string()
  .trim()
  .min(3, "Use pelo menos 3 caracteres.")
  .max(50, "Use no máximo 50 caracteres.")
  .regex(
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])$/,
    "Use apenas letras minúsculas, números e hífens, sem hífen no início ou no fim.",
  );

export function onlyDigits(v: string): string {
  return v.replace(/\D/g, "");
}

/** WhatsApp link for a Brazilian number. Adds country code 55 when missing. Returns null if the number is invalid. */
export function whatsappLink(number: string | null | undefined, text?: string): string | null {
  if (!number) return null;
  let d = onlyDigits(number);
  if (d.length === 10 || d.length === 11) d = `55${d}`;
  if (!(d.length === 12 || d.length === 13) || !d.startsWith("55")) return null;
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${d}${q}`;
}

export const phoneSchema = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || [10, 11, 12, 13].includes(onlyDigits(v).length),
    "Informe DDD e número, por exemplo (19) 99999-0000.",
  );

export const workshopInfoSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome da oficina.").max(120),
  tagline: z.string().trim().max(160, "Use no máximo 160 caracteres."),
  description: z.string().trim().max(2000, "Use no máximo 2000 caracteres."),
  phone: phoneSchema,
  whatsapp: phoneSchema,
  email: z
    .string()
    .trim()
    .max(255)
    .refine((v) => v === "" || z.email().safeParse(v).success, "E-mail inválido."),
  instagram: z.string().trim().max(120),
  facebook: z.string().trim().max(200),
});

export const addressSchema = z.object({
  street: z.string().trim().max(200),
  neighborhood: z.string().trim().max(120),
  city: z.string().trim().max(120),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => v === "" || /^[A-Z]{2}$/.test(v), "Use a sigla do estado, por exemplo SP."),
  postal_code: z
    .string()
    .trim()
    .refine((v) => v === "" || onlyDigits(v).length === 8, "CEP deve ter 8 números."),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do serviço.").max(100),
  description: z.string().trim().max(500),
  category: z.string().trim().max(60),
  price_note: z.string().trim().max(60),
});

export const leadSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2, "Informe seu nome.").max(100),
  phone: z
    .string()
    .trim()
    .refine((v) => [10, 11, 12, 13].includes(onlyDigits(v).length), "Informe um telefone com DDD."),
  email: z
    .string()
    .trim()
    .max(255)
    .refine((v) => v === "" || z.email().safeParse(v).success, "E-mail inválido."),
  message: z.string().trim().min(2, "Escreva sua mensagem.").max(1000),
  consent: z.literal(true, "É preciso autorizar o contato."),
  website: z.string().max(0).optional(), // honeypot
});

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_GALLERY = 12;

/** Checks real file signature (magic bytes), not just the declared type. */
export function detectImageType(bytes: Uint8Array): (typeof ALLOWED_IMAGE_TYPES)[number] | null {
  const b = (i: number) => bytes[i] ?? -1;
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return "image/jpeg";
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return "image/png";
  if (
    b(0) === 0x52 &&
    b(1) === 0x49 &&
    b(2) === 0x46 &&
    b(3) === 0x46 &&
    b(8) === 0x57 &&
    b(9) === 0x45 &&
    b(10) === 0x42 &&
    b(11) === 0x50
  )
    return "image/webp";
  return null;
}

export function validateImageFile(
  file: { size: number },
  bytes: Uint8Array,
): { ok: true; type: string } | { ok: false; error: string } {
  if (file.size > MAX_UPLOAD_BYTES)
    return { ok: false, error: "A imagem passa de 5 MB. Escolha uma imagem menor." };
  const type = detectImageType(bytes);
  if (!type) return { ok: false, error: "Formato não aceito. Envie JPG, PNG ou WebP." };
  return { ok: true, type };
}

/** What the published site needs at minimum. Optional data never blocks publishing. */
export function publishBlockers(
  w: { name: string | null; whatsapp: string | null; phone: string | null; slug: string | null },
  activeServices: number,
): string[] {
  const out: string[] = [];
  if (!w.name || w.name.trim().length < 2) out.push("Informe o nome da oficina.");
  if (!w.slug) out.push("Defina o endereço do site.");
  if (!whatsappLink(w.whatsapp) && !(w.phone && onlyDigits(w.phone).length >= 10))
    out.push("Informe um WhatsApp ou telefone para contato.");
  if (activeServices < 1) out.push("Cadastre pelo menos um serviço ativo.");
  return out;
}

export function formatAddress(w: {
  street?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
}): string {
  const cityState = [w.city, w.state].filter(Boolean).join(" - ");
  return [w.street, w.neighborhood, cityState].filter((x) => x && String(x).trim()).join(", ");
}

export function hoursSummary(hours: Hour[]): string[] {
  return hours
    .slice()
    .sort((a, b) => ((a.day + 6) % 7) - ((b.day + 6) % 7))
    .map(
      (h) =>
        `${WEEKDAYS[h.day] ?? ""}: ${h.open ? `${h.from.replace(":00", "h")} às ${h.to.replace(":00", "h")}` : "fechado"}`,
    );
}
