import type { Hour, TemplateId } from "./site";
import type { SiteTheme } from "./site-theme";

export type SiteService = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price_note: string | null;
};
export type SiteImage = { url: string; alt: string | null };
export type SiteData = {
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  instagram: string | null;
  facebook: string | null;
  google_maps_url: string | null;
  google_place_id: string | null;
  street: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  hours: Hour[];
  specialties: string[];
  differentials: string[];
  logo_url: string | null;
  cover_url: string | null;
  template: TemplateId;
  theme: SiteTheme;
  services: SiteService[];
  gallery: SiteImage[];
};

export type PublicSiteResult =
  | { state: "published"; site: SiteData; seoTitle: string; seoDescription: string }
  | { state: "unpublished" }
  | { state: "missing" };
