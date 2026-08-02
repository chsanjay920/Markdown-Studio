import type { FontDefinition, FontId } from "@/types";

/**
 * Fonts available for rendered documents. Files are served from the
 * corresponding @fontsource packages via /api/assets/font/... routes so the
 * preview iframe and the Puppeteer PDF renderer load identical fonts.
 */
export const FONTS: Record<FontId, FontDefinition & { weights: number[]; hasItalic: boolean }> = {
  inter: {
    id: "inter",
    label: "Inter",
    family: `"Inter", ui-sans-serif, system-ui, sans-serif`,
    package: "@fontsource/inter",
    filePrefix: "inter-latin",
    category: "sans",
    weights: [400, 500, 600, 700, 800],
    hasItalic: true,
  },
  geist: {
    id: "geist",
    label: "Geist",
    family: `"Geist Sans", ui-sans-serif, system-ui, sans-serif`,
    package: "@fontsource/geist-sans",
    filePrefix: "geist-sans-latin",
    category: "sans",
    weights: [400, 500, 600, 700, 800],
    hasItalic: false,
  },
  "ibm-plex": {
    id: "ibm-plex",
    label: "IBM Plex Sans",
    family: `"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif`,
    package: "@fontsource/ibm-plex-sans",
    filePrefix: "ibm-plex-sans-latin",
    category: "sans",
    weights: [400, 500, 600, 700],
    hasItalic: true,
  },
  "source-serif": {
    id: "source-serif",
    label: "Source Serif",
    family: `"Source Serif 4", ui-serif, Georgia, serif`,
    package: "@fontsource/source-serif-4",
    filePrefix: "source-serif-4-latin",
    category: "serif",
    weights: [400, 500, 600, 700],
    hasItalic: true,
  },
  merriweather: {
    id: "merriweather",
    label: "Merriweather",
    family: `"Merriweather", ui-serif, Georgia, serif`,
    package: "@fontsource/merriweather",
    filePrefix: "merriweather-latin",
    category: "serif",
    weights: [400, 700],
    hasItalic: true,
  },
  "roboto-mono": {
    id: "roboto-mono",
    label: "Roboto Mono",
    family: `"Roboto Mono", ui-monospace, "SF Mono", Menlo, monospace`,
    package: "@fontsource/roboto-mono",
    filePrefix: "roboto-mono-latin",
    category: "mono",
    weights: [400, 500, 600, 700],
    hasItalic: true,
  },
};

export const FONT_LIST = Object.values(FONTS);

/**
 * Builds @font-face CSS for the given fonts, pointing at the asset API.
 * `baseUrl` is empty for the preview (same-origin relative URLs) and the
 * absolute origin for PDF rendering.
 */
export function buildFontFaceCss(fontIds: FontId[], baseUrl = ""): string {
  const unique = [...new Set(fontIds)];
  const rules: string[] = [];
  for (const id of unique) {
    const font = FONTS[id];
    const familyName = font.family.split(",")[0].replaceAll(`"`, "");
    for (const weight of font.weights) {
      rules.push(`@font-face {
  font-family: "${familyName}";
  font-style: normal;
  font-weight: ${weight};
  font-display: swap;
  src: url("${baseUrl}/api/assets/font/${font.id}/${weight}/normal") format("woff2");
}`);
      if (font.hasItalic && (weight === 400 || weight === 700)) {
        rules.push(`@font-face {
  font-family: "${familyName}";
  font-style: italic;
  font-weight: ${weight};
  font-display: swap;
  src: url("${baseUrl}/api/assets/font/${font.id}/${weight}/italic") format("woff2");
}`);
      }
    }
  }
  return rules.join("\n");
}
