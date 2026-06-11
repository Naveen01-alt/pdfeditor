import { PDFDocument, degrees } from "pdf-lib";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const file = formData.get("file") as File | null;
    const angle = Number(formData.get("angle"));
    const pagesRaw = formData.get("pages") as string | null;

    if (!file || ![90, 180, 270].includes(angle)) {
      return NextResponse.json(
        { error: "Invalid input" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(bytes);
    const pages = pdf.getPages();

    let pageIndexes: number[];

    if (pagesRaw) {
      pageIndexes = pagesRaw
        .split(",")
        .map((n) => Number(n.trim()) - 1)
        .filter((n) => n >= 0 && n < pages.length);
    } else {
      pageIndexes = pages.map((_, i) => i);
    }

    pageIndexes.forEach((i) => {
      const page = pages[i];
      const current = page.getRotation().angle;
      page.setRotation(degrees(current + angle));
    });

    const output = await pdf.save();

    return new Response(Buffer.from(output), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="rotated.pdf"',
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Rotation failed" },
      { status: 500 }
    );
  }
}
