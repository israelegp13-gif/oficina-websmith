import {
  extractGooglePlaceId,
  googleMapsSearchQuery,
  googlePlaceIdSchema,
  isAllowedGoogleMapsUrl,
  type GooglePlaceCandidate,
  type GooglePlaceDetails,
  type GooglePlaceReview,
} from "./google-maps";

const PLACES_API = "https://places.googleapis.com/v1";
const REDIRECT_LIMIT = 5;

function apiKey(): string {
  const key = process.env["GOOGLE_MAPS_API_KEY"];
  if (!key) {
    throw new Error(
      "A integração com o Google Maps ainda não foi ativada. O administrador do WebSmith precisa configurar a chave GOOGLE_MAPS_API_KEY.",
    );
  }
  return key;
}

function safeMapsUrl(value: string): URL {
  if (!isAllowedGoogleMapsUrl(value)) {
    throw new Error("Cole um link de compartilhamento válido do Google Maps.");
  }
  return new URL(value);
}

async function expandGoogleMapsUrl(value: string): Promise<string> {
  let current = safeMapsUrl(value).toString();
  for (let attempt = 0; attempt < REDIRECT_LIMIT; attempt += 1) {
    const response = await fetch(current, {
      method: "GET",
      redirect: "manual",
      cache: "no-store",
      headers: { "user-agent": "Mozilla/5.0 WebSmith Google Maps link resolver" },
      signal: AbortSignal.timeout(8000),
    });
    const location = response.headers.get("location");
    response.body?.cancel().catch(() => undefined);
    if (!location || response.status < 300 || response.status >= 400) break;
    const next = new URL(location, current).toString();
    current = safeMapsUrl(next).toString();
  }
  return current;
}

async function googleRequest<T>(url: string, init: RequestInit): Promise<T> {
  const key = apiKey();
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  headers.set("X-Goog-Api-Key", key);
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    headers,
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    console.error("Google Places API", response.status, body?.error?.message ?? "request failed");
    if (response.status === 404)
      throw new Error("Não encontramos esse estabelecimento no Google Maps.");
    if (response.status === 429)
      throw new Error(
        "O limite de consultas do Google Maps foi atingido. Tente novamente mais tarde.",
      );
    throw new Error(
      "Não foi possível consultar o Google Maps agora. Verifique o link e tente novamente.",
    );
  }
  return (await response.json()) as T;
}

type PlaceDetailsResponse = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: Array<{
    rating?: number;
    text?: { text?: string; languageCode?: string };
    originalText?: { text?: string; languageCode?: string };
    relativePublishTimeDescription?: string;
    authorAttribution?: {
      displayName?: string;
      uri?: string;
      photoUri?: string;
    };
    googleMapsUri?: string;
  }>;
};

function mapDetails(place: PlaceDetailsResponse): GooglePlaceDetails {
  const id = place.id ?? "";
  const reviews: GooglePlaceReview[] = (place.reviews ?? []).slice(0, 5).map((review) => ({
    rating: review.rating ?? 0,
    text: review.text?.text ?? review.originalText?.text ?? "",
    relativeDate: review.relativePublishTimeDescription ?? "",
    authorName: review.authorAttribution?.displayName ?? "Cliente do Google Maps",
    authorProfileUrl: review.authorAttribution?.uri ?? null,
    authorPhotoUrl: review.authorAttribution?.photoUri ?? null,
    googleMapsUrl: review.googleMapsUri ?? place.googleMapsUri ?? null,
    isTranslated: Boolean(
      review.text?.languageCode &&
        review.originalText?.languageCode &&
        review.text.languageCode !== review.originalText.languageCode,
    ),
  }));
  return {
    id,
    name: place.displayName?.text ?? "Estabelecimento no Google Maps",
    address: place.formattedAddress ?? "",
    rating: typeof place.rating === "number" ? place.rating : null,
    reviewCount: place.userRatingCount ?? 0,
    googleMapsUrl: place.googleMapsUri ?? null,
    reviews,
  };
}

export async function getGooglePlaceDetails(placeId: string): Promise<GooglePlaceDetails> {
  const id = googlePlaceIdSchema.parse(placeId);
  const place = await googleRequest<PlaceDetailsResponse>(
    `${PLACES_API}/places/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: {
        "X-Goog-FieldMask":
          "id,displayName,formattedAddress,rating,userRatingCount,googleMapsUri,reviews",
      },
    },
  );
  return mapDetails(place);
}

type SearchResponse = {
  places?: Array<{
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
  }>;
};

async function searchPlaces(query: string): Promise<GooglePlaceCandidate[]> {
  const result = await googleRequest<SearchResponse>(`${PLACES_API}/places:searchText`, {
    method: "POST",
    headers: {
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress",
    },
    body: JSON.stringify({
      textQuery: query,
      languageCode: "pt-BR",
      regionCode: "BR",
      maxResultCount: 5,
    }),
  });
  return (result.places ?? []).flatMap((place) => {
    if (!place.id) return [];
    return [
      {
        id: place.id,
        name: place.displayName?.text ?? "Estabelecimento",
        address: place.formattedAddress ?? "",
      },
    ];
  });
}

export async function resolveGoogleMapsLink(value: string): Promise<{
  candidates: GooglePlaceCandidate[];
  details: GooglePlaceDetails | null;
}> {
  const expanded = await expandGoogleMapsUrl(value);
  const placeId = extractGooglePlaceId(expanded);
  if (placeId) {
    const details = await getGooglePlaceDetails(placeId);
    return {
      candidates: [{ id: details.id, name: details.name, address: details.address }],
      details,
    };
  }
  const query = googleMapsSearchQuery(expanded);
  if (!query) {
    throw new Error(
      "Não conseguimos identificar a oficina nesse link. Abra o perfil da oficina no Google Maps e use Compartilhar para copiar o link novamente.",
    );
  }
  const candidates = await searchPlaces(query);
  if (!candidates.length) {
    throw new Error(
      "Não encontramos uma oficina correspondente. Confira se o link aponta para o perfil correto.",
    );
  }
  return { candidates, details: null };
}
