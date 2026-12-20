# Google Maps integration

The workshop owner supplies a Google Maps share link. WebSmith resolves the link to a Place ID and requests current place details and up to five reviews from Places API (New).

## Required server secret

Configure `GOOGLE_MAPS_API_KEY` in the Lovable Cloud / deployment environment secrets. Never expose this key to the browser or commit it to Git.

In Google Cloud Console:

1. Select the Google Cloud project used by WebSmith.
2. Enable **Places API (New)** and attach a billing account.
3. Create an API key restricted to Places API (New).
4. Apply appropriate server-side application restrictions for the deployment environment.
5. Add the key as the `GOOGLE_MAPS_API_KEY` server secret and redeploy.

Set usage quotas and billing alerts. Place Details requests that include `rating` and `userRatingCount` use the Enterprise SKU; adding `reviews` uses the Enterprise + Atmosphere SKU. Public-site review details are fetched when a visitor reaches the reviews section, so each eligible page view can incur a Places API request.

## Google Maps content requirements

- WebSmith stores only the owner-provided Maps URL and the Place ID.
- Place details, coordinates, ratings, and review text are fetched live and are not cached or persisted.
- Places API returns at most five reviews, ordered by relevance.
- Display the Google Maps attribution, author attribution, and a direct Google Maps source link for every review.
- Explain that reviews are ordered by relevance and that Google does not individually verify every review.
- Keep the Maps-provided content visually distinct from workshop-authored content.
- Public-facing terms of use and privacy policy must incorporate the applicable Google Maps terms and privacy policy before enabling this integration in production.

See [Places API policies](https://developers.google.com/maps/documentation/places/web-service/policies) and [Place Details](https://developers.google.com/maps/documentation/places/web-service/place-details).
