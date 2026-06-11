import { NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const file = formData.get("file");
    const from = Number(formData.get("from"));
    const to = Number(formData.get("to"));

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "PDF file is required" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(from) || !Number.isInteger(to)) {
      return NextResponse.json(
        { error: "Invalid page range" },
        { status: 400 }
      );
    }

    if (from < 1 || to < from) {
      return NextResponse.json(
        { error: "Invalid page range" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const sourcePdf = await PDFDocument.load(bytes);
    const totalPages = sourcePdf.getPageCount();

    if (to > totalPages) {
      return NextResponse.json(
        { error: `PDF has only ${totalPages} pages` },
        { status: 400 }
      );
    }

    const outputPdf = await PDFDocument.create();
    const pageIndexes = Array.from(
      { length: to - from + 1 },
      (_, i) => from - 1 + i
    );

    const pages = await outputPdf.copyPages(sourcePdf, pageIndexes);
    pages.forEach((page) => outputPdf.addPage(page));

    const outputBytes = await outputPdf.save();

    // ✅ THIS IS THE FIX
    const blob = new Blob([outputBytes as BufferSource], {
      type: "application/pdf",
    });

    return new Response(blob, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="split.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF split failed:", error);
    return NextResponse.json(
      { error: "Unable to split PDF" },
      { status: 500 }
    );
  }
}
