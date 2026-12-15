import { createFileRoute } from "@tanstack/react-router";

// Serves workshop images from private storage. Paths contain random ids; only image files are stored.
export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!/^[0-9a-f-]{36}\/(logo|cover|gallery)-[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path)) {
          return new Response("Not found", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("workshop-media").download(path);
        if (error || !data) return new Response("Not found", { status: 404 });
        const type = path.endsWith(".png")
          ? "image/png"
          : path.endsWith(".webp")
            ? "image/webp"
            : "image/jpeg";
        return new Response(data, {
          headers: {
            "content-type": type,
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
