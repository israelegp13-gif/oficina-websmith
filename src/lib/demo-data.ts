import cover from "@/assets/workshop-tools-wall.jpg";
import type { SiteData } from "./site-data";
import type { TemplateId } from "./site";
import { DEFAULT_SITE_THEME } from "./site-theme";

/** Demonstration content only. Always shown with a "Conteúdo demonstrativo" label. */
export function demoSite(template: TemplateId): SiteData {
  return {
    slug: "exemplo",
    name: "Centro Automotivo Braga",
    tagline: "Revisão, freios e suspensão em Campinas",
    description:
      "Oficina fictícia usada para demonstrar o modelo. Aqui a oficina conta sua história, como atende e o que a diferencia, com as próprias palavras.",
    phone: "(19) 3200-0000",
    whatsapp: null,
    email: "contato@exemplo.com.br",
    instagram: null,
    facebook: null,
    google_maps_url: null,
    google_place_id: null,
    street: "Rua Exemplo, 100",
    neighborhood: "Centro",
    city: "Campinas",
    state: "SP",
    postal_code: null,
    hours: [1, 2, 3, 4, 5, 6, 0].map((day) => ({
      day,
      open: day !== 0,
      from: "08:00",
      to: "18:00",
    })),
    specialties: ["Revisão", "Freios", "Suspensão", "Injeção eletrônica"],
    differentials: [
      "Orçamento antes de qualquer serviço",
      "Peças com nota fiscal",
      "Explicação clara do que foi feito",
    ],
    logo_url: null,
    cover_url: cover,
    template,
    theme: DEFAULT_SITE_THEME,
    services: [
      {
        id: "1",
        name: "Revisão completa",
        description: "Checagem de itens de segurança, fluidos e filtros.",
        category: "Manutenção",
        price_note: "a partir de R$ 290",
      },
      {
        id: "2",
        name: "Freios",
        description: "Pastilhas, discos e fluido de freio.",
        category: "Segurança",
        price_note: "a partir de R$ 180",
      },
      {
        id: "3",
        name: "Suspensão",
        description: "Amortecedores, molas e buchas.",
        category: "Segurança",
        price_note: "a partir de R$ 350",
      },
      {
        id: "4",
        name: "Injeção eletrônica",
        description: "Diagnóstico por scanner e limpeza de bicos.",
        category: "Diagnóstico",
        price_note: null,
      },
    ],
    gallery: [],
  };
}
