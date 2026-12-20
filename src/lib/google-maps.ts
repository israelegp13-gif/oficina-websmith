import { z } from "zod";

const GOOGLE_MAPS_HOSTS = new Set([
  "google.com",
  "www.google.com",
  "maps.google.com",
  "maps.app.goo.gl",
  "goo.gl",
]);

export const googlePlaceIdSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{5,200}$/, "Identificador do Google Maps inválido.");

export const googleMapsUrlSchema = z
  .string()
  .trim()
  .max(2048, "O link do Google Maps é muito longo.")
  .refine((value) => value === "" || isAllowedGoogleMapsUrl(value), {
    message: "Informe um link válido do Google Maps.",
  });

export function isAllowedGoogleMapsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    if (!GOOGLE_MAPS_HOSTS.has(url.hostname.toLowerCase())) return false;
    if (url.hostname === "google.com" || url.hostname === "www.google.com") {
      return url.pathname.startsWith("/maps");
    }
    if (url.hostname === "maps.google.com") return true;
    if (url.hostname === "goo.gl") return url.pathname.startsWith("/maps");
    return url.hostname === "maps.app.goo.gl";
  } catch {
    return false;
  }
}

export function extractGooglePlaceId(value: string): string | null {
  try {
    const url = new URL(value);
    const direct =
      url.searchParams.get("query_place_id") ??
      url.searchParams.get("place_id") ??
      url.searchParams.get("placeId");
    if (direct && googlePlaceIdSchema.safeParse(direct).success) return direct;

    const embedded = value.match(/!1s(ChI[A-Za-z0-9_-]{10,})/);
    if (embedded?.[1] && googlePlaceIdSchema.safeParse(embedded[1]).success) {
      return embedded[1];
    }
    const query = url.searchParams.get("q") ?? "";
    const queryId = query.match(/place_id:([A-Za-z0-9_-]{5,200})/i)?.[1];
    if (queryId && googlePlaceIdSchema.safeParse(queryId).success) return queryId;
    return null;
  } catch {
    return null;
  }
}

export function googleMapsSearchQuery(value: string): string | null {
  try {
    const url = new URL(value);
    const query = url.searchParams.get("query") ?? url.searchParams.get("q");
    if (query && !query.toLowerCase().includes("place_id:")) return query.slice(0, 200);
    const placePath = url.pathname.match(/\/maps\/place\/([^/]+)/i)?.[1];
    if (!placePath) return null;
    return decodeURIComponent(placePath.replaceAll("+", " ")).slice(0, 200);
  } catch {
    return null;
  }
}

export type GooglePlaceCandidate = {
  id: string;
  name: string;
  address: string;
};

export type GooglePlaceReview = {
  rating: number;
  text: string;
  relativeDate: string;
  authorName: string;
  authorProfileUrl: string | null;
  authorPhotoUrl: string | null;
  googleMapsUrl: string | null;
  isTranslated: boolean;
};

export type GooglePlaceDetails = GooglePlaceCandidate & {
  rating: number | null;
  reviewCount: number;
  googleMapsUrl: string | null;
  reviews: GooglePlaceReview[];
};
