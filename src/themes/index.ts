import type { ThemeDefinition, ThemeId } from "@/types";
import { ALL_THEMES, modern } from "./definitions";

export const THEME_LIST: ThemeDefinition[] = ALL_THEMES;

const THEME_MAP = new Map<ThemeId, ThemeDefinition>(ALL_THEMES.map((t) => [t.id, t]));

export function getTheme(id: ThemeId): ThemeDefinition {
  return THEME_MAP.get(id) ?? modern;
}

export { buildDocumentCss } from "./css";
