import { describe, expect, it } from "vitest";
import {
  extractGooglePlaceId,
  googleMapsSearchQuery,
  googleMapsUrlSchema,
  isAllowedGoogleMapsUrl,
} from "@/lib/google-maps";

describe("Google Maps link parsing", () => {
  it("accepts supported Google Maps share links and rejects arbitrary hosts", () => {
    expect(googleMapsUrlSchema.safeParse("https://maps.app.goo.gl/abc123").success).toBe(true);
    expect(googleMapsUrlSchema.safeParse("https://www.google.com/maps/place/Oficina").success).toBe(
      true,
    );
    expect(googleMapsUrlSchema.safeParse("https://example.com/maps/place/Oficina").success).toBe(
      false,
    );
    expect(isAllowedGoogleMapsUrl("http://maps.app.goo.gl/abc123")).toBe(false);
  });

  it("extracts Place IDs from official Maps URL parameters", () => {
    const id = "ChIJN1t_tDeuEmsRUsoyG83frY4";
    expect(
      extractGooglePlaceId(
        `https://www.google.com/maps/search/?api=1&query=Oficina&query_place_id=${id}`,
      ),
    ).toBe(id);
  });

  it("extracts Place IDs embedded in shared Maps URLs", () => {
    const id = "ChIJN1t_tDeuEmsRUsoyG83frY4";
    expect(
      extractGooglePlaceId(
        `https://www.google.com/maps/place/Oficina/data=!4m2!3m1!1s${id}`,
      ),
    ).toBe(id);
  });

  it("extracts a text query when a share link does not expose a Place ID", () => {
    expect(googleMapsSearchQuery("https://www.google.com/maps/place/Oficina+Mecanica/")).toBe(
      "Oficina Mecanica",
    );
    expect(
      googleMapsSearchQuery("https://www.google.com/maps/search/?api=1&query=Oficina%20Central"),
    ).toBe("Oficina Central");
  });
});
