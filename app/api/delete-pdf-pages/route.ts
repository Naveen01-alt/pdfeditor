import { NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const pagesRaw = formData.get("pages") as string;

    // 1. Basic Validation
    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
    if (!pagesRaw) return NextResponse.json({ error: "No pages specified" }, { status: 400 });

    const pagesToDelete = JSON.parse(pagesRaw) as number[];
    const arrayBuffer = await file.arrayBuffer();
    
    // 2. Load the PDF with permissive settings
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const totalPages = pdfDoc.getPageCount();

    // 3. Filter valid pages and SORT DESCENDING
    // This is crucial: Deleting from back-to-front prevents index shifting errors.
    const validPages = pagesToDelete
      .filter((p) => p > 0 && p <= totalPages)
      .sort((a, b) => b - a);

    if (validPages.length === 0) {
      return NextResponse.json({ error: "Invalid page numbers for this PDF" }, { status: 400 });
    }

    if (validPages.length >= totalPages) {
      return NextResponse.json({ error: "You cannot delete every page" }, { status: 400 });
    }

    // 4. Remove the pages (convert to 0-indexed)
    validPages.forEach((pageNum) => {
      pdfDoc.removePage(pageNum - 1);
    });

    // 5. Save and Return
    const pdfBytes = await pdfDoc.save();

    return new Response(pdfBytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="modified_${file.name}"`,
      },
    });
  } catch (err: any) {
    console.error("PDF_ERROR:", err.message);
    // Returning JSON ensures the frontend doesn't hit the "Unexpected Token" error
    return NextResponse.json(
      { error: "Server failed to process PDF. It might be corrupted or too large." },
      { status: 500 }
    );
  }
}