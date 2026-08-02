import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { renderDocument } from "@/lib/render/document-renderer";
import type { PdfExportRequestBody } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  markdown: z.string(),
  title: z.string(),
  themeId: z.string(),
  typography: z.object({
    bodyFont: z.string(),
    headingFont: z.string(),
    codeFont: z.string(),
    fontSize: z.number(),
    lineHeight: z.number(),
    paragraphSpacing: z.number(),
    letterSpacing: z.number(),
  }),
  exportSettings: z.record(z.string(), z.unknown()).optional(),
  customCss: z.string().optional(),
  imageMap: z.record(z.string(), z.string()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const json: unknown = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    const body = parsed.data as unknown as PdfExportRequestBody;
    const origin = request.nextUrl.origin;

    const { html } = await renderDocument(body.markdown, {
      themeId: body.themeId,
      typography: body.typography,
      mode: "preview",
      title: body.title,
      customCss: body.customCss,
      exportSettings: body.exportSettings,
      imageMap: body.imageMap,
      baseUrl: origin,
    });

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "HTML export failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
