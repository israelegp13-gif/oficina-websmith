import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!/^[0-9a-f-]{36}\/(logo|cover|gallery)-[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path)) {
          return new Response("Not found", { status: 404 });
        }

        // The anon client is constrained by RLS: only media attached to a published
        // workshop can be resolved through this public endpoint.
        const { publicClient } = await import("@/lib/public-site.server");
        const { data: asset, error: assetError } = await publicClient()
          .from("media_assets")
          .select("mime_type")
          .eq("path", path)
          .maybeSingle();
        if (assetError || !asset) return new Response("Not found", { status: 404 });

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(asset.mime_type)) {
          return new Response("Not found", { status: 404 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("workshop-media").download(path);
        if (error || !data) return new Response("Not found", { status: 404 });

        return new Response(data, {
          headers: {
            "content-type": asset.mime_type,
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
