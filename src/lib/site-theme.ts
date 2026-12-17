import { z } from "zod";

export const SITE_PALETTES = [
  {
    id: "azul-oficina",
    name: "Azul oficina",
    description: "Inspirada na referência WebSmith",
    colors: {
      primary: "#101D31",
      accent: "#1689FF",
      surface: "#1B2B40",
      background: "#0B1422",
      text: "#F7FAFC",
      muted: "#A9B7C8",
    },
  },
  {
    id: "classica",
    name: "Clássica",
    description: "Grafite e laranja",
    colors: {
      primary: "#111820",
      accent: "#FF6B35",
      surface: "#1B2632",
      background: "#0D131A",
      text: "#F8FAFC",
      muted: "#A7B2BF",
    },
  },
  {
    id: "racing",
    name: "Racing",
    description: "Preto e vermelho",
    colors: {
      primary: "#171717",
      accent: "#E53935",
      surface: "#262626",
      background: "#101010",
      text: "#FAFAFA",
      muted: "#B0B0B0",
    },
  },
  {
    id: "tecnica",
    name: "Técnica",
    description: "Petróleo e ciano",
    colors: {
      primary: "#10343B",
      accent: "#25B9C7",
      surface: "#17454D",
      background: "#0A252B",
      text: "#F2FBFC",
      muted: "#A5C2C6",
    },
  },
  {
    id: "clean",
    name: "Clean",
    description: "Clara e objetiva",
    colors: {
      primary: "#F8FAFC",
      accent: "#2563EB",
      surface: "#E8EEF5",
      background: "#FFFFFF",
      text: "#17212B",
      muted: "#536273",
    },
  },
] as const;

export type PaletteId = (typeof SITE_PALETTES)[number]["id"];
export type SiteThemeColors = {
  primary: string;
  accent: string;
  surface: string;
  background: string;
  text: string;
  muted: string;
};
export type SiteTheme = {
  version: 1;
  paletteId: PaletteId;
  colors: SiteThemeColors;
  fontFamily: "inter" | "system";
};

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Use uma cor hexadecimal válida.");
export const siteThemeSchema = z
  .object({
    version: z.literal(1),
    paletteId: z.enum(["azul-oficina", "classica", "racing", "tecnica", "clean"]),
    colors: z
      .object({
        primary: hexColor,
        accent: hexColor,
        surface: hexColor,
        background: hexColor,
        text: hexColor,
        muted: hexColor,
      })
      .strict(),
    fontFamily: z.enum(["inter", "system"]),
  })
  .strict();

export const DEFAULT_SITE_THEME: SiteTheme = {
  version: 1,
  paletteId: "azul-oficina",
  colors: SITE_PALETTES[0].colors,
  fontFamily: "inter",
};

export function resolveSiteTheme(value: unknown): SiteTheme {
  const parsed = siteThemeSchema.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_SITE_THEME;
}

export function paletteTheme(paletteId: PaletteId): SiteTheme {
  const palette = SITE_PALETTES.find((item) => item.id === paletteId) ?? SITE_PALETTES[0];
  return { version: 1, paletteId: palette.id, colors: { ...palette.colors }, fontFamily: "inter" };
}

function channel(hex: string, offset: number) {
  const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}
export function contrastTextColor(background: string): "#FFFFFF" | "#111820" {\n  return contrastRatio("#FFFFFF", background) >= contrastRatio("#111820", background)\n    ? "#FFFFFF"\n    : "#111820";\n}\n\nexport function contrastRatio(foreground: string, background: string): number {
  const luminance = (hex: string) =>
    0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
  const a = luminance(foreground),
    b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
