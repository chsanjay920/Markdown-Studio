/**
 * Site-wide SEO constants and helpers.
 */

export const SITE_NAME = "Markdown Studio";
export const SITE_TAGLINE = "Professional Markdown to PDF Document Builder";
export const SITE_DESCRIPTION =
  "Convert Markdown into beautiful, pixel-perfect PDFs. Live split editor, 20+ professional themes, math, Mermaid, and production-quality export. Free online Markdown PDF maker.";

export const SITE_KEYWORDS = [
  "markdown to pdf",
  "markdown pdf converter",
  "markdown editor online",
  "export markdown to pdf",
  "markdown document builder",
  "GFM pdf",
  "live markdown preview",
  "professional pdf from markdown",
  "markdown themes",
  "convert md to pdf",
] as const;

/** Prefer Vercel URL, then env, then local. */
export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }
  return "http://localhost:3000";
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
