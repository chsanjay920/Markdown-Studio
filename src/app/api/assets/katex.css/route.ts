import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Serves KaTeX CSS for PDF rendering (offline-friendly). */
export async function GET() {
  try {
    const cssPath = path.join(process.cwd(), "node_modules", "katex", "dist", "katex.min.css");
    let css = await readFile(cssPath, "utf8");
    // Rewrite font URLs to CDN so Puppeteer can still load KaTeX fonts.
    css = css.replace(
      /url\((fonts\/[^)]+)\)/g,
      "url(https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/$1)",
    );
    return new NextResponse(css, {
      status: 200,
      headers: {
        "Content-Type": "text/css; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "KaTeX CSS missing";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
