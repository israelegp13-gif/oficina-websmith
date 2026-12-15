import { MAX_UPLOAD_BYTES } from "./site";

export type WorkshopMediaKind = "logo" | "cover" | "gallery";

const cropTargets: Record<
  WorkshopMediaKind,
  { aspectRatio: number; width: number; height: number }
> = {
  logo: { aspectRatio: 2, width: 1600, height: 800 },
  cover: { aspectRatio: 16 / 9, width: 1920, height: 1080 },
  gallery: { aspectRatio: 4 / 3, width: 1600, height: 1200 },
};

export type CropRectangle = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function calculateCropRectangle(
  sourceWidth: number,
  sourceHeight: number,
  aspectRatio: number,
  horizontalPosition = 50,
  verticalPosition = 50,
): CropRectangle {
  if (sourceWidth <= 0 || sourceHeight <= 0 || aspectRatio <= 0 || !Number.isFinite(aspectRatio)) {
    throw new Error("Dimensões de imagem inválidas.");
  }

  const xPosition = Math.min(100, Math.max(0, horizontalPosition)) / 100;
  const yPosition = Math.min(100, Math.max(0, verticalPosition)) / 100;
  const sourceRatio = sourceWidth / sourceHeight;

  if (sourceRatio > aspectRatio) {
    const width = sourceHeight * aspectRatio;
    return {
      x: (sourceWidth - width) * xPosition,
      y: 0,
      width,
      height: sourceHeight,
    };
  }

  const height = sourceWidth / aspectRatio;
  return {
    x: 0,
    y: (sourceHeight - height) * yPosition,
    width: sourceWidth,
    height,
  };
}

export function calculateContainRectangle(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
): CropRectangle {
  if (
    sourceWidth <= 0 ||
    sourceHeight <= 0 ||
    targetWidth <= 0 ||
    targetHeight <= 0
  ) {
    throw new Error("Dimensões de imagem inválidas.");
  }
  const scale = Math.min(targetWidth / sourceWidth, targetHeight / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  return {
    x: (targetWidth - width) / 2,
    y: (targetHeight - height) / 2,
    width,
    height,
  };
}

export async function cropAndOptimizeImage(
  file: File,
  kind: WorkshopMediaKind,
  horizontalPosition: number,
  verticalPosition: number,
): Promise<File> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Envie uma imagem JPG, PNG ou WebP.");
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error("A imagem original deve ter até 20 MB.");
  }

  const target = cropTargets[kind];
  const bitmap = await createImageBitmap(file);
  try {
    if (
      bitmap.width > 12000 ||
      bitmap.height > 12000 ||
      bitmap.width * bitmap.height > 40_000_000
    ) {
      throw new Error("A resolução original é muito alta. Reduza a imagem antes de enviar.");
    }
    const canvas = document.createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Não foi possível preparar a imagem.");

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    if (kind === "logo") {
      const fit = calculateContainRectangle(
        bitmap.width,
        bitmap.height,
        target.width,
        target.height,
      );
      context.drawImage(
        bitmap,
        0,
        0,
        bitmap.width,
        bitmap.height,
        fit.x,
        fit.y,
        fit.width,
        fit.height,
      );
    } else {
      const crop = calculateCropRectangle(
        bitmap.width,
        bitmap.height,
        target.aspectRatio,
        horizontalPosition,
        verticalPosition,
      );
      context.drawImage(
        bitmap,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        target.width,
        target.height,
      );
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Não foi possível otimizar a imagem."));
        },
        "image/webp",
        0.84,
      );
    });

    if (blob.type !== "image/webp") {
      throw new Error("Seu navegador não conseguiu otimizar a imagem para WebP.");
    }
    if (blob.size > MAX_UPLOAD_BYTES) {
      throw new Error("A imagem otimizada ainda passa de 5 MB. Escolha outra imagem.");
    }

    const baseName = file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "imagem";
    return new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}
