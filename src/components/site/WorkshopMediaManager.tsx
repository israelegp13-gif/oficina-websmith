import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, RefreshCw, Trash2, Upload, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_GALLERY } from "@/lib/site";
import { cropAndOptimizeImage, type WorkshopMediaKind } from "@/lib/image-processing";
import { deleteImage, uploadImage } from "@/lib/media.functions";
import { getWorkshopSetup } from "@/lib/workshop-onboarding.functions";

export type WorkshopMediaAsset = {
  id: string;
  path: string;
  url: string;
  alt: string | null;
  kind: WorkshopMediaKind;
  preview_url: string | null;
};

type Props = {
  assets: WorkshopMediaAsset[];
  onAssetsChange: (assets: WorkshopMediaAsset[]) => void;
};

const mediaLabels: Record<WorkshopMediaKind, string> = {
  logo: "Logotipo",
  cover: "Imagem de capa",
  gallery: "Foto da galeria",
};

const mediaDescriptions: Record<WorkshopMediaKind, string> = {
  logo: "Identifica sua oficina no cabeçalho do site.",
  cover: "Imagem principal que apresenta a estrutura e o ambiente.",
  gallery: "Mostre o espaço, equipamentos e serviços realizados.",
};

const cropRatios: Record<WorkshopMediaKind, string> = {
  logo: "proporção original",
  cover: "16:9",
  gallery: "4:3",
};

function MediaCard({
  kind,
  asset,
  onChoose,
  onDelete,
  disabled,
}: {
  kind: WorkshopMediaKind;
  asset: WorkshopMediaAsset | undefined;
  onChoose: (kind: WorkshopMediaKind) => void;
  onDelete?: (id: string) => void;
  disabled: boolean;
}) {
  const ratioClass =
    kind === "logo" ? "aspect-[2/1]" : kind === "cover" ? "aspect-video" : "aspect-[4/3]";

  return (
    <article className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-4">
      <div className={`overflow-hidden rounded-lg bg-[#F3F5F7] ${ratioClass}`}>
        {asset?.preview_url ? (
          <img
            src={asset.preview_url}
            alt={asset.alt || mediaLabels[kind]}
            className={`h-full w-full ${kind === "logo" ? "object-contain p-4" : "object-cover"}`}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#94A3B8]">
            <ImagePlus className="h-6 w-6" aria-hidden="true" />
            <span className="text-xs">{asset ? "Prévia indisponível" : "Nenhuma imagem"}</span>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[#111820]">{mediaLabels[kind]}</h3>
          <p className="mt-1 text-xs leading-5 text-[#64748B]">{mediaDescriptions[kind]}</p>
        </div>
        {asset && onDelete ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            disabled={disabled}
            aria-label={`Remover ${mediaLabels[kind].toLowerCase()}`}
            onClick={() => onDelete(asset.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        ) : null}
      </div>
      <Button
        type="button"
        variant={asset ? "outline" : "secondary"}
        className="mt-4 w-full"
        disabled={disabled}
        onClick={() => onChoose(kind)}
      >
        <Upload className="h-4 w-4" />
        {asset ? "Trocar imagem" : "Adicionar imagem"}
      </Button>
    </article>
  );
}

export function WorkshopMediaManager({ assets, onAssetsChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useServerFn(uploadImage);
  const remove = useServerFn(deleteImage);
  const loadSetup = useServerFn(getWorkshopSetup);
  const [pendingKind, setPendingKind] = useState<WorkshopMediaKind | null>(null);
  const [activeKind, setActiveKind] = useState<WorkshopMediaKind | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [horizontalPosition, setHorizontalPosition] = useState(50);
  const [verticalPosition, setVerticalPosition] = useState(50);
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [sourcePreview, setSourcePreview] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile) {
      setSourcePreview(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setSourcePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const logo = assets.find((asset) => asset.kind === "logo");
  const cover = assets.find((asset) => asset.kind === "cover");
  const gallery = assets.filter((asset) => asset.kind === "gallery");

  function chooseImage(kind: WorkshopMediaKind) {
    setPendingKind(kind);
    inputRef.current?.click();
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || !pendingKind) return;
    setError("");
    setNotice("");
    setActiveKind(pendingKind);
    setSelectedFile(file);
    setHorizontalPosition(50);
    setVerticalPosition(50);
    setAlt(
      pendingKind === "logo"
        ? "Logotipo da oficina"
        : pendingKind === "cover"
          ? "Imagem de capa da oficina"
          : "Foto da estrutura da oficina",
    );
  }

  function cancelCrop() {
    setActiveKind(null);
    setSelectedFile(null);
    setAlt("");
  }

  async function refreshAssets() {
    const result = await loadSetup();
    onAssetsChange(result.media as WorkshopMediaAsset[]);
  }

  async function saveImage() {
    if (!activeKind || !selectedFile) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const optimized = await cropAndOptimizeImage(
        selectedFile,
        activeKind,
        horizontalPosition,
        verticalPosition,
      );
      const formData = new FormData();
      formData.append("file", optimized);
      formData.append("kind", activeKind);
      formData.append("alt", alt.trim());
      const result = await upload({ data: formData });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      await refreshAssets();
      setNotice(`${mediaLabels[activeKind]} atualizada.`);
      cancelCrop();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível enviar a imagem.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteAsset(id: string) {
    if (!window.confirm("Deseja remover esta imagem?")) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await remove({ data: { id } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      await refreshAssets();
      setNotice("Imagem removida.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível remover a imagem.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#111820]">Identidade visual da oficina</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#64748B]">
            Adicione imagens reais para dar personalidade ao site. Você poderá ajustar o
            enquadramento antes de salvar.
          </p>
        </div>
        <span className="text-xs text-[#64748B]">Até 12 fotos na galeria</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className="sr-only"
        onChange={onFileChange}
        aria-label="Selecionar imagem para enviar"
      />

      <div className="grid gap-4 md:grid-cols-2">
        <MediaCard
          kind="logo"
          asset={logo}
          onChoose={chooseImage}
          onDelete={deleteAsset}
          disabled={busy}
        />
        <MediaCard
          kind="cover"
          asset={cover}
          onChoose={chooseImage}
          onDelete={deleteAsset}
          disabled={busy}
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#111820]">Galeria da oficina</h3>
            <p className="mt-1 text-xs text-[#64748B]">
              {gallery.length} de {MAX_GALLERY} imagens
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy || gallery.length >= MAX_GALLERY}
            onClick={() => chooseImage("gallery")}
          >
            <ImagePlus className="h-4 w-4" /> Adicionar foto
          </Button>
        </div>
        {gallery.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {gallery.map((asset) => (
              <div key={asset.id} className="relative overflow-hidden rounded-lg bg-white">
                <div className="aspect-[4/3] bg-[#E8EDF1]">
                  {asset.preview_url ? (
                    <img
                      src={asset.preview_url}
                      alt={asset.alt || "Foto da oficina"}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  disabled={busy}
                  aria-label="Remover foto da galeria"
                  className="absolute right-2 top-2 shadow-sm"
                  onClick={() => void deleteAsset(asset.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-[#CBD5E1] px-4 py-6 text-center text-sm text-[#64748B]">
            As fotos da oficina aparecerão aqui.
          </p>
        )}
      </div>

      {activeKind && selectedFile && sourcePreview ? (
        <div className="space-y-4 rounded-xl border border-[#CBD5E1] bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#111820]">
                Ajustar {mediaLabels[activeKind].toLowerCase()}
              </h3>
              <p className="mt-1 text-xs text-[#64748B]">
                Enquadramento {cropRatios[activeKind]}. Arraste os controles para posicionar a
                imagem.
              </p>
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Cancelar edição da imagem"
              disabled={busy}
              onClick={cancelCrop}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div
            className={`mx-auto max-h-[360px] overflow-hidden rounded-lg bg-[#111820] ${activeKind === "logo" ? "aspect-[2/1] max-w-[560px]" : activeKind === "cover" ? "aspect-video max-w-[640px]" : "aspect-[4/3] max-w-[480px]"}`}
          >
            <img
              src={sourcePreview}
              alt="Prévia do enquadramento"
              className={
                activeKind === "logo"
                  ? "h-full w-full bg-white object-contain p-4"
                  : "h-full w-full object-cover"
              }
              style={{ objectPosition: `${horizontalPosition}% ${verticalPosition}%` }}
            />
          </div>

          {activeKind === "logo" ? (
            <p className="text-xs leading-5 text-[#64748B]">
              O logotipo será ajustado sem cortar o símbolo ou o nome da oficina.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#475569]">
                Posição horizontal
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={horizontalPosition}
                  onChange={(event) => setHorizontalPosition(Number(event.target.value))}
                  className="mt-2 w-full accent-[#FF6B35]"
                  aria-label="Ajustar posição horizontal do recorte"
                />
              </label>
              <label className="block text-xs font-medium text-[#475569]">
                Posição vertical
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={verticalPosition}
                  onChange={(event) => setVerticalPosition(Number(event.target.value))}
                  className="mt-2 w-full accent-[#FF6B35]"
                  aria-label="Ajustar posição vertical do recorte"
                />
              </label>
            </div>
          )}

          <label className="block text-sm font-medium text-[#111820]">
            Texto alternativo
            <Input
              value={alt}
              maxLength={160}
              onChange={(event) => setAlt(event.target.value)}
              className="mt-1.5"
              placeholder="Descreva brevemente a imagem"
            />
          </label>

          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={busy} onClick={cancelCrop}>
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={busy}
              onClick={() => void saveImage()}
              className="bg-[#FF6B35] text-white hover:bg-[#E65322]"
            >
              {busy ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" /> Preparando...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" /> Otimizar e salvar
                </>
              )}
            </Button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-sm text-[#B42318]">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" aria-live="polite" className="text-sm font-medium text-[#16804A]">
          {notice}
        </p>
      ) : null}
      <p className="text-xs leading-5 text-[#64748B]">
        As imagens são convertidas para WebP e otimizadas no navegador. O arquivo enviado deve ter
        até 5 MB; a galeria aceita no máximo 12 fotos.
      </p>
    </section>
  );
}
