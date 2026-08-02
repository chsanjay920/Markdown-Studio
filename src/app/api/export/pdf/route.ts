import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { renderDocument } from "@/lib/render/document-renderer";
import { generatePdf } from "@/lib/pdf/generate";
import type { PdfExportRequestBody } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 120;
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
  exportSettings: z.record(z.string(), z.unknown()),
  customCss: z.string().optional(),
  imageMap: z.record(z.string(), z.string()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const json: unknown = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid export payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const body = parsed.data as unknown as PdfExportRequestBody;
    const origin = request.nextUrl.origin;

    const { html, outline } = await renderDocument(
      body.markdown,
      {
        themeId: body.themeId,
        typography: body.typography,
        mode: "pdf",
        title: body.title,
        customCss: body.customCss,
        exportSettings: body.exportSettings,
        imageMap: body.imageMap,
        baseUrl: origin,
      },
    );

    const pdf = await generatePdf({
      html,
      title: body.title,
      exportSettings: body.exportSettings,
      outline,
      baseUrl: origin,
    });

    const fileName = `${(body.title || "document").replace(/[^\w\- ]+/g, "").trim() || "document"}.pdf`;

    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF export failed", error);
    const message = error instanceof Error ? error.message : "PDF generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
