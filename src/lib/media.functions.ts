import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { MAX_GALLERY, validateImageFile } from "./site";

const kindSchema = z.enum(["logo", "cover", "gallery"]);

export const uploadImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Envio inválido.");
    const file = d.get("file");
    if (!(file instanceof File)) throw new Error("Selecione uma imagem.");
    return {
      file,
      kind: kindSchema.parse(d.get("kind")),
      alt: z
        .string()
        .max(160)
        .parse(d.get("alt") ?? ""),
    };
  })
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    // Workshop comes from the signed-in user's membership, never from the browser.
    const { data: m } = await sb
      .from("workshop_members")
      .select("workshop_id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!m) return { ok: false as const, error: "Oficina não encontrada." };
    const wid = m.workshop_id;
    const buf = new Uint8Array(await data.file.arrayBuffer());
    const check = validateImageFile(data.file, buf);
    if (!check.ok) return { ok: false as const, error: check.error };
    if (data.kind === "gallery") {
      const { count } = await sb
        .from("media_assets")
        .select("id", { count: "exact", head: true })
        .eq("workshop_id", wid)
        .eq("kind", "gallery");
      if ((count ?? 0) >= MAX_GALLERY)
        return { ok: false as const, error: `A galeria aceita até ${MAX_GALLERY} fotos.` };
    }
    const ext = check.type === "image/png" ? "png" : check.type === "image/webp" ? "webp" : "jpg";
    const path = `${wid}/${data.kind}-${crypto.randomUUID()}.${ext}`;
    const up = await sb.storage
      .from("workshop-media")
      .upload(path, buf, { contentType: check.type, upsert: false });
    if (up.error) {
      console.error("upload", up.error.message);
      return { ok: false as const, error: "Não foi possível enviar a imagem. Tente novamente." };
    }
    const url = `/api/public/media/${path}`;
    if (data.kind !== "gallery") {
      const { data: old } = await sb
        .from("media_assets")
        .select("id,path")
        .eq("workshop_id", wid)
        .eq("kind", data.kind);
      if (old?.length) {
        await sb.storage.from("workshop-media").remove(old.map((o) => o.path));
        await sb
          .from("media_assets")
          .delete()
          .in(
            "id",
            old.map((o) => o.id),
          );
      }
    }
    const ins = await sb
      .from("media_assets")
      .insert({
        workshop_id: wid,
        path,
        url,
        kind: data.kind,
        size_bytes: buf.byteLength,
        mime_type: check.type,
        alt: data.alt || null,
      });
    if (ins.error) return { ok: false as const, error: "Não foi possível salvar a imagem." };
    if (data.kind === "logo") await sb.from("workshops").update({ logo_url: url }).eq("id", wid);
    if (data.kind === "cover") await sb.from("workshops").update({ cover_url: url }).eq("id", wid);
    return { ok: true as const, url };
  });

export const deleteImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const { data: asset } = await sb
      .from("media_assets")
      .select("id,path,kind,workshop_id")
      .eq("id", data.id)
      .maybeSingle();
    if (!asset) return { ok: false as const, error: "Imagem não encontrada." };
    await sb.storage.from("workshop-media").remove([asset.path]);
    await sb.from("media_assets").delete().eq("id", asset.id);
    if (asset.kind === "logo")
      await sb.from("workshops").update({ logo_url: null }).eq("id", asset.workshop_id);
    if (asset.kind === "cover")
      await sb.from("workshops").update({ cover_url: null }).eq("id", asset.workshop_id);
    return { ok: true as const };
  });
