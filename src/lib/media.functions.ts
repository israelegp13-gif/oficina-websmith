import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { MAX_GALLERY, MAX_UPLOAD_BYTES, validateImageFile } from "./site";

const kindSchema = z.enum(["logo", "cover", "gallery"]);
const altSchema = z.string().trim().max(160);

async function getWorkshopId(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data, error } = await context.supabase
    .from("workshop_members")
    .select("workshop_id")
    .eq("user_id", context.userId)
    .maybeSingle();

  if (error) {
    console.error("media membership lookup", error.message);
    throw new Error("Não foi possível validar o acesso à oficina.");
  }
  if (!data) throw new Error("Oficina não encontrada.");
  return data.workshop_id;
}

async function removeStoredFiles(supabase: SupabaseClient<Database>, paths: string[]) {
  if (!paths.length) return;
  const { error } = await supabase.storage.from("workshop-media").remove(paths);
  if (error) console.error("media storage cleanup", error.message);
}

export const uploadImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((value) => {
    if (!(value instanceof FormData)) throw new Error("Envio inválido.");
    const file = value.get("file");
    if (!(file instanceof File)) throw new Error("Selecione uma imagem.");
    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      throw new Error("A imagem deve ter até 5 MB.");
    }

    return {
      file,
      kind: kindSchema.parse(value.get("kind")),
      alt: altSchema.parse(value.get("alt") ?? ""),
    };
  })
  .handler(async ({ data, context }) => {
    const workshopId = await getWorkshopId(context);
    const bytes = new Uint8Array(await data.file.arrayBuffer());
    const validation = validateImageFile(data.file, bytes);
    if (!validation.ok) return validation;

    if (data.kind === "gallery") {
      const { count, error } = await context.supabase
        .from("media_assets")
        .select("id", { count: "exact", head: true })
        .eq("workshop_id", workshopId)
        .eq("kind", "gallery");
      if (error) {
        console.error("gallery count", error.message);
        return { ok: false as const, error: "Não foi possível validar a galeria." };
      }
      if ((count ?? 0) >= MAX_GALLERY) {
        return {
          ok: false as const,
          error: `A galeria aceita até ${MAX_GALLERY} fotos.`,
        };
      }
    }

    const extension =
      validation.type === "image/png" ? "png" : validation.type === "image/webp" ? "webp" : "jpg";
    const path = `${workshopId}/${data.kind}-${crypto.randomUUID()}.${extension}`;
    const url = `/api/public/media/${path}`;

    const upload = await context.supabase.storage.from("workshop-media").upload(path, bytes, {
      contentType: validation.type,
      cacheControl: "31536000",
      upsert: false,
    });
    if (upload.error) {
      console.error("media upload", upload.error.message);
      return { ok: false as const, error: "Não foi possível enviar a imagem. Tente novamente." };
    }

    const { data: signed, error: signedError } = await context.supabase.storage
      .from("workshop-media")
      .createSignedUrl(path, 15 * 60);
    if (signedError || !signed) {
      console.error("media signed url", signedError?.message);
      await removeStoredFiles(context.supabase, [path]);
      return { ok: false as const, error: "Não foi possível preparar a prévia da imagem." };
    }

    const { data: previous, error: previousError } =
      data.kind === "gallery"
        ? { data: [], error: null }
        : await context.supabase
            .from("media_assets")
            .select("id,path")
            .eq("workshop_id", workshopId)
            .eq("kind", data.kind);
    if (previousError) {
      console.error("media previous assets", previousError.message);
      await removeStoredFiles(context.supabase, [path]);
      return { ok: false as const, error: "Não foi possível atualizar a imagem atual." };
    }

    const { error: insertError } = await context.supabase.from("media_assets").insert({
      workshop_id: workshopId,
      path,
      url,
      kind: data.kind,
      size_bytes: bytes.byteLength,
      mime_type: validation.type,
      alt: data.alt || null,
    });
    if (insertError) {
      console.error("media metadata insert", insertError.message);
      await removeStoredFiles(context.supabase, [path]);
      return { ok: false as const, error: "Não foi possível salvar os dados da imagem." };
    }

    if (data.kind === "logo" || data.kind === "cover") {
      const update =
        data.kind === "logo"
          ? await context.supabase.from("workshops").update({ logo_url: url }).eq("id", workshopId)
          : await context.supabase
              .from("workshops")
              .update({ cover_url: url })
              .eq("id", workshopId);
      const updateError = update.error;
      if (updateError) {
        console.error("media workshop reference update", updateError.message);
        await context.supabase
          .from("media_assets")
          .delete()
          .eq("workshop_id", workshopId)
          .eq("path", path);
        await removeStoredFiles(context.supabase, [path]);
        return { ok: false as const, error: "Não foi possível atualizar a imagem da oficina." };
      }
    }

    if (previous?.length) {
      const oldIds = previous.map((asset) => asset.id);
      const oldPaths = previous.map((asset) => asset.path);
      const { error: deleteError } = await context.supabase
        .from("media_assets")
        .delete()
        .in("id", oldIds)
        .eq("workshop_id", workshopId);
      if (deleteError) {
        console.error("media old metadata cleanup", deleteError.message);
      } else {
        await removeStoredFiles(context.supabase, oldPaths);
      }
    }

    return { ok: true as const, url, previewUrl: signed.signedUrl };
  });

export const deleteImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((value) => z.object({ id: z.uuid() }).parse(value))
  .handler(async ({ data, context }) => {
    const workshopId = await getWorkshopId(context);
    const { data: asset, error: assetError } = await context.supabase
      .from("media_assets")
      .select("id,path,kind")
      .eq("id", data.id)
      .eq("workshop_id", workshopId)
      .maybeSingle();

    if (assetError) {
      console.error("media asset lookup", assetError.message);
      return { ok: false as const, error: "Não foi possível localizar a imagem." };
    }
    if (!asset) return { ok: false as const, error: "Imagem não encontrada." };

    if (asset.kind === "logo" || asset.kind === "cover") {
      const { data: related, error: relatedError } = await context.supabase
        .from("media_assets")
        .select("id,path")
        .eq("workshop_id", workshopId)
        .eq("kind", asset.kind);
      if (relatedError) {
        console.error("media related assets lookup", relatedError.message);
        return { ok: false as const, error: "Não foi possível remover a imagem da oficina." };
      }

      const update =
        asset.kind === "logo"
          ? await context.supabase.from("workshops").update({ logo_url: null }).eq("id", workshopId)
          : await context.supabase
              .from("workshops")
              .update({ cover_url: null })
              .eq("id", workshopId);
      if (update.error) {
        console.error("media reference clear", update.error.message);
        return { ok: false as const, error: "Não foi possível remover a imagem da oficina." };
      }

      const ids = (related ?? []).map((item) => item.id);
      const paths = (related ?? []).map((item) => item.path);
      if (ids.length) {
        const { error: deleteError } = await context.supabase
          .from("media_assets")
          .delete()
          .in("id", ids)
          .eq("workshop_id", workshopId);
        if (deleteError) {
          console.error("media metadata delete", deleteError.message);
          return { ok: false as const, error: "Não foi possível remover a imagem." };
        }
      }
      await removeStoredFiles(context.supabase, paths);
      return { ok: true as const };
    }

    const { error: deleteError } = await context.supabase
      .from("media_assets")
      .delete()
      .eq("id", asset.id)
      .eq("workshop_id", workshopId);
    if (deleteError) {
      console.error("media metadata delete", deleteError.message);
      return { ok: false as const, error: "Não foi possível remover a imagem." };
    }

    await removeStoredFiles(context.supabase, [asset.path]);
    return { ok: true as const };
  });
