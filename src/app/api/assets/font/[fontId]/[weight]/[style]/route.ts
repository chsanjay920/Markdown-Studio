import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import type { FontId } from "@/types";
import { FONTS } from "@/lib/fonts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WEIGHT_MAP: Record<string, string> = {
  "400": "400-normal",
  "500": "500-normal",
  "600": "600-normal",
  "700": "700-normal",
  "800": "800-normal",
};

/**
 * Serves woff2 fonts from @fontsource packages so preview + PDF share
 * identical font bytes.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ fontId: string; weight: string; style: string }> },
) {
  try {
    const { fontId, weight, style } = await context.params;
    if (!(fontId in FONTS)) {
      return NextResponse.json({ error: "Unknown font" }, { status: 404 });
    }
    const font = FONTS[fontId as FontId];
    const styleKey = style === "italic" ? "italic" : "normal";
    const weightKey = WEIGHT_MAP[weight] ?? `${weight}-normal`;

    // Fontsource file naming: {prefix}-{weight}-{style}.woff2
    // Some packages use latin-ext; we prefer latin.
    const candidates = [
      `${font.filePrefix}-${weight}-${styleKey}.woff2`,
      `${font.filePrefix}-wght-normal.woff2`,
      `${font.filePrefix}-${weightKey}.woff2`,
    ];

    const filesDir = path.join(process.cwd(), "node_modules", font.package, "files");
    let data: Buffer | null = null;
    let used = "";
    for (const name of candidates) {
      try {
        data = await readFile(path.join(filesDir, name));
        used = name;
        break;
      } catch {
        // try next
      }
    }

    // Variable font fallback: scan for any matching weight file.
    if (!data) {
      try {
        const { readdir } = await import("fs/promises");
        const files = await readdir(filesDir);
        const match = files.find(
          (f) =>
            f.includes("latin") &&
            f.endsWith(".woff2") &&
            f.includes(weight) &&
            (styleKey === "italic" ? f.includes("italic") : !f.includes("italic")),
        );
        if (match) {
          data = await readFile(path.join(filesDir, match));
          used = match;
        }
      } catch {
        // ignore
      }
    }

    if (!data) {
      return NextResponse.json(
        { error: `Font file not found for ${fontId}/${weight}/${style}` },
        { status: 404 },
      );
    }

    void used;
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": "font/woff2",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Font load failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
