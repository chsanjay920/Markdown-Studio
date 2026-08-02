import type { ThemeDefinition, ThemeHeadingStyle, ThemeTokens, TypographySettings } from "@/types";
import { DEFAULT_TYPOGRAPHY } from "@/lib/defaults";

export const LIGHT_TOKENS: ThemeTokens = {
  pageBackground: "#ffffff",
  text: "#1f2430",
  headingColor: "#111420",
  mutedText: "#6b7280",
  accent: "#4f46e5",
  accentSoft: "#eef2ff",
  linkColor: "#4338ca",
  borderColor: "#e5e7eb",
  codeBackground: "#f8fafc",
  codeText: "#334155",
  codeBorder: "#e2e8f0",
  inlineCodeBackground: "#f1f5f9",
  inlineCodeText: "#be185d",
  shikiTheme: "github-light",
  tableHeaderBackground: "#f8fafc",
  tableHeaderText: "#111420",
  tableStripe: "#fafbfc",
  tableBorder: "#e5e7eb",
  blockquoteBackground: "#f8fafc",
  blockquoteBorder: "#d1d5db",
  blockquoteText: "#4b5563",
};

const DEFAULT_HEADINGS: ThemeDefinition["headings"] = {
  h1: { scale: 2.2, weight: 700, marginTop: 1.6, marginBottom: 0.7 },
  h2: { scale: 1.6, weight: 650, marginTop: 1.5, marginBottom: 0.55 },
  h3: { scale: 1.3, weight: 600, marginTop: 1.3, marginBottom: 0.45 },
  h4: { scale: 1.1, weight: 600, marginTop: 1.2, marginBottom: 0.4 },
};

export interface ThemeInput {
  id: ThemeDefinition["id"];
  name: string;
  description: string;
  category: ThemeDefinition["category"];
  tokens?: Partial<ThemeTokens>;
  typography?: Partial<TypographySettings>;
  headings?: Partial<Record<"h1" | "h2" | "h3" | "h4", Partial<ThemeHeadingStyle>>>;
  isDark?: boolean;
  pageBreakBeforeH1?: boolean;
  coverStyle?: ThemeDefinition["coverStyle"];
  extraCss?: string;
}

export function createTheme(input: ThemeInput): ThemeDefinition {
  const headings = { ...DEFAULT_HEADINGS };
  for (const key of ["h1", "h2", "h3", "h4"] as const) {
    if (input.headings?.[key]) {
      headings[key] = { ...DEFAULT_HEADINGS[key], ...input.headings[key] };
    }
  }
  return {
    id: input.id,
    name: input.name,
    description: input.description,
    category: input.category,
    defaultTypography: { ...DEFAULT_TYPOGRAPHY, ...input.typography },
    tokens: { ...LIGHT_TOKENS, ...input.tokens },
    headings,
    isDark: input.isDark ?? false,
    pageBreakBeforeH1: input.pageBreakBeforeH1 ?? false,
    coverStyle: input.coverStyle ?? "minimal",
    extraCss: input.extraCss,
  };
}
