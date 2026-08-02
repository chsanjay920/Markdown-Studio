import type {
  ExportSettings,
  MarginPreset,
  PageMargins,
  ThemeId,
  TypographySettings,
} from "@/types";

export const DEFAULT_TYPOGRAPHY: TypographySettings = {
  bodyFont: "inter",
  headingFont: "inter",
  codeFont: "roboto-mono",
  fontSize: 11,
  lineHeight: 1.65,
  paragraphSpacing: 0.9,
  letterSpacing: 0,
};

export const MARGIN_PRESETS: Record<Exclude<MarginPreset, "custom">, PageMargins> = {
  normal: { top: 22, right: 20, bottom: 22, left: 20 },
  narrow: { top: 14, right: 12, bottom: 14, left: 12 },
  wide: { top: 28, right: 30, bottom: 28, left: 30 },
};

export function resolveMargins(settings: ExportSettings): PageMargins {
  if (settings.marginPreset === "custom") return settings.margins;
  return MARGIN_PRESETS[settings.marginPreset];
}

export function createDefaultExportSettings(): ExportSettings {
  return {
    paperSize: "a4",
    orientation: "portrait",
    marginPreset: "normal",
    margins: { ...MARGIN_PRESETS.normal },
    scale: 1,
    quality: "print",
    headerEnabled: false,
    headerText: "{title}",
    footerEnabled: true,
    footerText: "",
    pageNumbers: true,
    watermarkEnabled: false,
    watermarkText: "CONFIDENTIAL",
    metadata: { title: "", author: "", subject: "", keywords: "" },
    includeCoverPage: false,
    includeToc: false,
    includeBookmarks: true,
    pageBreakBeforeH1: false,
    passwordEnabled: false,
    password: "",
  };
}

export function createDefaultTypography(themeId?: ThemeId): TypographySettings {
  void themeId;
  return { ...DEFAULT_TYPOGRAPHY };
}

/** Paper dimensions in millimeters (portrait). */
export const PAPER_SIZES_MM: Record<ExportSettings["paperSize"], { width: number; height: number }> =
  {
    a4: { width: 210, height: 297 },
    letter: { width: 215.9, height: 279.4 },
    legal: { width: 215.9, height: 355.6 },
  };
