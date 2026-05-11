import { NextRequest, NextResponse } from "next/server";
import { generateReportPDF } from "@/lib/pdf/generate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id parametresi gerekli" }, { status: 400 });
  }

  const baseUrl =
    process.env.BASE_URL ??
    `${req.nextUrl.protocol}//${req.nextUrl.host}`.replace(/\/$/, "");

  try {
    const pdfBuffer = await generateReportPDF(id, baseUrl);
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="karbon-raporu-${id}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("PDF üretim hatası:", e);
    return NextResponse.json(
      { error: "PDF üretilemedi", detay: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    );
  }
}
